# Plan 014: Adicionar meta tag CSP restritiva e `no-referrer` nos links de fontes

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 43af237..HEAD -- index.html`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: security
- **Planned at**: commit `43af237`, 2026-12-22
- **Issue**: https://github.com/prof-ramos/cabine-de-fotos-de-natal/issues/12

## Why this matters

Um dos princípios centrais em `PRODUCT.md` é "Privacy by architecture: Photos never leave the device; capture, compositing, and export happen strictly in the browser". Hoje essa garantia existe apenas por disciplina de código: `index.html` não declara Content Security Policy (CSP) nem `referrerpolicy="no-referrer"` nas requisições externas ao Google Fonts. Adicionar uma meta tag CSP com `connect-src 'none'`, `form-action 'none'` e `object-src 'none'` faz o próprio navegador bloquear qualquer tentativa acidental de exfiltração de rede.

## Current state

- `index.html` (linhas 3–15):
  ```html
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="color-scheme" content="light dark" />
    <link rel="icon" href="data:," />
    <title>Cabine de Fotos de Natal</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Great+Vibes&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800;6..12,900&display=swap"
      rel="stylesheet"
    />
  ```
- O app usa:
  - CSS inline e JS inline (`'unsafe-inline'` é necessário enquanto for arquivo único sem build).
  - `URL.createObjectURL(...)` para leitura de imagens da galeria e download de PNG (`img-src 'self' blob: data:`, `media-src 'self' blob:`).
  - Google Fonts (`style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`, `font-src 'self' https://fonts.gstatic.com`).
  - Nenhuma chamada `fetch`, `XMLHttpRequest`, `WebSocket` ou `<form>` (`connect-src 'none'`, `form-action 'none'`, `object-src 'none'`, `base-uri 'none'`).

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Rodar suíte completa | `npm test` | todos passam, exit 0 |

## Scope

**In scope** (the only files you should modify):
- `index.html`
- `tests/cabine.spec.js` (adicionar asserção ou novo teste verificando CSP/console sem violações)
- `plans/README.md` (status update only, unless reviewer maintains the index)

**Out of scope** (do NOT touch):
- Remoção do Google Fonts — esse tema pertence ao estudo `plans/estudos/011-offline.md`.
- Extração de JS/CSS para arquivos externos — `README.md` mantém distribuição em HTML único.

## Git workflow

- Branch: `cabine/014-csp-privacidade`
- Mensagem de commit curta em português (ex.: `Adiciona CSP restritiva e no-referrer nas fontes`).
- Não faça `git push` nem abra PR sem instrução explícita.

## Steps

### Step 1: Adicionar meta tag CSP e `referrerpolicy="no-referrer"` em `index.html`

No `<head>` de `index.html`, logo após `<meta name="color-scheme" content="light dark" />`, adicione:
```html
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'"
    />
```
E adicione `referrerpolicy="no-referrer"` nos três `<link>` do Google Fonts (`preconnect` e `stylesheet`).

**Verify**: `grep -n "Content-Security-Policy" index.html` → retorna a linha da meta tag

### Step 2: Verificar ausência de violações de CSP nos testes

Adicione em `tests/cabine.spec.js` um teste que abre `/`, verifica a presença da meta tag `Content-Security-Policy` com `connect-src 'none'`, importa 4 fotos, gera download do PNG e confirma que nenhum evento `securitypolicyviolation` foi disparado na página.

**Verify**: `npm test` → todos passam, exit 0

## Test plan

- Teste em `tests/cabine.spec.js` ouvindo `document.addEventListener("securitypolicyviolation", ...)` durante carregamento, importação da galeria e download de PNG.
- Verificação: `npm test` → todos os testes passam sem `pageerror` e sem violações de CSP.

## Done criteria

- [ ] `index.html` contém `<meta http-equiv="Content-Security-Policy" ...>` com `connect-src 'none'` e `form-action 'none'`
- [ ] Os `<link>` de `fonts.googleapis.com` e `fonts.gstatic.com` possuem `referrerpolicy="no-referrer"`
- [ ] `npm test` sai com código 0 e o novo teste de CSP passa
- [ ] `git status --short` mostra apenas `index.html`, `tests/cabine.spec.js` (e `plans/README.md`, se aplicável)

## STOP conditions

Stop and report back (do not improvise) if:
- Alguma diretiva da CSP bloquear `video.srcObject`, `URL.createObjectURL`, `toDataURL`, `AudioContext` ou `document.fonts` no Chromium durante `npm test`. Nesse caso, pare e reporte qual diretiva gerou violação.

## Maintenance notes

- Quando o estudo `011-offline.md` for implementado (removendo Google Fonts), `https://fonts.googleapis.com` e `https://fonts.gstatic.com` podem ser removidos da CSP.
- Meta tags CSP não suportam `frame-ancestors`; se o projeto for hospedado com cabeçalhos HTTP no futuro, configurar `frame-ancestors 'none'` no servidor.
