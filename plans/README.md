# Planos de melhoria da Cabine de Fotos de Natal

Auditoria com a skill `improve` em 21/12/2026. O commit `a9fad24` ainda não inclui o redesenho. A referência é o arquivo local `index.html` com hash Git `58ed9bef079b1237612b027a197e022822c60020`. Antes de executar, compare `git hash-object index.html`, os trechos citados e `git status --short`. Preserve as mudanças locais.

**Comece pelo 001, depois pelo 002.** A suíte permite detectar regressões e a galeria pode apagar as únicas cópias das fotos na sessão. Os comandos npm dos planos são parte da infraestrutura proposta em 001. Hoje a validação do projeto é manual.

## Ordem e acompanhamento

| Plano | Entrega | Prioridade | Esforço | Depende de | Estado |
|---|---|---|---|---|---|
| 001 | [Testes de captura e exportação](001-testes.md) | P1 | M | — | TODO |
| 002 | [Importação sem perda de fotos](002-galeria.md) | P1 | S | 001 | TODO |
| 003 | [Cancelamento e reinício da contagem](003-cancelamento.md) | P1 | S | 001 | TODO |
| 004 | [Texto dentro das margens do PNG](004-texto.md) | P1 | S | 001 | TODO |
| 005 | [Captura só nas vagas restantes](005-captura-parcial.md) | P1 | S | 001, 002, 003 | TODO |
| 006 | [Troca de câmera e orientação](006-camera.md) | P2 | M | 001, 003, 005 | TODO |
| 007 | [Medição e redução dos redesenhos](007-renderizacao.md) | P2 | S | 001, 004 | TODO |
| 008 | [Estudo de compartilhamento nativo](008-compartilhar.md) | P3 | S | — | TODO |
| 009 | [Estudo de troca individual pela galeria](009-troca-individual.md) | P3 | S | — | TODO |
| 010 | [Estudo de privacidade no modo festa](010-modo-festa.md) | P3 | M | — | TODO |
| 011 | [Estudo de funcionamento offline](011-offline.md) | P3 | M | — | TODO |

S representa algumas horas e M cerca de um dia. Para os estudos, a estimativa cobre apenas a decisão documentada. O executor deve ler o plano completo, respeitar as condições de parada e atualizar sua linha, salvo quando o revisor controlar o índice. Use TODO, IN PROGRESS, DONE, BLOCKED ou REJECTED. Explique bloqueios e rejeições na própria linha.

## Dependências e evidências

- Após 001, os planos 002, 003 e 004 são independentes. Os três problemas foram reproduzidos no Chromium. Se houver execução paralela, isole as mudanças em `index.html` e repita a suíte após integrar.
- O 005 precisa de posições de galeria estáveis e de cancelamento seguro. O 006 reutiliza esses controles. A troca física de lentes ainda exige validação em aparelho.
- O 007 mede a digitação depois do ajuste tipográfico de 004. Exija uma comparação antes de atribuir ganhos de desempenho.
- Os estudos 008 a 011 podem avançar em paralelo. Cada um produzirá uma recomendação em `plans/estudos/`. DONE significa que a decisão foi registrada, inclusive se for adiar. A implementação de troca individual depende de 002 e 005. O modo festa também exige 003 e 006 para impedir que fotos ou operações pendentes atravessem sessões.

## Alternativas consideradas e descartadas

- Migrar para um framework ou adicionar backend aumentaria a manutenção sem resolver os erros reproduzidos. O README estabelece distribuição em HTML único e processamento local.
- A folha dupla desativada na grade é intencional. Ela foi desenhada para duas tirinhas verticais.
- As requisições de fontes externas afetam o uso offline. Não indicam envio de fotografias. O plano 011 trata essa dependência sem pressupor uma falha de privacidade.
