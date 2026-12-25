# Planos de melhoria da Cabine de Fotos de Natal

Auditoria com a skill `improve` em 21/12/2026. O commit `a9fad24` ainda não inclui o redesenho. A referência é o arquivo local `index.html` com hash Git `58ed9bef079b1237612b027a197e022822c60020`. Antes de executar, compare `git hash-object index.html`, os trechos citados e `git status --short`. Preserve as mudanças locais.

**Execução local em 21/12/2026.** Os sete planos técnicos foram integrados na branch `integracao/cabine`. A [especificação no GitHub](https://github.com/prof-ramos/cabine-de-fotos-de-natal/issues/1) reúne os tickets #2 a #8. A execução em Chromium usa dados sintéticos. Validação em aparelhos físicos permanece pendente. O escopo de impressão termina no PNG, conforme instrução do responsável pelo projeto.

Para repetir os testes, rode `npm ci`, `npx playwright install chromium` e `npm test`. O produto continua em um único HTML. Os planos registram o estado anterior à implementação.

**Atualização em 24/12/2026.** A página foi refeita no PR #15, e os planos 001 a 007 foram reaplicados sobre ela, com os testes adaptados. Trechos e números de linha citados nos planos se referem à página anterior. O estudo 009 foi implementado de forma mais simples: com a câmera desligada, tocar em uma foto abre a galeria e troca só aquela posição.

## Ordem e acompanhamento

| Plano | Entrega | Prioridade | Esforço | Depende de | Estado |
|---|---|---|---|---|---|
| 001 | [Testes de captura e exportação](001-testes.md) | P1 | M | — | DONE |
| 002 | [Importação sem perda de fotos](002-galeria.md) | P1 | S | 001 | DONE |
| 003 | [Cancelamento e reinício da contagem](003-cancelamento.md) | P1 | S | 001 | DONE |
| 004 | [Texto dentro das margens do PNG](004-texto.md) | P1 | S | 001 | DONE |
| 005 | [Captura só nas vagas restantes](005-captura-parcial.md) | P1 | S | 001, 002, 003 | DONE |
| 006 | [Troca de câmera e orientação](006-camera.md) | P2 | M | 001, 003, 005 | DONE |
| 007 | [Medição e redução dos redesenhos](007-renderizacao.md) | P2 | S | 001, 004 | DONE |
| 008 | [Estudo de compartilhamento nativo](008-compartilhar.md) | P3 | S | — | DONE |
| 009 | [Estudo de troca individual pela galeria](009-troca-individual.md) | P3 | S | — | DONE |
| 010 | [Estudo de privacidade no modo festa](010-modo-festa.md) | P3 | M | — | DONE |
| 011 | [Estudo de funcionamento offline](011-offline.md) | P3 | M | — | DONE |
| 012 | [CI no GitHub Actions para testes Playwright](012-ci-playwright.md) ([#10](https://github.com/prof-ramos/cabine-de-fotos-de-natal/issues/10)) | P1 | S | — | TODO |
| 013 | [Aviso antes de sair com fotos não salvas](013-aviso-ao-sair.md) ([#11](https://github.com/prof-ramos/cabine-de-fotos-de-natal/issues/11)) | P1 | S | — | TODO |
| 014 | [CSP restritiva e no-referrer nas fontes](014-csp-privacidade.md) ([#12](https://github.com/prof-ramos/cabine-de-fotos-de-natal/issues/12)) | P2 | S | — | TODO |
| 015 | [Rótulo Refazer visível em telas de toque](015-refazer-toque.md) ([#13](https://github.com/prof-ramos/cabine-de-fotos-de-natal/issues/13)) | P2 | S | — | DONE |

S representa algumas horas e M cerca de um dia. Para os estudos, a estimativa cobre apenas a decisão documentada. O executor deve ler o plano completo, respeitar as condições de parada e atualizar sua linha, salvo quando o revisor controlar o índice. Use TODO, IN PROGRESS, DONE, BLOCKED ou REJECTED. Explique bloqueios e rejeições na própria linha.

## Dependências e evidências

- O 001 forneceu a base dos testes de navegador. 002, 003 e 004 corrigiram importação, contagens concorrentes e textos cortados. A revisão também cobriu o flash na última foto e a limpeza dos pixels de miniaturas.
- O 005 combinou importação e retomada. O 006 protegeu o estado da câmera durante a troca, inclusive quando o navegador recusa a solicitação ou entrega outra lente.
- O 007 foi comparado ao 004 em Chromium. Cada uma das cinco séries de 20 eventos na mesma tarefa passou de 20 desenhos para um. Com os eventos em quadros separados, foram mantidos os 20 desenhos. A contagem mede trabalho de renderização, sem estimar ganho em celulares reais.

## Decisões dos estudos

DONE nos estudos significa que a recomendação foi registrada. Os produtos propostos ainda não foram implementados.

- [008 — Compartilhamento](estudos/008-compartilhar.md). Adiar até validar o compartilhamento de arquivos em celulares.
- [009 — Troca individual](estudos/009-troca-individual.md). Propor uma ação com destino explícito. O lote incompleto agora preserva a montagem.
- [010 — Modo festa](estudos/010-modo-festa.md). Propor uma transição entre grupos. A limpeza já apaga pixels das miniaturas, mas preserva recado e configurações.
- [011 — Uso offline](estudos/011-offline.md). Avaliar a substituição das fontes remotas por fontes do sistema. O produto ainda usa Google Fonts.

## Alternativas consideradas e descartadas

- Migrar para um framework ou adicionar backend aumentaria a manutenção sem resolver os erros reproduzidos. O README estabelece distribuição em HTML único e processamento local.
- A folha dupla desativada na grade é intencional. Ela foi desenhada para duas tirinhas verticais.
- As requisições de fontes externas afetam o uso offline. Não indicam envio de fotografias. O plano 011 trata essa dependência sem pressupor uma falha de privacidade.
