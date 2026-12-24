const { test, expect, COLORS, photoFiles, importPhotos, colors } = require("./fixtures");

const invalid = { name: "quebrada.png", mimeType: "image/png", buffer: Buffer.from("inválida") };

async function replaceThird(page, file) {
  const third = page.locator(".thumb").nth(2);
  await expect(third).toHaveAccessibleName(/Foto 3, .*trocar pela galeria/i);
  const waiting = page.waitForEvent("filechooser");
  await third.click();
  const chooser = await waiting;
  expect(chooser.isMultiple()).toBe(false);
  await chooser.setFiles(file);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("trocar só a terceira foto mantém as outras três e permite desfazer", async ({ page }) => {
  await importPhotos(page);
  const files = await photoFiles(page);
  await replaceThird(page, files[1]);
  await expect.poll(() => colors(page)).toEqual([COLORS[0], COLORS[1], COLORS[1], COLORS[3]]);
  await expect(page.locator(".thumb").nth(2)).toHaveAccessibleName(/foto-2\.png/);
  await expect(page.locator("#downloadBtn")).toBeEnabled();
  await expect(page.locator("#printSheetBtn")).toBeEnabled();
  await page.locator("#undoBtn").click();
  expect(await colors(page)).toEqual(COLORS);
  await expect(page.locator(".thumb").nth(2)).toHaveAccessibleName(/foto-3\.png/);
});

test("trocas inválidas preservam a montagem, os downloads e a opção de desfazer", async ({ page }) => {
  await importPhotos(page);
  const files = await photoFiles(page);
  const reversed = files.slice().reverse();
  const upload = page.locator("#fileInput");
  await upload.setInputFiles(reversed);
  const expected = COLORS.slice().reverse();
  await expect.poll(() => colors(page)).toEqual(expected);
  await replaceThird(page, invalid);
  await expect(page.locator("#status.error")).toBeVisible();
  expect(await colors(page)).toEqual(expected);
  for (const batch of [[files[0]], [...files, files[0]], [files[0], files[1], invalid, files[3]]]) {
    await upload.setInputFiles(batch);
    await expect(page.locator("#status.error")).toBeVisible();
    expect(await colors(page)).toEqual(expected);
    await expect(page.locator("#downloadBtn")).toBeEnabled();
    await expect(page.locator("#printSheetBtn")).toBeEnabled();
  }
  await page.locator("#undoBtn").click();
  expect(await colors(page)).toEqual(COLORS);
});

test("preenchimento parcial respeita vagas, limpeza e restauração", async ({ page }) => {
  const files = await photoFiles(page);
  const upload = page.locator("#fileInput");
  await upload.setInputFiles(files.slice(0, 2));
  await expect.poll(() => colors(page)).toEqual(COLORS.slice(0, 2));
  await upload.setInputFiles(files.slice(1));
  await expect(page.locator("#status.error")).toBeVisible();
  expect(await colors(page)).toEqual(COLORS.slice(0, 2));
  await expect(page.locator("#downloadBtn")).toBeDisabled();
  await upload.setInputFiles(files.slice(2));
  await expect.poll(() => colors(page)).toEqual(COLORS);
  await page.locator("#clearBtn").click();
  await expect(page.locator(".thumb.filled")).toHaveCount(0);
  await expect(page.locator("#downloadBtn")).toBeDisabled();
  await page.locator("#undoBtn").click();
  expect(await colors(page)).toEqual(COLORS);
});

test("limpar durante uma troca impede que a leitura pendente restaure a foto", async ({ page }) => {
  await importPhotos(page);
  const files = await photoFiles(page);
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode;
    const gate = new Promise(resolve => { window.releasePhoto = resolve; });
    HTMLImageElement.prototype.decode = async function () {
      await gate;
      return decode.call(this);
    };
    const revoke = URL.revokeObjectURL;
    window.photoReleased = new Promise(resolve => {
      URL.revokeObjectURL = url => {
        revoke(url);
        resolve();
      };
    });
  });
  await replaceThird(page, files[1]);
  await expect(page.locator("#downloadBtn")).toBeDisabled();
  await expect(page.locator("#printSheetBtn")).toBeDisabled();
  await expect(page.locator("#expandBtn")).toBeDisabled();
  await page.locator("#clearBtn").click();
  await page.evaluate(() => {
    window.releasePhoto();
    return window.photoReleased;
  });
  await expect(page.locator(".thumb.filled")).toHaveCount(0);
  await page.locator("#undoBtn").click();
  expect(await colors(page)).toEqual(COLORS);
});
