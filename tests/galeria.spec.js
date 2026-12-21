const { test, expect } = require("@playwright/test");

async function select(page, colors) {
  await page.evaluate(async colors => {
    const input = document.querySelector("#fileInput");
    const files = new DataTransfer();
    for (const color of colors) {
      const image = document.createElement("canvas");
      const ctx = image.getContext("2d");
      ctx.fillStyle = color || "black";
      ctx.fillRect(0, 0, 300, 150);
      const bytes = color ? await new Promise(resolve => image.toBlob(resolve)) : "invalid";
      files.items.add(new File([bytes], "foto.png", { type: "image/png" }));
    }
    input.files = files.files;
    input.dispatchEvent(new Event("change"));
  }, colors);
}

function pixels(page) {
  return page.locator(".thumb.filled canvas").evaluateAll(canvases =>
    canvases.map(c => Array.from(c.getContext("2d").getImageData(100, 75, 1, 1).data.slice(0, 3))));
}

test.beforeEach(async ({ page }) => {
  await page.route("https://fonts.**", route => route.abort());
  await page.goto("/");
});

test("lote inválido ou incompleto preserva as quatro fotos e o download", async ({ page }) => {
  await select(page, ["white", "black", "gray", "red"]);
  await expect(page.locator("#downloadBtn")).toBeEnabled();
  await expect(page.locator("#uploadBtn")).toContainText("Substituir as 4 fotos");
  const original = [[255, 255, 255], [0, 0, 0], [128, 128, 128], [255, 0, 0]];
  for (const batch of [[null], ["blue"], ["blue", "white", null, "gray"]]) {
    await select(page, batch);
    await expect(page.locator("#status")).toHaveClass(/error/);
    expect(await pixels(page)).toEqual(original);
    await expect(page.locator("#downloadBtn")).toBeEnabled();
  }
  await select(page, ["black", "white", "red", "gray"]);
  await expect.poll(() => pixels(page)).toEqual([[0, 0, 0], [255, 255, 255], [255, 0, 0], [128, 128, 128]]);
});

test("lotes concorrentes, excesso e limpeza não alteram fotos já confirmadas", async ({ page }) => {
  await select(page, ["gray", "black"]);
  await expect(page.locator(".thumb.filled")).toHaveCount(2);
  await page.locator(".thumb").first().click();
  await expect(page.locator("#status")).toContainText("Ligue a câmera para refazer esta foto.");
  await select(page, ["white", "white", "white"]);
  await expect(page.locator("#status")).toHaveClass(/error/);
  expect(await pixels(page)).toEqual([[128, 128, 128], [0, 0, 0]]);

  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode;
    window.pending = [];
    const active = new Set();
    const create = URL.createObjectURL;
    const revoke = URL.revokeObjectURL;
    URL.createObjectURL = file => {
      const url = create(file);
      active.add(url);
      return url;
    };
    URL.revokeObjectURL = url => { active.delete(url); revoke(url); };
    window.activeURLs = active;
    HTMLImageElement.prototype.decode = function () {
      return new Promise(resolve => pending.push(async () => { await decode.call(this); resolve(); }));
    };
  });
  await select(page, ["white"]);
  await select(page, ["black", "white"]);
  await page.evaluate(() => pending.splice(1).reverse().forEach(resume => resume()));
  await expect.poll(() => pixels(page)).toEqual([[128, 128, 128], [0, 0, 0], [0, 0, 0], [255, 255, 255]]);
  await page.evaluate(() => pending.shift()());
  await page.waitForFunction(() => activeURLs.size === 0);
  expect(await pixels(page)).toEqual([[128, 128, 128], [0, 0, 0], [0, 0, 0], [255, 255, 255]]);
  await select(page, ["red", "blue", "lime", "white"]);
  await page.evaluate(async () => {
    for (const resume of pending.splice(0).reverse()) await resume();
  });
  await expect.poll(() => pixels(page)).toEqual([[255, 0, 0], [0, 0, 255], [0, 255, 0], [255, 255, 255]]);
  await select(page, ["white", "white", "white", "white"]);
  await page.locator("#clearBtn").click();
  await page.evaluate(() => pending.forEach(resume => resume()));
  await page.waitForFunction(() => activeURLs.size === 0);
  await expect(page.locator(".thumb.filled")).toHaveCount(0);
  await expect(page.locator("#downloadBtn")).toBeDisabled();
});

test("miniaturas transparentes não acumulam pixels de fotos anteriores", async ({ page }) => {
  await select(page, Array(4).fill("red"));
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
  const firstPixel = () => page.locator(".thumb canvas").first().evaluate(c => {
    return Array.from(c.getContext("2d").getImageData(100, 75, 1, 1).data);
  });
  await select(page, Array(4).fill("rgba(0,0,255,0.5)"));
  await expect.poll(firstPixel).toEqual([0, 0, 255, 128]);
  await select(page, [null, "red", "red", "red"]);
  await expect(page.locator("#status.error")).toBeVisible();
  expect(await firstPixel()).toEqual([0, 0, 255, 128]);
  await page.locator("#clearBtn").click();
  expect(await firstPixel()).toEqual([0, 0, 0, 0]);
});
