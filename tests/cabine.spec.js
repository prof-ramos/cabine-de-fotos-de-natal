const { test: base, expect } = require("@playwright/test");
const { readFile } = require("node:fs/promises");

const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors = [];
    const requests = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.context().route(/^https?:\/\//, route => {
      const request = route.request();
      const url = new URL(request.url());
      const local = url.origin === baseURL;
      const fontStyle = url.origin === "https://fonts.googleapis.com" &&
        url.pathname === "/css2" && request.resourceType() === "stylesheet";
      const font = url.origin === "https://fonts.gstatic.com" && request.resourceType() === "font";
      const allowed = (local || fontStyle || font) &&
        request.method() === "GET" && request.postDataBuffer() === null;
      requests.push({ url: url.href, method: request.method(), allowed });
      if (!allowed) return route.abort();
      if (local) return route.continue();
      return route.fulfill({ contentType: "text/css", body: "" });
    });
    await use(page);
    expect(errors).toEqual([]);
    expect(requests.filter(request => !request.allowed)).toEqual([]);
  }
});

test("abertura com quatro espaços vazios e downloads bloqueados", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".thumb")).toHaveCount(4);
  await expect(page.locator(".thumb.filled")).toHaveCount(0);
  await expect(page.locator("#downloadBtn")).toBeDisabled();
  await expect(page.locator("#printSheetBtn")).toBeDisabled();
});

const COLORS = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0]];

async function importPhotos(page) {
  const images = await page.evaluate(colors => {
    const canvas = document.createElement("canvas");
    canvas.width = 40;
    canvas.height = 30;
    const ctx = canvas.getContext("2d");
    return colors.map(color => {
      ctx.fillStyle = "rgb(" + color.join(",") + ")";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      return canvas.toDataURL().split(",")[1];
    });
  }, COLORS);
  await page.locator("#fileInput").setInputFiles(images.map((image, i) => ({
    name: `foto-${i}.png`,
    mimeType: "image/png",
    buffer: Buffer.from(image, "base64")
  })));
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
}

async function pixelDigest(canvas) {
  const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
  const digest = await crypto.subtle.digest("SHA-256", pixels.data);
  return Array.from(new Uint8Array(digest));
}

async function thumbnailPixels(page) {
  const canvases = await page.locator(".thumb canvas").elementHandles();
  return Promise.all(canvases.map(canvas => canvas.evaluate(pixelDigest)));
}

test("câmera captura quatro poses e refaz só a segunda", async ({ page }) => {
  test.setTimeout(45000);
  await page.goto("/");
  await page.evaluate(() => {
    window.flashes = 0;
    document.querySelector("#flash").addEventListener("animationstart", () => window.flashes++);
  });
  const main = page.locator("#mainBtn");
  await main.click();
  await expect(page.locator("#stage.live")).toBeVisible();
  await main.click();
  await expect(page.locator(".thumb.filled")).toHaveCount(4, { timeout: 30000 });
  await expect(main).toBeEnabled();
  await expect(page.locator("#countdown")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.flashes)).toBe(4);
  const before = await thumbnailPixels(page);

  await page.locator(".thumb").nth(1).click();
  await expect(main).toBeDisabled();
  await expect(main).toBeEnabled({ timeout: 10000 });
  await expect(page.locator("#countdown")).toBeHidden();
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
  await expect.poll(() => page.evaluate(() => window.flashes)).toBe(5);
  const after = await thumbnailPixels(page);
  expect(after[1]).not.toEqual(before[1]);
  for (const i of [0, 2, 3]) expect(after[i]).toEqual(before[i]);
});

test("galeria mantém a ordem das fotos quando a câmera é recusada", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException("Câmera bloqueada", "NotAllowedError");
    };
  });
  await page.goto("/");
  await page.locator("#mainBtn").click();
  await expect(page.locator("#status.error")).toContainText(/negada/);
  await importPhotos(page);
  const colors = await page.locator(".thumb canvas").evaluateAll(canvases => canvases.map(canvas => {
    const pixel = canvas.getContext("2d").getImageData(canvas.width / 2, canvas.height / 2, 1, 1);
    return Array.from(pixel.data.slice(0, 3));
  }));
  expect(colors).toEqual(COLORS);
});

