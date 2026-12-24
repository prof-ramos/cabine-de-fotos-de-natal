# Trocar uma foto pela galeria

Decisão = propor

Uma ação dedicada permite corrigir só a Foto 2 sem perder as outras três e mantém o toque para refazer pela câmera. A proposta depende da importação segura do [plano 002](../002-galeria.md) e da preservação de posições do [005](../005-captura-parcial.md). A correção da seleção coletiva, sozinha, não permite escolher um destino.

## Reprodução

Em 21/12/2026, usei o Chromium 156.0.8078.4 sem interface no macOS 26.7.3. A aba nova em `http://localhost:8108/` tinha a câmera desligada. O HTML servido continha um seletor múltiplo `fileInput`. Importei quatro PNGs sintéticos e depois um quinto pela ação “Escolher da galeria”.

| Ação observada na base `3e58074` | Foto 1 | Foto 2 | Foto 3 | Foto 4 | Downloads |
|---|---|---|---|---|---|
| Importar A B C D | A, vermelho | B, azul | C, verde | D, ciano | Ambos ativos |
| Tocar na segunda miniatura | A | B | C | D | Ambos ativos |
| Escolher apenas E pelo botão geral | E, amarelo | Vazia | Vazia | Vazia | Ambos bloqueados |

O toque exibiu “Ligue a câmera para refazer esta foto, ou escolha outra da galeria.” O código não guarda a posição. Com as quatro vagas ocupadas, a seleção coletiva zera a lista antes de ler E. Conferi as posições pela classe `filled` e pelas cores no centro dos canvases visíveis. Os três ocultos ainda continham pixels antigos.

Antes do ensaio, `git status --short --untracked-files=all` estava vazio e `git hash-object index.html` deu `58ed9bef079b1237612b027a197e022822c60020`. No recorte do [plano 009](../009-troca-individual.md), `git diff --stat a9fad24..HEAD` mostrou mudanças em `index.html` e `plans/README.md`, com 220 inserções e 247 exclusões no total.

## Interação

Contagem até abrir o seletor do sistema, sem contar a escolha do arquivo.

| Opção | Toques e descoberta | Teclado e cancelamento | Custo no celular e recaptura |
|---|---|---|---|
| Ação dedicada | Dois, “Trocar foto” e a posição. O rótulo fica visível junto da galeria. | Tab e Enter ou Espaço nos botões. Ao cancelar, voltar a “Trocar foto”. | Um botão extra e uma lista temporária. Tocar na miniatura com câmera ativa continua refazendo em um toque. |
| Menu na miniatura | Dois, a miniatura e “Escolher da galeria”. A opção fica oculta até abrir. | Anunciar abertura do menu, navegar pelas opções com setas e devolver o foco à miniatura ao cancelar. | Poupa espaço fixo, mas o menu ocupa a área das fotos e “Refazer” passa a exigir dois toques. |

## Contrato proposto

- Exibir “Trocar foto” quando houver posições ocupadas. Ao ativar, apresentar “Qual foto você quer trocar?” e botões para as ocupadas, com nomes como “Trocar Foto 2 pela galeria”. Incluir “Cancelar”. A ação funciona com a câmera ligada ou desligada, fora de uma captura.
- Ao escolher Foto 2, guardar o índice 1, a sessão e a versão da operação. Abrir um seletor de arquivo único. Conservar B até E terminar de decodificar. Conferir a sessão, a operação e a identidade da foto anterior antes de substituir apenas B. Atualizar miniaturas, prévia e permissões de download.
- A posição é a mesma na tirinha e na grade. Trocar o formato preserva o destino. Cancelamento, erro, conclusão, outra importação ou captura, limpeza e nova sessão invalidam a operação. Ignorar resultados tardios, inclusive mensagens de erro, e liberar referências. Em falha atual, mostrar um aviso e permitir nova tentativa. Ao fechar, devolver o foco ao botão de troca se disponível.
- “Escolher da galeria” segue as regras coletivas do 002, sem herdar um índice. Explicar essa diferença no README quando a troca existir.

## Testes futuros

Proposta para `tests/troca-individual.spec.js` com os mesmos PNGs sintéticos. São expectativas para uma futura implementação. Apenas a reprodução acima foi executada.

| Caso | Entrada | Resultado esperado |
|---|---|---|
| T01 | Trocar B por E em A B C D | A E C D na prévia e no PNG. |
| T02 | Cancelar o seletor | A B C D, foco em “Trocar foto” e destino descartado. |
| T03 | Escolher arquivo inválido | A B C D, aviso e possibilidade de tentar de novo. |
| T04 | Trocar B em A B vazio vazio | A E vazio vazio, download bloqueado. |
| T05 | Tocar na Foto 2 com câmera ativa | Apenas B muda pela câmera, em um toque. |
| T06 | Cancelar a troca e abrir a seleção coletiva | Aplicam-se as regras coletivas, sem destino antigo. |
| T07 | Limpar enquanto E é decodificada | A conclusão tardia não repõe a foto nem emite aviso. |
| T08 | Escolher a troca pelo teclado na grade 2×2 | Nome acessível indica a posição, grade preservada e folha 10×15 indisponível. |
