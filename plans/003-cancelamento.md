# Plano 003 — Isolar sequências de captura após cancelamento

| Prioridade | Esforço | Risco | Dependências | Categoria | Estado |
|---|---|---|---|---|---|
| P1 | S | MED | 001 | bug | TODO |

Base de 2026-12-21, commit `a9fad24`, com alterações locais. Execute na ordem indicada e confira cada resultado antes de avançar.

## Verificação inicial

```sh
git diff --stat a9fad24..HEAD -- index.html tests/cancelamento.spec.js plans/README.md
git status --short
git hash-object index.html
```

O arquivo auditado tinha hash `58ed9bef079b1237612b027a197e022822c60020`. O commit sozinho não contém a revisão visual. Compare os trechos abaixo mesmo se o diff estiver vazio. Aceite deslocamento de linhas e mudanças compatíveis das dependências. Preserve todo trabalho anterior.

## Motivação

No Chromium, cancelar e reiniciar em 300 ms fez a sequência antiga reativar o botão principal durante a nova contagem. Uma nova foto foi registrada mesmo com o controle de cancelamento oculto.

## Estado atual

`index.html` reúne interface, câmera e desenho no canvas. O contrato do README é “as fotos nunca saem do aparelho”. Mantenha o HTML único, sem persistência nem dependências de produção. Use dois espaços, aspas duplas, ponto e vírgula, mensagens em português e funções camelCase dentro do escopo existente. Exemplo de contagem em `index.html:482–484`.

```js
        function filledCount() {
          return state.photos.filter(Boolean).length;
        }
```

`index.html:974–978`

```js
        function captureSequence(indices) {
          if (!state.stream || state.capturing) return;
          var token = ++state.cancelToken;
          state.capturing = true;
          updateMainBtn(); refreshThumbs();
```

`index.html:1020–1024`

```js
          chain.then(function () {
            state.capturing = false;
            countdownEl.classList.remove("show");
            if (token === state.cancelToken) {
              if (filledCount() === 4) {
```

`index.html:1068–1074`

```js
        cancelBtn.addEventListener("click", function () {
          state.cancelToken++;
          state.capturing = false;
          countdownEl.classList.remove("show");
          poseText.textContent = "Contagem interrompida";
          setStatus("Contagem interrompida — as fotos já tiradas foram mantidas.");
          refreshAll(); updateMainBtn();
```

## Escopo e fluxo Git

Limite a escrita a `index.html`, `tests/cancelamento.spec.js` (criar) e à própria linha em `plans/README.md`. Não altere layout geral, modelos, dimensões dos PNGs ou configuração da suíte.

Se autorizado, use a branch `advisor/003-cancelamento` e um resumo curto em português, como “Isolar sequências de captura após cancelamento”. Não publique, abra PR ou faça commit sem instrução.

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

1. **Reproduza.** Crie `tests/cancelamento.spec.js` seguindo os testes Playwright de `tests/cabine.spec.js`, com imagens sintéticas e Chromium. Com vídeo simulado pronto e relógio controlado, inicie uma sequência, avance 300 ms, cancele e reinicie. Avance mais 600 ms e processe as promessas. Exija `mainBtn` desabilitado, `cancelBtn` visível e `countdown.show` presente. Hoje a primeira sequência libera os controles. Execute `npm test -- tests/cancelamento.spec.js`. Espere a falha específica acima, sem erros de infraestrutura.
2. **Corrija o caminho principal.** Em `captureSequence`, faça o finalizador retornar imediatamente quando token diferir de `state.cancelToken`, antes de alterar qualquer estado ou elemento. Preserve as guardas em cada espera. Só a operação atual chama `refreshAll` e `updateMainBtn` ao terminar. Execute `npm test -- tests/cancelamento.spec.js` e espere o cenário inicial passar.
3. **Cubra os limites.** Centralize a remoção imediata da contagem e do flash nas ações de cancelar e desligar. Em rejeição da cadeia, libere a interface apenas para o token ativo, preserve os quadros existentes e informe a falha via `setStatus`. Mantenha o ritmo de 780 ms por número. Adicione os seguintes casos ao mesmo arquivo. Cancele também entre poses, desligue durante a contagem e force uma exceção em `captureFrame` via instrumentação do canvas no teste. Após avançar 20 s, nenhuma operação interrompida grava mais fotos. Reinício normal termina com quatro. Execute `npm test -- tests/cancelamento.spec.js --repeat-each=3`. Todas as repetições devem passar.
4. **Verifique a integração.** Rode `npm test` e `git diff --check`. Ambos devem sair com código 0. Atualize a linha 003 do índice para DONE somente após conferir os critérios, salvo se o revisor controlar o índice.

## Critérios de aceite

- [ ] `test -s tests/cancelamento.spec.js` retorna 0 e os testes focados passam três vezes sem exclusões.
- [ ] `npm test` e `git diff --check` retornam 0.
- [ ] `git status --short` comparado ao início mostra apenas mudanças autorizadas neste trabalho.
- [ ] A linha 003 de `plans/README.md` registra o resultado e eventuais limites da validação física.

## Quando interromper

Pare e relate se os temporizadores da simulação impedirem distinguir as duas sequências, os trechos divergirem de forma incompatível, faltar algum pré-requisito, for preciso editar outro arquivo ou a mesma verificação falhar duas vezes após tentativa razoável de correção. Se o teste inicial já passar, confira se o problema ainda existe antes de propor alterações.

## Manutenção

Revise as guardas após toda nova espera assíncrona. Não bloqueie o reinício com atrasos artificiais.
