# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People using a computer or phone to take four festive photos together in front of a screen (or select four photos from their gallery) to create a Christmas photo strip to save or print.

*Open decision:* Specific primary usage scenario (e.g., family gathering, solo/couple social sharing, or party kiosk) was not narrowed further; treat general holiday group and home use as primary until confirmed.

## Product Purpose

Provide a fast, self-contained Christmas photo booth in the browser that guides users through capturing or importing four photos, customizing the strip's template, layout, filter, decorations, and message, and downloading either a digital PNG or a 10×15 cm print-ready sheet. Success means anyone can go from opening the page to saving or printing a finished strip in minutes, with photos staying on their device.

## Positioning

Zero-friction, 100% private in-browser photo booth — no login, no app install, no cloud uploads, with both digital PNG and 10×15 print-ready output.

## Operating Context

- Runs in desktop and mobile web browsers; camera capture requires a secure context (HTTPS or `localhost`, as `file://` may block camera access on some devices).
- Local preview runs via `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root.
- When camera access is unavailable or denied, users import four photos from their device gallery to follow the same customization and export workflow.
- Physical workflow: export the 10×15 print sheet PNG (two side-by-side vertical strips with a centered cut guide), print on standard 10×15 photo paper, and cut in half.
- Sessions are ephemeral: photos live only in the active browser tab and must be downloaded before closing the page.

## Capabilities and Constraints

- **Capture & import:** Sequential 4-photo camera capture with countdown, flash, and pose prompts (`sorria`, `faça uma careta`, `mande um beijo`, `pose de Natal`); front/rear camera flip; stop/clear/cancel controls; single-photo retake by tapping a filled thumbnail with the camera on, or single-photo replacement from the gallery with the camera off; camera and gallery fill only the empty positions; an invalid gallery batch leaves the strip unchanged.
- **Customization:** 4 templates (`Clássica`, `Pinheiro`, `Noite dourada`, `Neve`), 2 layouts (`Tirinha vertical`, `Grade 2 × 2`), 5 filters (`Original`, `Quente`, `Vintage`, `Preto e branco`, `Gelo`), 3 decorative toggles (`Luzinhas`, `Neve`, `Azevinho`), and editable title (`Título`) and signature (`Assinatura`).
- **Export:** Digital PNG download (strip or 2×2 grid) and 10×15 cm print sheet PNG download (available for `Tirinha vertical`).
- **Privacy constraint:** 100% client-side processing; no server, no account, and no image uploads during capture or export.
- **Current architecture (in repo):** Single `index.html` plus icon files, with no build step or runtime dependencies (Playwright is a development dependency), and Brazilian Portuguese (`pt-BR`) interface copy.
- *Open decisions:* Whether single-file packaging and `pt-BR`-only localization are permanent constraints or open to future expansion.

## Brand Commitments

- **Name:** Cabine de Fotos de Natal
- **Language & voice:** Brazilian Portuguese (`pt-BR`); warm, festive, direct, everyday phrasing (e.g., "Quatro poses, uma tirinha pra guardar", "A cabine está pronta", "Suas fotos ficam nesta aba").

## Evidence on Hand

- Working single-file implementation in `index.html`.
- Usage, privacy, and repository conventions in `README.md` and `AGENTS.md`.
- No customer testimonials, press, analytics, or external brand asset kit on hand (do not fabricate).

## Product Principles

- **Privacy by architecture:** Photos never leave the device; capture, compositing, and export happen strictly in the browser.
- **Zero-friction start:** Open the page and start shooting immediately—no login, no download, no setup wall.
- **Graceful fallback:** Without a camera, gallery upload completes the exact same 4-photo strip flow.
- **Digital and physical output:** Every vertical strip works both as a shareable PNG and as a cut-ready 10×15 print sheet.

## Accessibility & Inclusion

Current implementation supports `prefers-reduced-motion`, `prefers-color-scheme`, visible keyboard focus indicators, `aria-live` status announcements, and `aria-pressed` toggle states. Formal accessibility compliance level (e.g., WCAG AA) is not yet formally specified.
