# Plano 006 — Manter a orientação e o fluxo ativos em trocas de câmera

| Prioridade | Esforço | Risco | Dependências | Categoria | Estado |
|---|---|---|---|---|---|
| P2 | M | MED | 001, 003, 005 | bug | TODO |

Base de 2026-12-21, commit `a9fad24`, com alterações locais. Execute na ordem indicada e confira cada resultado antes de avançar.

## Verificação inicial

```sh
git diff --stat a9fad24..HEAD -- index.html tests/camera.spec.js plans/README.md
git status --short
git hash-object index.html
```

O arquivo auditado tinha hash `58ed9bef079b1237612b027a197e022822c60020`. O commit sozinho não contém a revisão visual. Compare os trechos abaixo mesmo se o diff estiver vazio. Aceite deslocamento de linhas e mudanças compatíveis das dependências. Preserve todo trabalho anterior.

## Motivação

A troca muda state.facing antes da permissão. Se o pedido falhar, o vídeo anterior pode permanecer espelhado enquanto a captura já adotou a outra orientação. É uma hipótese baseada no código, sem confirmação em telefone.

## Estado atual

`index.html` reúne interface, câmera e desenho no canvas. O contrato do README é “as fotos nunca saem do aparelho”. Mantenha o HTML único, sem persistência nem dependências de produção. Use dois espaços, aspas duplas, ponto e vírgula, mensagens em português e funções camelCase dentro do escopo existente. Exemplo de contagem em `index.html:482–484`.

```js
        function filledCount() {
          return state.photos.filter(Boolean).length;
        }
```

`index.html:928–936`

```js
          return navigator.mediaDevices.getUserMedia({
            video: { facingMode: state.facing, width: { ideal: 1280 }, height: { ideal: 960 } },
            audio: false
          }).then(function (stream) {
            stopStream();
            state.stream = stream;
            video.srcObject = stream;
            video.classList.toggle("mirror", state.facing === "user");
            stage.classList.add("live");
```

`index.html:964–966`

```js
          if (state.facing === "user") {
            ctx.translate(1000, 0);
            ctx.scale(-1, 1);
```

`index.html:1044–1048`

```js
        flipBtn.addEventListener("click", function () {
          if (state.capturing) return;
          state.facing = state.facing === "user" ? "environment" : "user";
          startCamera();
        });
```

## Escopo e fluxo Git

Limite a escrita a `index.html`, `tests/camera.spec.js` (criar) e à própria linha em `plans/README.md`. Não altere layout geral, modelos, dimensões dos PNGs ou configuração da suíte.

Se autorizado, use a branch `advisor/006-camera` e um resumo curto em português, como “Manter a orientação e o fluxo ativos em trocas de câmera”. Não publique, abra PR ou faça commit sem instrução.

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

1. **Reproduza.** Crie `tests/camera.spec.js` seguindo os testes Playwright de `tests/cabine.spec.js`, com imagens sintéticas e Chromium. Simule `getUserMedia` com um fluxo de canvas dividido em duas cores e uma segunda solicitação rejeitada. Guarde o fluxo e a classe mirror. Após a rejeição, capture uma pose e compare a ordem das cores na miniatura com o visor. Hoje a orientação do desenho pode divergir. Execute `npm test -- tests/camera.spec.js`. Espere a falha específica acima, sem erros de infraestrutura.
2. **Corrija o caminho principal.** Passe a orientação desejada como argumento a `startCamera`. Mude a orientação efetiva apenas no sucesso e mantenha o espelhamento atual na recusa. Mantenha o fluxo confirmado enquanto aguarda. Use um contador de pedidos e invalide-o ao desligar. Libere as trilhas de respostas obsoletas sem alterar mensagens ou controles atuais. Bloqueie capturas, inclusive por miniatura, durante a troca. Execute `npm test -- tests/camera.spec.js` e espere o cenário inicial passar.
3. **Cubra os limites.** Confirme trilha de vídeo ativa antes de substituir a anterior. Use a orientação informada pela trilha quando disponível e a solicitada como alternativa documentada. Atualize `state.stream`, `state.facing`, `video.srcObject` e mirror juntos. Em falha preserve o fluxo anterior ainda ativo ou volte ao estado desligado. Libere os controles somente no pedido atual. Adicione os seguintes casos ao mesmo arquivo. Simule sucesso, recusa inicial, recusa na troca, clique duplo, resolução após desligar e câmera que entrega orientação diferente da pedida. Conte trilhas encerradas. Em telefone HTTPS teste frontal, traseira e desligamento, registrando o que ficar pendente separadamente. Execute `npm test -- tests/camera.spec.js --repeat-each=3`. Todas as repetições devem passar.
4. **Verifique a integração.** Rode `npm test` e `git diff --check`. Ambos devem sair com código 0. Atualize a linha 006 do índice para DONE somente após conferir os critérios, salvo se o revisor controlar o índice.

## Critérios de aceite

- [ ] `test -s tests/camera.spec.js` retorna 0 e os testes focados passam três vezes sem exclusões.
- [ ] `npm test` e `git diff --check` retornam 0.
- [ ] `git status --short` comparado ao início mostra apenas mudanças autorizadas neste trabalho.
- [ ] A linha 006 de `plans/README.md` registra o resultado e eventuais limites da validação física.

## Quando interromper

Pare e relate se o aparelho exigir encerrar a câmera anterior antes de abrir outra e a recuperação ainda não estiver definida, os trechos divergirem de forma incompatível, faltar algum pré-requisito, for preciso editar outro arquivo ou a mesma verificação falhar duas vezes após tentativa razoável de correção. Se o teste inicial já passar, confira se o problema ainda existe antes de propor alterações.

## Manutenção

Evite confundir a orientação solicitada com a confirmada. Verifique em aparelho real antes de afirmar compatibilidade móvel.
