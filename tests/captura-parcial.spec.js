const { test, expect } = require("@playwright/test");

test("completa uma a três vagas e só refaz todas com a montagem cheia", async ({ page }) => {
  await page.route("https://fonts.**", route => route.abort());
  await page.clock.install();
  await page.goto("/");
  await page.locator("#mainBtn").click();
  await page.waitForFunction(() => document.querySelector("video").videoWidth > 0);
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 1000)));
  const photo = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.getContext("2d").fillRect(0, 0, 300, 150);
    return canvas.toDataURL().split(",")[1];
  });
  const file = { name: "preta.png", mimeType: "image/png", buffer: Buffer.from(photo, "base64") };
  const pixels = () => page.locator(".thumb.filled canvas").evaluateAll(
    images => images.map(image => image.toDataURL()));
  const click = id => page.locator(id).evaluate(button => button.click());
  for (const n of [2, 1, 3]) {
    await page.locator("#fileInput").setInputFiles(Array(n).fill(file));
    await expect(page.locator(".thumb.filled")).toHaveCount(n);
    const original = await pixels();
    await expect(page.locator("#mainBtn")).toHaveText(n === 3 ? "Tirar a última foto" : "Tirar as " + (4 - n) + " fotos restantes");
    await click("#mainBtn");
    for (let i = 0; i < (4 - n) * 4; i++) await page.clock.fastForward(800);
    expect((await pixels()).slice(0, n)).toEqual(original);
    await expect(page.locator("#mainBtn")).toHaveText("Refazer as 4 fotos");
    await expect(page.locator("#downloadBtn")).toBeEnabled();
    await click("#clearBtn");
  }
  await click("#mainBtn");
  for (let i = 0; i < 3; i++) await page.clock.fastForward(800);
  await click("#cancelBtn");
  const first = await pixels();
  await click("#mainBtn");
  for (let i = 0; i < 12; i++) await page.clock.fastForward(800);
  expect((await pixels()).slice(0, 1)).toEqual(first);
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
  await click("#mainBtn");
  for (let i = 0; i < 16; i++) await page.clock.fastForward(800);
  expect((await pixels())[0]).not.toEqual(first[0]);
});
