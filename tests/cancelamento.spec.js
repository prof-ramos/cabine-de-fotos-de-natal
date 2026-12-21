const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.route("https://fonts.**", route => route.abort());
  await page.clock.install();
  await page.goto("/");
  await page.locator("#mainBtn").click();
  await page.waitForFunction(() => document.querySelector("video").videoWidth > 0);
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 1000)));
});

test("reinício durante a contagem mantém os controles da nova sessão", async ({ page }) => {
  const main = page.locator("#mainBtn");
  await main.evaluate(b => b.click());
  await page.clock.fastForward(300);
  await page.locator("#cancelBtn").evaluate(b => b.click());
  await main.evaluate(b => b.click());
  await page.clock.fastForward(600);
  expect(await main.isDisabled()).toBe(true);
  await expect(page.locator("#cancelBtn")).toBeVisible();
  await expect(page.locator("#countdown")).toBeVisible();
  for (let i = 0; i < 16; i++) await page.clock.fastForward(800);
  await expect(page.locator(".thumb.filled")).toHaveCount(4);
  await expect(main).toBeEnabled();
});

test("cancelar entre poses e desligar preserva a primeira foto", async ({ page }) => {
  const main = page.locator("#mainBtn");
  await main.evaluate(b => b.click());
  for (let i = 0; i < 3; i++) await page.clock.fastForward(800);
  await page.locator("#cancelBtn").evaluate(b => b.click());
  await page.clock.fastForward(20000);
  await expect(page.locator(".thumb.filled")).toHaveCount(1);
  await main.evaluate(b => b.click());
  await page.clock.fastForward(200);
  await page.locator("#stopBtn").evaluate(b => b.click());
  await expect(page.locator("#countdown")).toBeHidden();
  await page.clock.fastForward(20000);
  await expect(page.locator(".thumb.filled")).toHaveCount(1);
});

test("falha ao ler vídeo libera os controles", async ({ page }) => {
  await page.evaluate(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
      if (source instanceof HTMLVideoElement) throw new Error("Quadro indisponível");
      return draw.call(this, source, ...args);
    };
  });
  await page.locator("#mainBtn").evaluate(b => b.click());
  for (let i = 0; i < 3; i++) await page.clock.fastForward(800);
  await expect(page.locator("#status.error")).toBeVisible();
  await expect(page.locator("#mainBtn")).toBeEnabled();
  await expect(page.locator(".thumb.filled")).toHaveCount(0);
});
