# Plan 013: Avisar antes de fechar ou recarregar a aba com fotos não salvas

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

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: commit `43af237`, 2026-12-22
- **Issue**: https://github.com/prof-ramos/cabine-de-fotos-de-natal/issues/11

## Why this matters

As sessões da cabine são efêmeras: todas as fotos vivem apenas na memória da aba atual (`PRODUCT.md` e rodapé em `index.html:422`). Hoje não existe nenhum listener de `beforeunload`, então fechar a aba, recarregar ou deslizar para voltar no celular apaga silenciosamente as fotos recém-tiradas mesmo antes do usuário baixar o PNG. Um aviso nativo de saída quando houver fotos não salvas evita perda acidental sem atrapalhar quando o usuário já baixou ou ainda não tirou fotos.

## Current state

- `index.html` (linhas 449–466) define `state`:
  ```js
  var state = {
    photos: [null, null, null, null], // canvas elements 1000x750
    ...
    capturing: false,
    cancelToken: 0
  };
  ```
- `index.html` (linhas 1249–1286) dispara downloads em `downloadBtn` e `printSheetBtn`.
- `index.html` (linhas 1135–1143) limpa as fotos em `clearBtn`.
- Não há nenhum `window.addEventListener("beforeunload", ...)` em `index.html`.
- Convenções (`AGENTS.md`): 2 espaços de indentação, aspas duplas, ponto e vírgula, `var`/funções dentro da closure existente, `camelCase`.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Rodar testes | `npm test` | todos passam, exit 0 |
| Rodar apenas o novo spec | `npx playwright test tests/aviso-saida.spec.js` | todos passam, exit 0 |

## Scope

**In scope** (the only files you should modify):
- `index.html`
- `tests/aviso-saida.spec.js` (create)
- `plans/README.md` (status update only, unless reviewer maintains the index)

**Out of scope** (do NOT touch):
- Persistência em `localStorage`/`IndexedDB` — `PRODUCT.md` define sessões efêmeras na aba.
- Qualquer alteração em `TEMPLATES`, `FILTERS` ou `renderStrip()`.

## Git workflow

- Branch: `cabine/013-aviso-ao-sair`
- Mensagem de commit curta em português (ex.: `Avisa antes de sair da aba com fotos não salvas`).
- Não faça `git push` nem abra PR sem instrução explícita.

## Steps

### Step 1: Rastrear estado de alterações não salvas (`hasUnsavedChanges`)

Em `index.html`, adicione `hasUnsavedChanges: false` ao objeto `state`.
- Marque `state.hasUnsavedChanges = true` sempre que uma foto for capturada (`captureSequence`, ao atribuir `state.photos[idx] = frame`) ou importada (`fileInput` change handler, ao atribuir `state.photos = next`), ou quando o usuário alterar modelo, formato, filtro, enfeites ou texto **enquanto `filledCount() > 0`**.
- Marque `state.hasUnsavedChanges = false` quando:
  - `clearBtn` apagar todas as fotos (`filledCount() === 0`);
  - `downloadBtn` ou `printSheetBtn` concluir o disparo do download.

**Verify**: `grep -n "hasUnsavedChanges" index.html` → mostra declaração em `state`, marcações em captura/galeria e limpeza em `clearBtn`/`downloadBtn`/`printSheetBtn`

### Step 2: Registrar listener `beforeunload`

Adicione na closure de `index.html`:
```js
window.addEventListener("beforeunload", function (event) {
  if (!state.hasUnsavedChanges || filledCount() === 0) return;
  event.preventDefault();
  event.returnValue = "";
});
```

**Verify**: `grep -n "beforeunload" index.html` → retorna a linha do listener

### Step 3: Criar testes Playwright em `tests/aviso-saida.spec.js`

Modele após `tests/cabine.spec.js` (usando o mesmo helper de importação sintética de fotos). Cubra:
1. Sem fotos, despachar `new Event("beforeunload", { cancelable: true })` NÃO chama `preventDefault()` (`defaultPrevented === false`).
2. Após importar 4 fotos, despachar `beforeunload` cancelável resulta em `defaultPrevented === true`.
3. Após clicar em `#downloadBtn` (ou `#clearBtn`), despachar `beforeunload` cancelável volta a `defaultPrevented === false`.
4. Após baixar e depois trocar o filtro ou o título com as 4 fotos presentes, `defaultPrevented` volta a ser `true`.

**Verify**: `npx playwright test tests/aviso-saida.spec.js` → todos passam, exit 0

## Test plan

- Novo arquivo: `tests/aviso-saida.spec.js`, estruturado como `tests/cabine.spec.js`.
- Verificação completa: `npm test` → todos os testes passam (23 existentes + novos).

## Done criteria

- [ ] `npx playwright test tests/aviso-saida.spec.js` sai com código 0
- [ ] `npm test` sai com código 0 (sem regressões nos 23 testes existentes)
- [ ] `git status --short` mostra apenas `index.html`, `tests/aviso-saida.spec.js` (e `plans/README.md`, se aplicável)

## STOP conditions

Stop and report back (do not improvise) if:
- Os trechos em `index.html` (`state`, `downloadBtn`, `printSheetBtn`, `clearBtn`) divergirem do "Current state".
- Algum teste existente em `tests/*.spec.js` travar em diálogo `beforeunload` ao fechar a página no Playwright (se isso ocorrer, investigar se `beforeunload` interfere no encerramento do contexto de teste e reportar).

## Maintenance notes

- Se no futuro for adicionada troca individual de foto pela galeria (estudo `009`), lembrar de marcar `state.hasUnsavedChanges = true` ao substituir a foto.
- O navegador controla o texto exibido no diálogo de `beforeunload`; não tentar customizar a mensagem.
