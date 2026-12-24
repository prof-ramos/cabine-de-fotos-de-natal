# Plano 002 — Preservar as fotos quando a importação falhar

| Prioridade | Esforço | Risco | Dependências | Categoria | Estado |
|---|---|---|---|---|---|
| P1 | S | MED | 001 | bug | TODO |

Base de 2026-12-21, commit `a9fad24`, com alterações locais. Execute na ordem indicada e confira cada resultado antes de avançar.

## Verificação inicial

```sh
git diff --stat a9fad24..HEAD -- index.html tests/galeria.spec.js README.md plans/README.md
git status --short
git hash-object index.html
```

O arquivo auditado tinha hash `58ed9bef079b1237612b027a197e022822c60020`. O commit sozinho não contém a revisão visual. Compare os trechos abaixo mesmo se o diff estiver vazio. Aceite deslocamento de linhas e mudanças compatíveis das dependências. Preserve todo trabalho anterior.

## Motivação

Com quatro fotos válidas, selecionar um PNG ilegível deixou zero fotos no Chromium. A aba é a única cópia da montagem. A seleção deve ser reversível até validar o lote.

## Estado atual

`index.html` reúne interface, câmera e desenho no canvas. O contrato do README é “as fotos nunca saem do aparelho”. Mantenha o HTML único, sem persistência nem dependências de produção. Use dois espaços, aspas duplas, ponto e vírgula, mensagens em português e funções camelCase dentro do escopo existente. Exemplo de contagem em `index.html:482–484`.

```js
        function filledCount() {
          return state.photos.filter(Boolean).length;
        }
```

`index.html:1099–1102`

```js
          if (filledCount() === 4) state.photos = [null, null, null, null];
          var emptySlots = [];
          state.photos.forEach(function (p, i) { if (!p) emptySlots.push(i); });
          var toLoad = files.slice(0, emptySlots.length);
```

`index.html:1109–1114`

```js
            img.onload = function () {
              state.photos[emptySlots[k]] = imageToPhotoCanvas(img);
              URL.revokeObjectURL(url);
              loaded++;
              refreshAll(); updateMainBtn();
              if (loaded + failed === toLoad.length) finishUpload(loaded, failed);
```

## Escopo e fluxo Git

Limite a escrita a `index.html`, `tests/galeria.spec.js` (criar), `README.md` para documentar o uso e à própria linha em `plans/README.md`. Não altere layout geral, modelos, dimensões dos PNGs ou configuração da suíte.

Se autorizado, use a branch `advisor/002-galeria` e um resumo curto em português, como “Preservar as fotos quando a importação falhar”. Não publique, abra PR ou faça commit sem instrução.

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

1. **Reproduza.** Crie `tests/galeria.spec.js` seguindo os testes Playwright de `tests/cabine.spec.js`, com imagens sintéticas e Chromium. Carregue quatro PNGs de cores distintas, registre os pixels centrais das miniaturas e selecione um arquivo com nome .png e bytes inválidos. Após o erro, exija quatro miniaturas idênticas e download habilitado. Hoje a contagem cai para zero. Execute `npm test -- tests/galeria.spec.js`. Espere a falha específica acima, sem erros de infraestrutura.
2. **Corrija o caminho principal.** Em `fileInput.change`, copie `state.photos` e determine os destinos vazios em ordem. Proposta para uma montagem completa — só aceitar quatro substitutas válidas juntas, explicando a regra antes da troca. Rejeite excesso e lote parcial sobre montagem completa sem descartar nada. Decodifique em memória por índice, trate falhas de conversão e revogue cada URL tanto no sucesso quanto no erro. Publique o vetor uma vez somente se todo o lote for válido. Execute `npm test -- tests/galeria.spec.js` e espere o cenário inicial passar.
3. **Cubra os limites.** Defina o estado de importação separado de state.capturing. Proteja a importação com um identificador de operação invalidado por Limpar fotos e por nova seleção. Ignore resultados antigos, inclusive mensagens. Impeça captura e retomada por miniatura enquanto o lote estiver pendente e impeça importação durante a contagem. Atualize `refreshAll` e `updateMainBtn` no término válido. Documente a política no README. Adicione os seguintes casos ao mesmo arquivo. Lote misto preserva o vetor, quatro válidas substituem em ordem mesmo decodificadas ao contrário, duas preenchem duas vagas, cancelamento e limpeza durante leitura não ressuscitam fotos. Conte criação e revogação de URLs apenas durante a importação. Execute `npm test -- tests/galeria.spec.js --repeat-each=3`. Todas as repetições devem passar.
4. **Verifique a integração.** Rode `npm test` e `git diff --check`. Ambos devem sair com código 0. Atualize a linha 002 do índice para DONE somente após conferir os critérios, salvo se o revisor controlar o índice.

## Critérios de aceite

- [ ] `test -s tests/galeria.spec.js` retorna 0 e os testes focados passam três vezes sem exclusões.
- [ ] `npm test` e `git diff --check` retornam 0.
- [ ] `git status --short` comparado ao início mostra apenas mudanças autorizadas neste trabalho.
- [ ] A linha 002 de `plans/README.md` registra o resultado e eventuais limites da validação física.

## Quando interromper

Pare e relate se a substituição em lote conflitar com uma ação já existente de troca individual, os trechos divergirem de forma incompatível, faltar algum pré-requisito, for preciso editar outro arquivo ou a mesma verificação falhar duas vezes após tentativa razoável de correção. Se o teste inicial já passar, confira se o problema ainda existe antes de propor alterações.

## Manutenção

Preserve a ordem de seleção ao otimizar a decodificação. A troca individual deverá ter destino explícito.
