# Plano 005 — Fotografar somente as posições vazias

| Prioridade | Esforço | Risco | Dependências | Categoria | Estado |
|---|---|---|---|---|---|
| P1 | S | MED | 001, 002, 003 | bug | TODO |

Base de 2026-12-21, commit `a9fad24`, com alterações locais. Execute na ordem indicada e confira cada resultado antes de avançar.

## Verificação inicial

```sh
git diff --stat a9fad24..HEAD -- index.html tests/captura-parcial.spec.js README.md plans/README.md
git status --short
git hash-object index.html
```

O arquivo auditado tinha hash `58ed9bef079b1237612b027a197e022822c60020`. O commit sozinho não contém a revisão visual. Compare os trechos abaixo mesmo se o diff estiver vazio. Aceite deslocamento de linhas e mudanças compatíveis das dependências. Preserve todo trabalho anterior.

## Motivação

Depois de importar duas fotos, a ação principal passa os quatro índices e substitui também as duas imagens escolhidas. A mensagem de importação sugere completar a montagem pela câmera.

## Estado atual

`index.html` reúne interface, câmera e desenho no canvas. O contrato do README é “as fotos nunca saem do aparelho”. Mantenha o HTML único, sem persistência nem dependências de produção. Use dois espaços, aspas duplas, ponto e vírgula, mensagens em português e funções camelCase dentro do escopo existente. Exemplo de contagem em `index.html:482–484`.

```js
        function filledCount() {
          return state.photos.filter(Boolean).length;
        }
```

`index.html:503–508`

```js
            b.addEventListener("click", function () {
              if (state.capturing) return;
              if (state.photos[idx] && state.stream) {
                captureSequence([idx]);
              } else if (!state.photos[idx]) {
                setStatus("Ligue a câmera ou escolha fotos para preencher o espaço " + (idx + 1) + ".");
```

`index.html:1035–1041`

```js
        mainBtn.addEventListener("click", function () {
          if (state.capturing) return;
          if (!state.stream) {
            startCamera();
          } else {
            captureSequence([0, 1, 2, 3]);
          }
```

## Escopo e fluxo Git

Limite a escrita a `index.html`, `tests/captura-parcial.spec.js` (criar), `README.md` para documentar o uso e à própria linha em `plans/README.md`. Não altere layout geral, modelos, dimensões dos PNGs ou configuração da suíte.

Se autorizado, use a branch `advisor/005-captura-parcial` e um resumo curto em português, como “Fotografar somente as posições vazias”. Não publique, abra PR ou faça commit sem instrução.

## Ambiente e comandos

A base auditada só tem testes manuais. Os comandos npm abaixo são o contrato futuro do plano 001. Antes de começar, confirme que as dependências acima foram entregues.

| Comando | Resultado esperado |
|---|---|
| `npm ci` | Código 0 usando o lockfile da suíte |
| `npx playwright install chromium` | Chromium disponível |
| `npm test` | Suíte verde antes da mudança, com servidor local automático |
| `python3 -m http.server 8000 --bind 127.0.0.1` | Para inspeção manual separada, abrir http://127.0.0.1:8000 e obter HTTP 200 |

Não há build, lint ou verificação estática configurados na versão auditada.

## Execução e testes

1. **Reproduza.** Crie `tests/captura-parcial.spec.js` seguindo os testes Playwright de `tests/cabine.spec.js`, com imagens sintéticas e Chromium. Importe duas cores distintas, guarde os pixels das duas primeiras miniaturas, ligue a câmera simulada e conclua a captura. Exija duas novas poses e os pixels originais nas posições 1 e 2. Hoje são quatro poses. Execute `npm test -- tests/captura-parcial.spec.js`. Espere a falha específica acima, sem erros de infraestrutura.
2. **Corrija o caminho principal.** Dentro da função que contém state, calcule os índices nulos em ordem no momento do clique. Passe somente esses índices a `captureSequence`. Se não houver vagas, use os quatro índices apenas na ação rotulada Refazer as 4 fotos. Preserve `captureSequence([idx])` para a miniatura individual. Execute `npm test -- tests/captura-parcial.spec.js` e espere o cenário inicial passar.
3. **Cubra os limites.** Em `updateMainBtn` derive o rótulo das vagas com singular e plural. Atualize o texto após importação, cancelamento e limpeza. Mantenha as dicas vinculadas ao índice real da foto e as proteções contra importações pendentes. Explique a retomada no README. Adicione os seguintes casos ao mesmo arquivo. Teste zero, uma, duas, três e quatro vagas. Cancele após a primeira foto e retome apenas as restantes. Com quatro ocupadas, valide refazer todas e refazer uma. Compare as posições preservadas e a quantidade de gravações, sem depender do conteúdo variável da câmera. Execute `npm test -- tests/captura-parcial.spec.js --repeat-each=3`. Todas as repetições devem passar.
4. **Verifique a integração.** Rode `npm test` e `git diff --check`. Ambos devem sair com código 0. Atualize a linha 005 do índice para DONE somente após conferir os critérios, salvo se o revisor controlar o índice.

## Critérios de aceite

- [ ] `test -s tests/captura-parcial.spec.js` retorna 0 e os testes focados passam três vezes sem exclusões.
- [ ] `npm test` e `git diff --check` retornam 0.
- [ ] `git status --short` comparado ao início mostra apenas mudanças autorizadas neste trabalho.
- [ ] A linha 005 de `plans/README.md` registra o resultado e eventuais limites da validação física.

## Quando interromper

Pare e relate se não for possível distinguir completar de refazer todas antes de iniciar a contagem, os trechos divergirem de forma incompatível, faltar algum pré-requisito, for preciso editar outro arquivo ou a mesma verificação falhar duas vezes após tentativa razoável de correção. Se o teste inicial já passar, confira se o problema ainda existe antes de propor alterações.

## Manutenção

A escolha de vagas deve refletir o vetor atual, inclusive após erro de importação ou cancelamento.
