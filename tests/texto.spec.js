const { test, expect } = require("@playwright/test");
const { readFile } = require("node:fs/promises");

test.beforeEach(async ({ page, baseURL }) => {
  await page.route(/^https?:\/\//, route => {
    const request = route.request();
    if (new URL(request.url()).origin === baseURL) return route.continue();
    return route.fulfill({ contentType: "text/css", body: "" });
  });
  await page.addInitScript(() => {
    window.textDraws = [];
    const original = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
      if (this.canvas.id === "stripCanvas") {
        const width = this.measureText(text).width;
        window.textDraws.push({
          text, x, width, maxWidth, align: this.textAlign,
          font: this.font, spacing: this.letterSpacing
        });
      }
      return original.apply(this, arguments);
    };
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.getContext("2d").fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL().split(",")[1];
  });
  await page.locator("#fileInput").setInputFiles(Array.from({ length: 4 }, (_, i) => ({
    name: `foto-${i}.png`, mimeType: "image/png", buffer: Buffer.from(png, "base64")
  })));
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
});

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([]);
});

// Linhas do último desenho completo da prévia.
function drawnLines(page) {
  return page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    await frame();
    window.textDraws = [];
    document.querySelector("#titleInput").dispatchEvent(new Event("input", { bubbles: true }));
    await frame();
    await frame();
    return window.textDraws;
  });
}

test("assinatura longa da família aparece inteira dentro das margens", async ({ page }) => {
  const signature = "Família Oliveira e amigos reunidos em 2026";
  await page.locator("#subtitleInput").fill(signature);
  const [, ...lines] = await drawnLines(page);
  expect(lines.map(line => line.text).join(" ")).toBe(signature);
  for (const line of lines) expect(line.width).toBeLessThanOrEqual(730);
});

async function checkPng(page) {
  const preview = await page.locator("#stripCanvas").evaluateHandle(canvas =>
    canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height));
  const pending = page.waitForEvent("download");
  await page.locator("#downloadBtn").click();
  const file = await pending;
  const png = await readFile(await file.path(), "base64");
  const identical = await preview.evaluate(async (expected, data) => {
    const image = new Image();
    image.src = "data:image/png;base64," + data;
    await image.decode();
    if (image.width !== expected.width || image.height !== expected.height) return false;
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const actual = ctx.getImageData(0, 0, image.width, image.height).data;
    for (let i = 0; i < actual.length; i++) {
      if (actual[i] !== expected.data[i]) return false;
    }
    return true;
  }, png);
  await preview.dispose();
  expect(identical).toBe(true);
}

for (const [format, width] of [["tirinha", 880], ["grade", 1440]]) {
  test(`recado completo e centralizado na prévia e no PNG da ${format}`, async ({ page }) => {
    await page.locator(`[data-layout=${format}]`).click();
    for (const [title, signature] of [
      ["Abraços e corações", "Inês e João"],
      ["Só o título", ""],
      ["Paz!", "Ana"],
      ["Ligações", "ﬃ".repeat(44)],
      ["W".repeat(34), "W".repeat(44)]
    ]) {
      await page.locator("#titleInput").fill(title);
      await page.locator("#subtitleInput").fill(signature);
      const lines = await drawnLines(page);
      expect(lines.map(line => line.text).join(" ")).toBe([title, signature].filter(Boolean).join(" "));
      for (const line of lines) {
        expect(line.x).toBe(width / 2);
        expect(line.align).toBe("center");
        expect(line.width).toBeLessThanOrEqual(width - 130);
      }
      if (signature === "Ana") {
        expect(lines[0].font).toContain("138px");
        expect(lines[1].font).toContain("46px");
      }
    }
    await checkPng(page);
  });
}
