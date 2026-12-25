const { defineConfig } = require("@playwright/test");

const port = Number(process.env.CABINE_PORT || 8000);
const baseURL = `http://127.0.0.1:${port}`;

const mobile = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

const mobileTests = /\/(auditoria|cabine|galeria)\.spec\.js$/;

module.exports = defineConfig({
  testDir: "./tests",
  workers: 2,
  // A câmera simulada usa parâmetros exclusivos do Chromium.
  projects: process.env.CABINE_WEBKIT === "1" ? [
    { name: "webkit", testMatch: mobileTests, use: { ...mobile, browserName: "webkit", launchOptions: { args: [] } }, grepInvert: /@camera/ }
  ] : [
    { name: "chromium", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", testMatch: mobileTests, use: mobile }
  ],
  use: {
    baseURL,
    launchOptions: {
      args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"]
    }
  },
  webServer: {
    command: `python3 -m http.server ${port} --bind 127.0.0.1`,
    url: baseURL,
    reuseExistingServer: false
  }
});
