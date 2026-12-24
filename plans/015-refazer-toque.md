# Plan 015: Exibir o rótulo "Refazer" nas miniaturas em dispositivos de toque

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
- **Category**: bug
- **Planned at**: commit `43af237`, 2026-12-22
- **Issue**: https://github.com/prof-ramos/cabine-de-fotos-de-natal/issues/13

## Why this matters

Celulares são uma das plataformas principais da cabine (`PRODUCT.md`). Hoje, o rótulo `.redo` ("Refazer") sobre cada miniatura preenchida só aparece em `:hover` ou `:focus-visible` (`index.html:179`). Em telas de toque (`@media (hover: none)`), não existe hover, então o usuário nunca vê a indicação visual de que pode tocar em uma foto para refazê-la. Mostrar `.redo` automaticamente quando `hover: none` torna a ação descobrível no celular sem poluir o desktop.

## Current state

- `index.html` (linhas 172–180):
  ```css
  .thumb .redo {
    position: absolute; left: 0; right: 0; bottom: 0; z-index: 2;
    background: rgba(8, 24, 16, 0.72); color: #fff; font-size: 0.72rem; font-weight: 600;
    padding: 4px 2px; display: none;
  }
  .thumb.filled.retakable { cursor: pointer; }
  .thumb.filled.retakable:hover .redo, .thumb.filled.retakable:focus-visible .redo { display: block; }
  ```
- A classe `retakable` só é aplicada em `refreshThumbs()` (`index.html:537`) quando `!!p && !!state.stream && !state.capturing`. Ou seja, o rótulo só aparecerá quando a foto existir, a câmera estiver ligada e nenhuma contagem estiver em andamento.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Rodar testes | `npm test` | todos passam, exit 0 |

## Scope

**In scope** (the only files you should modify):
- `index.html`
- `tests/cabine.spec.js` (adicionar verificação em contexto com `hasTouch: true` / emulação ou media query)
- `plans/README.md` (status update only, unless reviewer maintains the index)

**Out of scope** (do NOT touch):
- Comportamento de clique das miniaturas quando a câmera está desligada — isso pertence ao estudo `009-troca-individual.md`.

## Git workflow

- Branch: `cabine/015-refazer-toque`
- Mensagem de commit curta em português (ex.: `Exibe rótulo Refazer nas miniaturas em telas de toque`).
- Não faça `git push` nem abra PR sem instrução explícita.

## Steps

### Step 1: Adicionar regra `@media (hover: none)` para `.thumb.filled.retakable .redo`

Em `index.html`, logo após a linha 179 (`.thumb.filled.retakable:hover .redo, .thumb.filled.retakable:focus-visible .redo { display: block; }`), adicione:
```css
      @media (hover: none) {
        .thumb.filled.retakable .redo { display: block; }
      }
```

**Verify**: `grep -n "hover: none" index.html` → retorna a nova media query

### Step 2: Adicionar teste Playwright em `tests/cabine.spec.js`

Adicione um teste que:
1. Abre a página em viewport móvel (`390x844`) com dispositivo de toque (`hasTouch: true` no contexto ou `page.emulateMedia` se necessário — verifique no Chromium se `hasTouch: true` ativa `matchMedia("(hover: none)").matches === true`).
2. Liga a câmera e importa ou captura ao menos uma foto (ou importa 4 fotos + liga a câmera) para que `.thumb.filled.retakable` exista.
3. Confirma que `.thumb.filled.retakable .redo` está visível (`toBeVisible()`) sem precisar de hover.

**Verify**: `npm test` → todos passam, exit 0

## Test plan

- Novo caso em `tests/cabine.spec.js` validando visibilidade de `.redo` em dispositivo sem hover quando a câmera está ligada e há fotos preenchidas.
- Verificação: `npm test` → todos os testes passam.

## Done criteria

- [ ] `index.html` contém `@media (hover: none)` exibindo `.thumb.filled.retakable .redo`
- [ ] `npm test` sai com código 0 e o novo teste de toque passa
- [ ] `git status --short` mostra apenas `index.html`, `tests/cabine.spec.js` (e `plans/README.md`, se aplicável)

## STOP conditions

Stop and report back (do not improvise) if:
- `hasTouch: true` no Chromium do Playwright não ativar `(hover: none)` — pare e reporte antes de contornar o teste.

## Maintenance notes

- Se o estudo `009-troca-individual.md` tornar miniaturas clicáveis também sem câmera ligada, revisar a classe `retakable` e o texto de `.redo` para refletir troca pela galeria.
