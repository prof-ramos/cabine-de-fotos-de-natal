const { test: base, expect } = require("@playwright/test");

const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors = [];
    const requests = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.context().route(/^https?:\/\//, route => {
      const request = route.request();
      const url = new URL(request.url());
      const local = url.origin === baseURL && !url.search &&
        ["/", "/index.html", "/icone.svg", "/apple-touch-icon.png", "/favicon.ico"].includes(url.pathname);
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

const COLORS = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0]];

async function photoFiles(page) {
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
  return images.map((image, i) => ({
    name: `foto-${i + 1}.png`,
    mimeType: "image/png",
    buffer: Buffer.from(image, "base64")
  }));
}

async function importPhotos(page, count = 4) {
  const files = await photoFiles(page);
  const waiting = page.waitForEvent("filechooser");
  await page.locator("#uploadBtn").click();
  const chooser = await waiting;
  expect(chooser.isMultiple()).toBe(true);
  await chooser.setFiles(files.slice(0, count));
  await expect(page.locator(".thumb.filled")).toHaveCount(count);
}

function colors(page) {
  return page.locator(".thumb.filled canvas").evaluateAll(canvases => canvases.map(canvas => {
    const pixel = canvas.getContext("2d").getImageData(canvas.width / 2, canvas.height / 2, 1, 1);
    return Array.from(pixel.data.slice(0, 3));
  }));
}

module.exports = { test, expect, COLORS, photoFiles, importPhotos, colors };
