# Plano 004 — Ajustar título e assinatura às margens do PNG

| Prioridade | Esforço | Risco | Dependências | Categoria | Estado |
|---|---|---|---|---|---|
| P1 | S | LOW | 001 | bug | TODO |

Base de 2026-12-21, commit `a9fad24`, com alterações locais. Execute na ordem indicada e confira cada resultado antes de avançar.

## Verificação inicial

```sh
git diff --stat a9fad24..HEAD -- index.html tests/texto.spec.js plans/README.md
git status --short
git hash-object index.html
```

O arquivo auditado tinha hash `58ed9bef079b1237612b027a197e022822c60020`. O commit sozinho não contém a revisão visual. Compare os trechos abaixo mesmo se o diff estiver vazio. Aceite deslocamento de linhas e mudanças compatíveis das dependências. Preserve todo trabalho anterior.

## Motivação

A assinatura “Família Oliveira e amigos reunidos em 2026” mediu cerca de 934 px na tirinha de 880 px. O peso e o espaçamento entram depois da medição. O corte chega ao arquivo exportado.

## Estado atual

`index.html` reúne interface, câmera e desenho no canvas. O contrato do README é “as fotos nunca saem do aparelho”. Mantenha o HTML único, sem persistência nem dependências de produção. Use dois espaços, aspas duplas, ponto e vírgula, mensagens em português e funções camelCase dentro do escopo existente. Exemplo de contagem em `index.html:482–484`.

```js
        function filledCount() {
          return state.photos.filter(Boolean).length;
        }
```

`index.html:707–713`

```js
        function fitFont(ctx, text, maxW, startPx, family) {
          var px = startPx;
          ctx.font = px + "px " + family;
          while (ctx.measureText(text).width > maxW && px > 30) {
            px -= 4;
            ctx.font = px + "px " + family;
          }
```

`index.html:789–798`

```js
          fitFont(ctx, title, W - 240, isStrip ? 118 : 128, "'Great Vibes', cursive");
          ctx.fillText(title, cx, footerTop + 152);
          if (subtitle) {
            ctx.fillStyle = tpl.soft;
            var sub = subtitle.toUpperCase();
            fitFont(ctx, sub, W - 220, 40, "'Nunito Sans', sans-serif");
            ctx.font = "800 " + ctx.font;
            try { ctx.letterSpacing = "6px"; } catch (e) { /* older browser */ }
            ctx.fillText(sub, cx, footerTop + 240);
            try { ctx.letterSpacing = "0px"; } catch (e) { /* ignore */ }
```

## Escopo e fluxo Git

Limite a escrita a `index.html`, `tests/texto.spec.js` (criar) e à própria linha em `plans/README.md`. Não altere layout geral, modelos, dimensões dos PNGs ou configuração da suíte.

Se autorizado, use a branch `advisor/004-texto` e um resumo curto em português, como “Ajustar título e assinatura às margens do PNG”. Não publique, abra PR ou faça commit sem instrução.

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

1. **Reproduza.** Crie `tests/texto.spec.js` seguindo os testes Playwright de `tests/cabine.spec.js`, com imagens sintéticas e Chromium. Antes da navegação, instrumente `fillText` no teste preservando o original. Filtre pelo canvas `stripCanvas` e pela assinatura em maiúsculas. Após `document.fonts.ready`, registre `measureText` no momento do desenho. Exija largura de até 660 px na tirinha para o exemplo. Hoje excede o limite. Execute `npm test -- tests/texto.spec.js`. Espere a falha específica acima, sem erros de infraestrutura.
2. **Corrija o caminho principal.** Em `fitFont` aceite peso e espaçamento finais. Isole o contexto com save e restore ao desenhar cada texto. Meça após configurar todos os atributos, inclusive o peso 800 da assinatura e seu espaçamento quando suportado. Preserve as famílias, os tamanhos iniciais e as coordenadas. Execute `npm test -- tests/texto.spec.js` e registre a largura com a nova medição. Se ainda ultrapassar 660 px, confirme que a causa é o piso de tamanho da fonte e prossiga ao ajuste abaixo.
3. **Cubra os limites.** Para textos extremos, reduza primeiro o espaçamento da assinatura e depois o tamanho em passos de 1 px até caber. Respeite W − 220 para assinatura e W − 240 para título. Se chegar a 12 px e ainda exceder, use o limite de largura de `fillText` e valide a largura efetiva no teste. Nunca corte caracteres. Adicione os seguintes casos ao mesmo arquivo. Cubra 34 letras W no título e 44 na assinatura, acentos, assinatura vazia e textos curtos nos dois formatos. Verifique largura efetiva e centralização, inclusive com fontes remotas bloqueadas. Compare os pixels do PNG baixado com a prévia na mesma execução. Execute `npm test -- tests/texto.spec.js --repeat-each=3`. Todas as repetições devem passar.
4. **Verifique a integração.** Rode `npm test` e `git diff --check`. Ambos devem sair com código 0. Atualize a linha 004 do índice para DONE somente após conferir os critérios, salvo se o revisor controlar o índice.

## Critérios de aceite

- [ ] `test -s tests/texto.spec.js` retorna 0 e os testes focados passam três vezes sem exclusões.
- [ ] `npm test` e `git diff --check` retornam 0.
- [ ] `git status --short` comparado ao início mostra apenas mudanças autorizadas neste trabalho.
- [ ] A linha 004 de `plans/README.md` registra o resultado e eventuais limites da validação física.

## Quando interromper

Pare e relate se o ajuste exigir reduzir limites de entrada, trocar fontes ou alterar dimensões de exportação, os trechos divergirem de forma incompatível, faltar algum pré-requisito, for preciso editar outro arquivo ou a mesma verificação falhar duas vezes após tentativa razoável de correção. Se o teste inicial já passar, confira se o problema ainda existe antes de propor alterações.

## Manutenção

Novas fontes e mudanças no rodapé exigem repetir a medição. Evite valores absolutos de largura esperada dependentes do sistema.
