const { test, expect } = require("./fixtures");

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
  await page.goto("/");
});

test("lote inválido ou incompleto preserva as quatro fotos e o download", async ({ page }) => {
  await select(page, ["white", "black", "gray", "red"]);
  await expect(page.locator("#downloadBtn")).toBeEnabled();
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
  await select(page, ["white", "white", "white"]);
  await expect(page.locator("#status")).toHaveClass(/error/);
  expect(await pixels(page)).toEqual([[128, 128, 128], [0, 0, 0]]);

  await page.evaluate(() => {
    const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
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
    // Segura a abertura de cada foto até o teste liberar.
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      ...src,
      set(value) { pending.push(() => src.set.call(this, value)); }
    });
    // As fotos abrem uma por vez: libera a mais recente até `n` terminarem.
    window.releaseLatest = async n => {
      for (let i = 0; i < n; i++) {
        while (!pending.length) await new Promise(resolve => setTimeout(resolve, 5));
        pending.pop()();
        await new Promise(resolve => setTimeout(resolve, 60));
      }
    };
  });
  await select(page, ["white"]);
  await select(page, ["black", "white"]);
  await page.evaluate(() => releaseLatest(2));
  await expect.poll(() => pixels(page)).toEqual([[128, 128, 128], [0, 0, 0], [0, 0, 0], [255, 255, 255]]);
  await page.evaluate(() => pending.shift()());
  await page.waitForFunction(() => activeURLs.size === 0);
  expect(await pixels(page)).toEqual([[128, 128, 128], [0, 0, 0], [0, 0, 0], [255, 255, 255]]);
  await select(page, ["red", "blue", "lime", "white"]);
  await expect(page.locator("#expandBtn")).toBeDisabled();
  await expect(page.locator("#downloadBtn")).toBeDisabled();
  await expect(page.locator("#printSheetBtn")).toBeDisabled();
  await page.evaluate(() => releaseLatest(4));
  await expect.poll(() => pixels(page)).toEqual([[255, 0, 0], [0, 0, 255], [0, 255, 0], [255, 255, 255]]);
  await select(page, ["white", "white", "white", "white"]);
  await page.locator("#clearBtn").click();
  await page.evaluate(() => pending.splice(0).forEach(resume => resume()));
  await page.waitForFunction(() => activeURLs.size === 0);
  await expect(page.locator(".thumb.filled")).toHaveCount(0);
  await expect(page.locator("#downloadBtn")).toBeDisabled();
  await page.locator("#undoBtn").click();
  expect(await pixels(page)).toEqual([RED, BLUE, [0, 255, 0], WHITE]);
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

const RED = [255, 0, 0], WHITE = [255, 255, 255], BLACK = [0, 0, 0], GRAY = [128, 128, 128], BLUE = [0, 0, 255];

// Toca na miniatura e responde ao seletor de arquivos que ela abre.
async function replace(page, index, contents) {
  const pending = page.waitForEvent("filechooser");
  await page.locator(".thumb").nth(index).click();
  const chooser = await pending;
  expect(chooser.isMultiple()).toBe(false);
  if (contents) await chooser.setFiles({ name: "nova.png", mimeType: "image/png", buffer: contents });
}

async function png(page, color) {
  const data = await page.evaluate(color => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 300, 150);
    return canvas.toDataURL().split(",")[1];
  }, color);
  return Buffer.from(data, "base64");
}

test("tocar em uma miniatura troca só aquela foto", async ({ page }) => {
  await select(page, ["white", "black", "gray", "red"]);
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
  await expect(page.locator(".thumb").nth(2)).toHaveAttribute("aria-label", "Foto 3, foto.png, trocar pela galeria");
  await replace(page, 2, await png(page, "blue"));
  await expect(page.locator("#status")).toHaveText("Foto 3 trocada.");
  expect(await pixels(page)).toEqual([WHITE, BLACK, BLUE, RED]);
  await expect(page.locator(".thumb").nth(2)).toHaveAccessibleName("Foto 3, nova.png, trocar pela galeria");
  await expect(page.locator("#downloadBtn")).toBeEnabled();
  await expect(page.locator("#printSheetBtn")).toBeEnabled();
  await page.locator("#undoBtn").click();
  await expect(page.locator(".thumb").nth(2)).toHaveAccessibleName("Foto 3, foto.png, trocar pela galeria");
  expect(await pixels(page)).toEqual([WHITE, BLACK, GRAY, RED]);
});

test("troca inválida ou cancelada preserva a montagem e não deixa destino preso", async ({ page }) => {
  await select(page, ["white", "black", "gray", "red"]);
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
  await replace(page, 1, Buffer.from("invalid"));
  await expect(page.locator("#status.error")).toContainText("Nada mudou na tirinha");
  expect(await pixels(page)).toEqual([WHITE, BLACK, GRAY, RED]);

  await replace(page, 1, null);
  const pending = page.waitForEvent("filechooser");
  await page.locator("#uploadBtn").click();
  const chooser = await pending;
  expect(chooser.isMultiple()).toBe(true);
  await chooser.setFiles({ name: "uma.png", mimeType: "image/png", buffer: await png(page, "blue") });
  await expect(page.locator("#status.error")).toContainText("escolha 4 fotos juntas");
  expect(await pixels(page)).toEqual([WHITE, BLACK, GRAY, RED]);
});
