const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.route("https://fonts.**", route => route.abort());
  await page.addInitScript(() => {
    window.calls = 0;
    window.streams = [];
    window.lens = "user";
    navigator.mediaDevices.getUserMedia = async () => {
      window.calls++;
      // A lente pedida falha uma vez; a anterior volta a abrir.
      if (window.rejectLens) {
        window.rejectLens = false;
        throw new DOMException("Ocupada", "NotReadableError");
      }
      const canvas = document.createElement("canvas");
      canvas.width = 400;
      canvas.height = 300;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "red";
      ctx.fillRect(0, 0, 200, 300);
      ctx.fillStyle = "blue";
      ctx.fillRect(200, 0, 200, 300);
      const stream = canvas.captureStream(10);
      streams.push({ stream, canvas });
      const lens = window.lens;
      stream.getVideoTracks()[0].getSettings = () => ({ facingMode: lens });
      if (window.hold) await new Promise(resolve => { window.release = resolve; });
      return stream;
    };
  });
  await page.goto("/");
  await page.locator("#mainBtn").click();
  await page.waitForFunction(() => document.querySelector("video").videoWidth > 0);
});

test("troca negada mantém a orientação da foto igual à do visor", async ({ page }) => {
  await page.evaluate(() => { window.rejectLens = true; });
  await page.locator("#flipBtn").click();
  await expect(page.locator("#status.error")).toContainText("A câmera anterior continua ligada");
  await expect(page.locator("video")).toHaveClass(/mirror/);
  await page.locator("#mainBtn").click();
  await expect(page.locator(".thumb.filled").first()).toBeVisible({ timeout: 15000 });
  await page.locator("#cancelBtn").click();
  const left = await page.locator(".thumb canvas").first().evaluate(canvas =>
    Array.from(canvas.getContext("2d").getImageData(30, 75, 1, 1).data));
  expect(left).toEqual([0, 0, 255, 255]);
});

test("usa a lente entregue e encerra o fluxo substituído", async ({ page }) => {
  await page.locator("#flipBtn").click();
  await expect(page.locator("video")).toHaveClass(/mirror/);
  await page.evaluate(() => { window.lens = "environment"; });
  await page.locator("#flipBtn").click();
  await expect(page.locator("video")).not.toHaveClass(/mirror/);
  expect(await page.evaluate(() => streams.map(s => s.stream.active))).toEqual([false, false, true]);
});

test("desligar durante a troca descarta o fluxo tardio e evita pedidos duplicados", async ({ page }) => {
  await page.evaluate(() => {
    window.hold = true;
    document.querySelector("#flipBtn").click();
    document.querySelector("#flipBtn").click();
  });
  await expect(page.locator("#mainBtn")).toBeDisabled();
  await page.locator("#stopBtn").click();
  await page.evaluate(() => window.release());
  await expect.poll(() => page.evaluate(() => streams.map(s => s.stream.active))).toEqual([false, false]);
  await expect(page.locator("#mainBtn")).toHaveText("Ligar a câmera");
});
