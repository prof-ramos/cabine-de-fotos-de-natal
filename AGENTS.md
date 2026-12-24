# Repository Guidelines

## Project Structure

The entire photo booth lives in `index.html`. The inline stylesheet defines the responsive layout and color themes. The markup groups controls into camera, styling, and text steps alongside the preview. The closing script handles capture, gallery imports, canvas rendering, and PNG downloads.

Edit `TEMPLATES` and `FILTERS` for styling options. Follow `renderStrip()` to see how the preview and exports share drawing code. Styles start from the phone layout; `min-width` queries add the tablet and desktop versions. Canvas helpers draw decorations, and Google Fonts supplies typefaces. Update `README.md` when usage or privacy behavior changes.

## Local Development

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open `http://localhost:8000`. Reload after editing. There is no dependency installation or build step.

Cloudflare Workers serves the page at https://cabine.proframos.com. `wrangler.jsonc`, `.assetsignore`, and `cloudflare/worker.js` define what gets published. Run `npx wrangler deploy` from `main` after the tests pass; merging does not publish.

Use HTTPS for camera testing on a separate phone. Opening `index.html` directly can block camera access on some devices.

## Coding Style

Use two spaces per indentation level, double quotes, and JavaScript semicolons. Keep helpers inside the existing script closure. Use camelCase for functions and DOM IDs, uppercase for configuration tables, and kebab-case for CSS custom properties such as `--on-green`. Write interface text and README updates in Brazilian Portuguese. No formatter or linter is configured.

## Browser Testing

Install development dependencies with `npm ci` and `npx playwright install chromium`. Run `npm test` with port 8000 free, or set `CABINE_PORT`. Add Playwright cases in `tests/*.spec.js`. Use synthetic photos and simulated cameras. Check affected flows on desktop and mobile.

1. Capture four photos and retake one. Verify the other three stay in place.
2. Deny camera access and import four distinct gallery images. Confirm their order.
3. Switch between the strip and 2×2 grid. Change filters, decorations, and text, then compare the downloaded PNG with the preview.
4. Open the 10×15 print PNG and check for two complete copies and a centered cut guide.

Keep photos on the device. Check the browser’s Network panel for unexpected image uploads during capture and export.

## Commits and Pull Requests

The initial commit uses a short Portuguese subject, `Cabine de fotos de Natal no navegador`. Follow that style. Describe the change, link relevant issues, and list browsers and flows tested. For visual changes, include screenshots using nonpersonal sample images.

## Agent skills

### Issue tracker

Use GitHub Issues as described in [the tracker guide](docs/agents/issue-tracker.md).

### Triage labels

Follow the five [triage roles](docs/agents/triage-labels.md).

### Domain docs

The booth has one domain. Follow [the domain guide](docs/agents/domain.md) for GLOSSARY.md and docs/adr/ when present.