async function downloadPng(page, button = "#downloadBtn") {
  const pending = page.waitForEvent("download");
  await page.locator(button).click();
  const file = await pending;
  const bytes = await readFile(await file.path());
  expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  return page.evaluateHandle(async data => {
    const image = new Image();
    image.src = "data:image/png;base64," + data;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext("2d").drawImage(image, 0, 0);
    return canvas;
  }, bytes.toString("base64"));
}

function dimensions(canvas) {
  return [canvas.width, canvas.height];
}

test("formatos e impressão com duas cópias e guia de corte central", async ({ page }) => {
  await page.goto("/");
  await importPhotos(page);
  await expect(page.locator("#toggleLights")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#toggleSnow").click();
  const strip = await downloadPng(page);
  expect(await strip.evaluate(dimensions)).toEqual([880, 2796]);

  const sheet = await downloadPng(page, "#printSheetBtn");
  expect(await sheet.evaluate(dimensions)).toEqual([1240, 1860]);
  const { copies, guide } = await sheet.evaluate(canvas => {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    // Centros das quatro poses em cada metade da folha 10 × 15.
    const copies = [317, 923].map(x => [286, 668, 1050, 1432].map(y =>
      Array.from(ctx.getImageData(x, y, 1, 1).data.slice(0, 3))
    ));
    // Alternância de traços e espaços no início, meio e fim da linha central.
    const guide = [28, 928, 1808].map(y => [y, y + 10].map(row =>
      ctx.getImageData(canvas.width / 2, row, 1, 1).data[0] < 240
    ));
    return { copies, guide };
  });
  expect(copies).toEqual([COLORS, COLORS]);
  expect(guide).toEqual([[true, false], [true, false], [true, false]]);

  await page.locator("[data-layout=grade]").click();
  await expect(page.locator("#printSheetBtn")).toBeDisabled();
  const grid = await downloadPng(page);
  expect(await grid.evaluate(dimensions)).toEqual([1440, 1431]);
});

test("personalização e privacidade preservam a prévia no PNG sem enviar fotos", async ({ page }) => {
  await page.goto("/");
  await importPhotos(page);
  await page.evaluate(() => document.fonts.ready);
  const preview = () => page.locator("#stripCanvas").evaluate(pixelDigest);
  for (const change of [
    () => page.getByRole("button", { name: "Modelo Pinheiro" }).click(),
    () => page.getByRole("button", { name: "Preto e branco" }).click(),
    () => page.locator("#toggleSnow").click(),
    () => page.locator("#toggleHolly").click(),
    () => page.locator("#titleInput").fill("Boas festas!"),
    () => page.locator("#subtitleInput").fill("Família Gonçalves")
  ]) {
    const before = await preview();
    await change();
    await expect.poll(preview).not.toEqual(before);
  }
  const beforeDownload = await preview();
  const png = await downloadPng(page);
  expect(await png.evaluate(pixelDigest)).toEqual(beforeDownload);
});

test("visor responsivo mantém instruções e botão inicial na primeira tela", async ({ page }) => {
  for (const [width, height] of [[320, 640], [390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const stage = await page.locator("#stage").boundingBox();
    for (const selector of ["#stageEmpty .big", "#stageEmpty p"]) {
      const instruction = page.locator(selector);
      await expect(instruction).toBeInViewport({ ratio: 1 });
      const box = await instruction.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(stage.x);
      expect(box.y).toBeGreaterThanOrEqual(stage.y);
      expect(box.x + box.width).toBeLessThanOrEqual(stage.x + stage.width);
      expect(box.y + box.height).toBeLessThanOrEqual(stage.y + stage.height);
    }
    await expect(page.locator("#mainBtn")).toBeInViewport({ ratio: 1 });
    if (width < 880) {
      await page.getByText("Ver prévia", { exact: true }).click();
      await expect(page.getByRole("heading", { name: /Sua tirinha/ })).toBeFocused();
      await page.getByText("Voltar à personalização").click();
      await expect(page.getByRole("heading", { name: /Personalize/ })).toBeFocused();
    }
  }
});
