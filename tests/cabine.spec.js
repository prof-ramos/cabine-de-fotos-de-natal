const { test, expect, COLORS, importPhotos, photoFiles, colors } = require("./fixtures");
const { readFile } = require("node:fs/promises");

test("abertura com quatro espaços vazios e downloads bloqueados", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".thumb")).toHaveCount(4);
  await expect(page.locator(".thumb.filled")).toHaveCount(0);
  await expect(page.locator("#downloadBtn")).toBeDisabled();
  await expect(page.locator("#printSheetBtn")).toBeDisabled();
});

async function pixelDigest(canvas) {
  const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
  const digest = await crypto.subtle.digest("SHA-256", pixels.data);
  return Array.from(new Uint8Array(digest));
}

async function thumbnailPixels(page) {
  const canvases = await page.locator(".thumb canvas").elementHandles();
  return Promise.all(canvases.map(canvas => canvas.evaluate(pixelDigest)));
}

test("câmera captura quatro poses e refaz só a segunda", { tag: "@camera" }, async ({ page }) => {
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
  await expect(page.locator("#cancelBtn")).toBeVisible();
  await expect(main).toBeVisible({ timeout: 10000 });
  await expect(page.locator("#countdown")).toBeHidden();
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
  await expect.poll(() => page.evaluate(() => window.flashes)).toBe(5);
  const after = await thumbnailPixels(page);
  expect(after[1]).not.toEqual(before[1]);
  for (const i of [0, 2, 3]) expect(after[i]).toEqual(before[i]);
  await page.locator("#undoBtn").click();
  expect(await thumbnailPixels(page)).toEqual(before);
});

test("cancelar e retomar com câmera preserva as fotos da galeria", { tag: "@camera" }, async ({ page }) => {
  await page.goto("/");
  const files = await photoFiles(page);
  await page.locator("#fileInput").setInputFiles(files.slice(0, 3));
  await expect(page.locator(".thumb.filled")).toHaveCount(3);
  const before = await thumbnailPixels(page);
  const main = page.locator("#mainBtn");
  await main.click();
  await expect(page.locator("#stage.live")).toBeVisible();
  await main.click();
  await expect(page.locator("#countdown")).toBeVisible();
  await page.locator("#cancelBtn").click();
  await expect(page.locator("#countdown")).toBeHidden();
  await main.click();
  await expect(page.locator(".thumb.filled")).toHaveCount(4, { timeout: 10000 });
  expect((await thumbnailPixels(page)).slice(0, 3)).toEqual(before.slice(0, 3));
  await page.locator("#stopBtn").click();
  await expect(page.locator("#stage.live")).toHaveCount(0);
  await expect(page.locator("#downloadBtn")).toBeEnabled();
});

test("galeria mantém a ordem das fotos quando a câmera é recusada", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException("Câmera bloqueada", "NotAllowedError");
    };
  });
  await page.goto("/");
  await page.locator("#mainBtn").click();
  await expect(page.locator("#emptyTitle")).toContainText("Câmera bloqueada");
  await importPhotos(page);
  expect(await colors(page)).toEqual(COLORS);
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
  expect(await strip.evaluate(dimensions)).toEqual([880, 2850]);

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
  expect(await grid.evaluate(dimensions)).toEqual([1440, 1483]);
  expect(await grid.evaluate(pixelDigest)).toEqual(await page.locator("#stripCanvas").evaluate(pixelDigest));
});

test("personalização e privacidade preservam a prévia no PNG sem enviar fotos", async ({ page }) => {
  await page.goto("/");
  await importPhotos(page);
  await page.evaluate(() => document.fonts.ready);
  const preview = () => page.locator("#stripCanvas").evaluate(pixelDigest);
  for (const change of [
    () => page.getByRole("button", { name: "Pinheiro" }).click(),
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
