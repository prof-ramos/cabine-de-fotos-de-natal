# Plan 012: Adicionar fluxo de CI no GitHub Actions para rodar os testes Playwright

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 43af237..HEAD -- .github/workflows/ci.yml package.json`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: dx
- **Planned at**: commit `43af237`, 2026-12-22
- **Issue**: https://github.com/prof-ramos/cabine-de-fotos-de-natal/issues/10

## Why this matters

O repositório já possui 23 testes Playwright em `tests/*.spec.js` que validam captura, galeria, cancelamento, texto, câmera, renderização e privacidade, mas não há nenhuma pasta `.github/workflows/`. Sem CI, regressões em `index.html` só são detectadas quando quem altera lembra de rodar `npm test` localmente. Um workflow simples no GitHub Actions garante que todo push e pull request execute a suíte completa automaticamente.

## Current state

- `package.json` (linhas 1–10):
  ```json
  {
    "name": "cabine-de-fotos-de-natal",
    "private": true,
    "scripts": {
      "test": "playwright test"
    },
    "devDependencies": {
      "@playwright/test": "1.66.1"
    }
  }
  ```
- `playwright.config.js` (linhas 1–21) sobe `python3 -m http.server ${port} --bind 127.0.0.1` na porta `8000` (ou `CABINE_PORT`) e executa os testes em Chromium.
- Não existe `.github/workflows/` na raiz do repositório.
- `README.md` exige Node.js 20 ou superior com npm e Python 3 para rodar os testes.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Validar YAML | `python3 -c "import yaml; yaml.safe_load(open('.github/workflows/ci.yml'))"` (ou validação sintática equivalente) | exit 0 |
| Rodar testes localmente | `npm test` | `23 passed`, exit 0 |
| Conferir arquivos modificados | `git status --short` | apenas `.github/workflows/ci.yml` e `plans/README.md` |

## Scope

**In scope** (the only files you should modify):
- `.github/workflows/ci.yml` (create)
- `plans/README.md` (status update only, unless reviewer maintains the index)

**Out of scope** (do NOT touch):
- `index.html`, `package.json`, `playwright.config.js`, `tests/*.spec.js` — não alterar código da aplicação nem configuração de testes.

## Git workflow

- Branch: `cabine/012-ci-playwright`
- Mensagem de commit curta em português, seguindo o histórico do repositório (ex.: `Adiciona CI no GitHub Actions para testes Playwright`).
- Não faça `git push` nem abra PR sem instrução explícita.

## Steps

### Step 1: Criar `.github/workflows/ci.yml`

Crie o arquivo `.github/workflows/ci.yml` com um único job `test` em `ubuntu-latest` que:
- Dispara em `push` (branches `main`, `integracao/cabine`) e `pull_request`.
- Usa `permissions: contents: read`.
- Faz checkout com `actions/checkout@v4`.
- Configura Node.js 20 com `actions/setup-node@v4` e `cache: npm`.
- Executa `npm ci`.
- Instala o Chromium do Playwright com `npx playwright install --with-deps chromium`.
- Executa `npm test`.
- Faz upload de `test-results/` em caso de falha (`if: failure()`) com `actions/upload-artifact@v4`.

**Verify**: `test -f .github/workflows/ci.yml && grep -q "npm test" .github/workflows/ci.yml` → exit 0

### Step 2: Confirmar que a suíte local continua passando sem regressões

Rode a suíte local para confirmar que nada no workspace foi quebrado.

**Verify**: `npm test` → `23 passed`, exit 0

## Test plan

- Não há novos testes Playwright a adicionar neste plano; a verificação é a sintaxe válida do workflow e a execução íntegra de `npm test`.

## Done criteria

- [ ] `.github/workflows/ci.yml` existe e dispara em `push` e `pull_request`
- [ ] O workflow instala dependências com `npm ci`, instala Chromium com `npx playwright install --with-deps chromium` e executa `npm test`
- [ ] `npm test` local sai com código 0 (`23 passed`)
- [ ] `git status --short` mostra apenas `.github/workflows/ci.yml` (e `plans/README.md`, se aplicável)

## STOP conditions

Stop and report back (do not improvise) if:
- Já existir um arquivo em `.github/workflows/` no commit atual.
- `npm test` falhar localmente antes ou depois da criação do workflow.

## Maintenance notes

- Se a versão mínima do Node no `README.md` mudar ou se forem adicionados outros navegadores em `playwright.config.js`, atualizar `node-version` e o comando `playwright install` em `.github/workflows/ci.yml`.
