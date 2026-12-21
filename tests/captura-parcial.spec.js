const { test, expect } = require("@playwright/test");

test("completa uma a três vagas e só refaz todas com a montagem cheia", async ({ page }) => {
  await page.route("https://fonts.**", route => route.abort());
  await page.clock.install();
  await page.goto("/");
  await page.locator("#mainBtn").click();
  await page.waitForFunction(() => document.querySelector("video").videoWidth > 0);
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 1000)));
  const photos = await page.evaluate(() => {
    window.framesRead = 0;
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
      if (source instanceof HTMLVideoElement) window.framesRead++;
      return draw.call(this, source, ...args);
    };
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    return ["red", "lime", "blue"].map(color => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 300, 150);
      return canvas.toDataURL().split(",")[1];
    });
  });
  const files = photos.map((png, i) => ({
    name: i + ".png", mimeType: "image/png", buffer: Buffer.from(png, "base64")
  }));
  const count = () => page.evaluate(() => {
    const result = window.framesRead;
    window.framesRead = 0;
    return result;
  });
  const pixels = () => page.locator(".thumb.filled canvas").evaluateAll(
    images => images.map(image => image.toDataURL()));
  const click = id => page.locator(id).evaluate(button => button.click());
  for (const n of [2, 1, 3]) {
    await page.locator("#fileInput").setInputFiles(files.slice(0, n));
    await expect(page.locator(".thumb.filled")).toHaveCount(n);
    const original = await pixels();
    await expect(page.locator("#mainBtn")).toHaveText(n === 3 ? "Tirar a última foto" : "Tirar as " + (4 - n) + " fotos restantes");
    await click("#mainBtn");
    for (let i = 0; i < (4 - n) * 4; i++) await page.clock.fastForward(800);
    expect(await count()).toBe(4 - n);
    expect((await pixels()).slice(0, n)).toEqual(original);
    await expect(page.locator("#mainBtn")).toHaveText("Refazer as 4 fotos");
    await expect(page.locator("#downloadBtn")).toBeEnabled();
    await click("#clearBtn");
  }
  await click("#mainBtn");
  for (let i = 0; i < 3; i++) await page.clock.fastForward(800);
  await click("#cancelBtn");
  expect(await count()).toBe(1);
  const first = await pixels();
  await click("#mainBtn");
  for (let i = 0; i < 12; i++) await page.clock.fastForward(800);
  expect(await count()).toBe(3);
  expect((await pixels()).slice(0, 1)).toEqual(first);
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
  await click("#mainBtn");
  for (let i = 0; i < 16; i++) await page.clock.fastForward(800);
  expect(await count()).toBe(4);
  await click(".thumb:nth-child(2)");
  for (let i = 0; i < 4; i++) await page.clock.fastForward(800);
  expect(await count()).toBe(1);
});
