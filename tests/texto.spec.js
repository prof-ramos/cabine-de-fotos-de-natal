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

test("assinatura da família cabe nos 660 px da tirinha", async ({ page }) => {
  const signature = "Família Oliveira e amigos reunidos em 2026";
  await page.locator("#subtitleInput").fill(signature);
  const draw = await page.waitForFunction(text =>
    window.textDraws.find(entry => entry.text === text), signature.toUpperCase());
  const { width, spacing } = await draw.jsonValue();
  expect(spacing).toBe("0px");
  expect(width).toBeLessThanOrEqual(660);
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
      ["Ligações", "ﬃ".repeat(44)], // A maiúscula FFI pode ultrapassar a margem até em 12 px.
      ["W".repeat(34), "W".repeat(44)]
    ]) {
      await page.locator("#titleInput").fill(title);
      await page.locator("#subtitleInput").fill(signature);
      const lines = await page.evaluate(async title => {
        await new Promise(requestAnimationFrame);
        const start = window.textDraws.findLastIndex(line => line.text === title);
        return window.textDraws.slice(start);
      }, title);
      expect(lines.map(line => line.text)).toEqual(signature ? [title, signature.toUpperCase()] : [title]);
      for (const [index, line] of lines.entries()) {
        const limit = width - (index === 0 ? 240 : 220);
        expect(line.x).toBe(width / 2);
        expect(line.align).toBe("center");
        expect(Math.min(line.width, line.maxWidth ?? Infinity)).toBeLessThanOrEqual(limit);
        if (line.width > limit) expect(line.font).toContain("12px");
      }
      if (signature === "Ana") {
        expect(lines[0].font).toContain(format === "tirinha" ? "118px" : "128px");
        expect(lines[1].font).toContain("600 40px");
        expect(lines[1].spacing).toBe("6px");
      }
    }
    await checkPng(page);
  });
}
