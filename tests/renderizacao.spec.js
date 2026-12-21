const { test, expect } = require("@playwright/test");
const { readFile } = require("node:fs/promises");

test.beforeEach(async ({ page, baseURL }) => {
  await page.route(/^https?:\/\//, route => {
    if (new URL(route.request().url()).origin === baseURL) return route.continue();
    return route.fulfill({ contentType: "text/css", body: "" });
  });
  await page.goto("/");
  const photos = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 40;
    canvas.height = 30;
    const ctx = canvas.getContext("2d");
    return ["red", "lime", "blue", "yellow"].map(color => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      return canvas.toDataURL().split(",")[1];
    });
  });
  await page.locator("#fileInput").setInputFiles(photos.map((photo, i) => ({
    name: `foto-${i}.png`, mimeType: "image/png", buffer: Buffer.from(photo, "base64")
  })));
  await expect(page.locator(".thumb.filled")).toHaveCount(4);

  await page.evaluate(async () => {
    await document.fonts.ready;
    window.waitForPreview = async () => {
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    };
    await window.waitForPreview();
    // Cada desenho redefine a largura da prévia, inclusive sem mudar o formato.
    const prototype = HTMLCanvasElement.prototype;
    const width = Object.getOwnPropertyDescriptor(prototype, "width");
    window.draws = 0;
    Object.defineProperty(prototype, "width", {
      ...width,
      set(value) {
        if (this.id === "stripCanvas") window.draws++;
        width.set.call(this, value);
      }
    });
  });
});

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([]);
});

async function measureTyping(spaced) {
  const title = document.querySelector("#titleInput");
  const subtitle = document.querySelector("#subtitleInput");
  const start = performance.now();
  let eventsMs = 0;
  window.draws = 0;
  for (let i = 1; i <= 20; i++) {
    const eventStart = performance.now();
    const input = i % 2 ? title : subtitle;
    input.value = (i % 2 ? "Natal " : "Família ") + i;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    eventsMs += performance.now() - eventStart;
    if (spaced && i < 20) await new Promise(requestAnimationFrame);
  }
  await new Promise(requestAnimationFrame);
  const previewMs = performance.now() - start;
  await new Promise(requestAnimationFrame);
  return { eventsMs, previewMs, draws: window.draws, title: title.value, subtitle: subtitle.value };
}

async function pixelDigest(canvas) {
  const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
  const digest = await crypto.subtle.digest("SHA-256", pixels.data);
  return Array.from(new Uint8Array(digest));
}

test("medição de cinco séries agrupadas e uma espaçada por quadro", async ({ page }) => {
  const series = [];
  for (let i = 0; i < 5; i++) series.push(await page.evaluate(measureTyping, false));
  const spaced = await page.evaluate(measureTyping, true);
  const median = key => series.map(sample => sample[key]).sort((a, b) => a - b)[2];
  console.log("Séries agrupadas", series, "Medianas", {
    eventsMs: median("eventsMs"), previewMs: median("previewMs")
  }, "Espaçada", spaced);
  expect(spaced.draws).toBe(20);
});

test("rajada de 20 eventos desenha uma única vez com o recado final", async ({ page }) => {
  const result = await page.evaluate(measureTyping, false);
  console.log("Rajada", result);
  expect(result.draws).toBe(1);
  expect(result.title).toBe("Natal 19");
  expect(result.subtitle).toBe("Família 20");
  const preview = page.locator("#stripCanvas");
  const pixels = await preview.evaluate(pixelDigest);
  await page.locator("[data-layout=tirinha]").click();
  expect(await preview.evaluate(pixelDigest)).toEqual(pixels);
});

async function downloadPixels(page, button, signature) {
  const pending = page.waitForEvent("download");
  const draws = await page.evaluate(async ({ button, signature }) => {
    window.draws = 0;
    if (signature) {
      const input = document.querySelector("#subtitleInput");
      input.value = signature;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    document.querySelector(button).click();
    const immediate = window.draws;
    await window.waitForPreview();
    return [immediate, window.draws];
  }, { button, signature });
  const file = await pending;
  expect(draws).toEqual([1, 1]);
  const data = await readFile(await file.path(), "base64");
  const png = await page.evaluateHandle(async data => {
    const image = new Image();
    image.src = "data:image/png;base64," + data;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    return canvas;
  }, data);
  const pixels = await png.evaluate(pixelDigest);
  await png.dispose();
  return pixels;
}

test("download imediato inclui a última letra na tirinha e nas duas cópias da folha", async ({ page }) => {
  for (const button of ["#downloadBtn", "#printSheetBtn"]) {
    await page.locator("#subtitleInput").fill("Família Ramo");
    await page.evaluate(() => window.waitForPreview());
    const immediate = await downloadPixels(page, button, "Família Ramos");
    await page.locator("[data-layout=tirinha]").click();
    const stable = button === "#downloadBtn"
      ? await page.locator("#stripCanvas").evaluate(pixelDigest)
      : await downloadPixels(page, button);
    expect(immediate).toEqual(stable);
  }
});

test("atualização intercalada desenha a grade imediatamente e aceita nova digitação", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const input = document.querySelector("#subtitleInput");
    input.value = "Família Santos";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector("[data-layout=grade]").click();
    const canvas = document.querySelector("#stripCanvas");
    const immediate = [window.draws, canvas.width, canvas.height];
    await window.waitForPreview();
    return { immediate, draws: window.draws, signature: input.value };
  });
  expect(result).toEqual({ immediate: [1, 1440, 1431], draws: 1, signature: "Família Santos" });
  const preview = page.locator("#stripCanvas");
  const pixels = await preview.evaluate(pixelDigest);
  await page.locator("[data-layout=grade]").click();
  expect(await preview.evaluate(pixelDigest)).toEqual(pixels);

  const before = await page.evaluate(() => window.draws);
  await page.locator("#subtitleInput").fill("Família Souza");
  await page.evaluate(() => window.waitForPreview());
  expect(await page.evaluate(() => window.draws)).toBe(before + 1);
  expect(await preview.evaluate(pixelDigest)).not.toEqual(pixels);
});
