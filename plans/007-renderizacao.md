# Plano 007 — Medir e agrupar os redesenhos durante a digitação

| Prioridade | Esforço | Risco | Dependências | Categoria | Estado |
|---|---|---|---|---|---|
| P2 | S | LOW | 001, 004 | perf | TODO |

Planejado em 2026-12-21 sobre `a9fad24`, com alterações locais em `index.html` (objeto Git `58ed9bef079b1237612b027a197e022822c60020`).

## Antes de começar

Conclua [001 — suíte de navegador](001-testes.md) e [004 — ajuste de texto](004-texto.md) antes de medir. O primeiro entrega Playwright com Chromium e câmera simulada. O segundo estabiliza a medição de título e assinatura.

Na raiz, execute `git diff --stat a9fad24..HEAD -- index.html tests/renderizacao.spec.js plans/README.md`, `git status --short -uall` e `git hash-object index.html`. Registre os resultados. O commit não inclui a revisão visual local. Espere mudanças dos pré-requisitos e compare os trechos funcionais abaixo, sem desfazer trabalho anterior. Siga as etapas em ordem.

## Impacto e estado atual

Dois eventos de texto dentro do mesmo quadro podem redesenhar duas vezes as quatro fotos, os filtros e os enfeites. O custo perceptível no celular ainda não foi medido. O objetivo é reduzir trabalho repetido e garantir que o último caractere esteja no PNG mesmo com um clique imediato.

- `index.html:875–876` registra diretamente os dois ouvintes.

  ```js
  titleInput.addEventListener("input", renderStrip);
  subtitleInput.addEventListener("input", renderStrip);
  ```

- `index.html:717–770` redefine `stripCanvas.width = W;` a cada desenho, desenha quatro posições e lê os valores atuais dos campos. Em `index.html:808–810`, `refreshAll()` também atualiza miniaturas. Digitar só precisa atualizar a composição.
- `index.html:1163–1170` chama `renderStrip();` antes de `downloadCanvas(stripCanvas, ...)` e da composição da folha. Já existe garantia de desenho síncrono nesses dois caminhos.
- `index.html:1204–1210` reage à chegada das fontes. A tirinha deve continuar local, conforme `README.md:18` (“Nenhuma foto é enviada para servidor algum”).

## Escopo e Git

Edite apenas o script de `index.html`, crie `tests/renderizacao.spec.js` e atualize a linha 007 de `plans/README.md`. Preserve o cálculo tipográfico, canvas final, resolução, câmera, galeria, tema e dependências. Não crie cache de fotografias, armazenamento persistente ou telemetria. Use a função anônima existente, dois espaços, aspas duplas, ponto e vírgula e camelCase, como em `var titleInput = document.getElementById("titleInput");` (`index.html:475`).

Se solicitado, use a branch `advisor/007-renderizacao` e assunto curto em português, como “Agrupa redesenhos da tirinha durante a digitação”. Sem commit, push ou PR por conta própria.

## Passos e verificação

1. **Validar a base.** Rode `npm ci && npx playwright install chromium && npm test`. Espere código 0, testes de câmera e exportação aprovados. O servidor de testes inicia automaticamente. Para inspeção manual separada use `python3 -m http.server 8000 --bind 127.0.0.1` e abra `http://127.0.0.1:8000`. Encerre-o antes da suíte. Não há build, lint ou checagem de tipos.
2. **Medir antes da alteração.** Modele o novo arquivo em `tests/cabine.spec.js`. Carregue quatro PNGs sintéticos, espere as fontes e dois quadros estáveis. Instrumente no teste o setter nativo de `HTMLCanvasElement.prototype.width`, preservando o descritor e contando somente atribuições em `#stripCanvas`. Registre tempos com `performance.now()`, quantidades e valores finais. No teste “medição”, execute cinco séries de 20 eventos síncronos alternados entre os dois campos, em uma chamada de `page.evaluate` por série. Aguarde dois quadros entre séries. Compare com digitação espaçada, um evento por quadro. Rode `npm test -- tests/renderizacao.spec.js -g medição --workers=1` (código 0, 20 desenhos por série agrupada antes da mudança e 20 na série espaçada). Registre medianas no relatório da execução. Não apresente emulação como medição de aparelho físico.
3. **Escrever a regressão.** Adicione os três casos da tabela abaixo. Rode `npm test -- tests/renderizacao.spec.js -g rajada`. Antes da correção, a asserção de exatamente um desenho deve falhar mostrando 20. Se já passar, investigue se a otimização já existe antes de editar.
4. **Agrupar somente a digitação.** Crie um identificador compartilhado de quadro pendente, inicialmente `null`. Os dois ouvintes passam a chamar `scheduleRender()`. Se houver quadro marcado, retorne. Caso contrário agende um único `requestAnimationFrame`, zere o identificador no início da função agendada e chame `renderStrip()` com os valores atuais. Na entrada de qualquer desenho síncrono, inclusive ao baixar PNG ou folha, cancele e limpe eventual quadro pendente. Mantenha os demais caminhos imediatos. Rode `npm test -- tests/renderizacao.spec.js --workers=1` (quatro aprovações, um desenho por rajada, 20 na série espaçada).
5. **Comparar e validar.** Repita a medição com as mesmas imagens, navegador, formato e filtro. Informe contagens e medianas antes e depois, distinguindo tempo dos eventos e tempo até a prévia. Repita em aparelho físico se disponível e declare se faltar. Rode `npm test` (código 0, sem novas falhas).

## Plano de testes

| Caso adicional | Resultado exigido |
|---|---|
| rajada | Para 20 eventos na mesma tarefa, verifique após dois quadros um único desenho e os valores finais de título e assinatura. Compare o canvas com uma renderização estável dos mesmos valores. |
| download imediato | Dispare o último evento e o clique na mesma tarefa do navegador. Aguarde o download previamente registrado. Compare os pixels do PNG com os da composição estável destes valores, inclusive a assinatura. Repita para a folha com duas cópias e confira que nenhum quadro excedente redesenha a prévia. |
| atualização intercalada | Com texto pendente, alterne para grade. Exija um desenho síncrono, última assinatura, dimensões 1440 × 1431 com luzinhas e nenhuma repetição no quadro seguinte. Digite de novo e confira um novo desenho. |

## Critérios de aceite

- [ ] `npm test -- tests/renderizacao.spec.js --repeat-each=2 --workers=1` registra oito aprovações e confirma as contagens. `npm test` termina com código 0.
- [ ] `git diff --check` passa e `git status --short -uall` não acrescenta arquivos fora do escopo.
- [ ] Registre 007 como `DONE` no índice e confira `grep -E '007.*DONE' plans/README.md`, salvo se o revisor mantiver o índice.

## Quando parar e manutenção

Pare e informe se faltar uma dependência, se o desenho já for agendado, se a medição não detectar duplicidade, se uma exportação perder texto, se precisar mudar outro arquivo ou se uma etapa falhar duas vezes após tentativa razoável. Não afrouxe a comparação dos PNGs para concluir.

Se o canvas deixar de redefinir a largura por renderização, substitua o contador por uma observação equivalente. Mantenha a instrumentação exclusivamente nos testes. Reavalie a atualização imediata da prévia sempre que surgir outro consumidor da imagem final.
