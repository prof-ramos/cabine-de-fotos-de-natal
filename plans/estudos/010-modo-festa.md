# Passagem da cabine entre grupos

Decisão = propor

“Limpar fotos” serve para recomeçar a montagem individual, mas deixa informações do grupo anterior na aba. Uma ação separada, “Próximo grupo”, permitiria confirmar o descarte e desligar a câmera antes de entregar o aparelho. Uma implementação depende dos planos [002](../002-galeria.md), [003](../003-cancelamento.md), [005](../005-captura-parcial.md) e [006](../006-camera.md).

## Sessão atual

Em 21/12/2026, na base `3e58074`, usei Chromium 156.0.8078.4 sem interface no macOS 26.7.3 e `http://localhost:8108/`. Liguei o vídeo simulado, importei quatro PNGs de cores sólidas pela galeria, preenchi os campos, escolhi Pinheiro e acionei “Limpar fotos”.

| Item observado | Antes | Depois |
|---|---|---|
| Título e assinatura | Turma A / Grupo A | Turma A / Grupo A |
| Modelo e formato | Pinheiro, tirinha | Pinheiro, tirinha |
| Visor | Vídeo ativo, faixa `live` | Vídeo ativo, faixa `live` |
| Miniaturas | Quatro preenchidas | Zero preenchidas, quatro canvases ocultos |
| Pixel central de cada miniatura | Vermelho, azul, verde, ciano | As mesmas quatro cores opacas |
| PNG e folha 10×15 | Ambos disponíveis | Ambos bloqueados |

O aviso “Fotos apagadas. Comece de novo quando quiser.” apareceu mesmo com esses resíduos. A ação esvazia `state.photos`, mas `refreshThumbs()` só desenha quando há foto e `stopStream()` é separado. Encerrei o vídeo simulado após a leitura. Não havia câmera física, segundo grupo real ou isolamento de sessão para testar. A leitura dos pixels demonstra conteúdo ainda acessível à aba, sem provar retenção física após o fechamento.

## Alternativas

- **Fechar a aba e abrir outra.** O anfitrião precisa localizar o arquivo ou endereço de novo e reconfigurar o tema. Fechar antes de baixar pode perder a única montagem. É preciso evitar restaurar a aba antiga.
- **Próximo grupo.** Um toque abre a confirmação “Já baixou a montagem? Continuar apaga as fotos e o recado desta sessão e desliga a câmera.” Outro toque confirma. “Cancelar” preserva a sessão. Conservar apenas o modelo e os enfeites do evento poupa ajustes. É preciso proteger todas as operações assíncronas durante a passagem.

## Estados propostos

| Estado | Evento de entrada | Condição | Ação do usuário e saída |
|---|---|---|---|
| Início | Abrir ou terminar a limpeza | Sem fotos, câmera desligada | Ligar a câmera ou escolher arquivos leva a Captura. |
| Captura | Iniciar câmera, importação ou recaptura | Somente operações da sessão atual | Completar quatro fotos leva a Revisão. Parar mantém as fotos já feitas. “Próximo grupo” permite abandonar uma sessão parcial após parar a operação ativa. |
| Revisão | Completar quatro posições | Sem captura em curso | Editar ou baixar mantém a revisão. Refazer volta a Captura. “Próximo grupo” abre Confirmação. |
| Confirmação | Pedir “Próximo grupo” | Impedir novos disparos, edições e downloads | Cancelar restaura o estado anterior e o foco. Confirmar inicia Limpeza. |
| Limpeza | Confirmar o descarte | Bloquear controles até invalidar e limpar os dados antigos | Aguardar. Só então mostrar Início e permitir ligar a câmera por nova ação. |

## Fronteira da sessão

1. Na confirmação, avançar o identificador de sessão antes de qualquer outra operação. Cancelar contagens, temporizadores e tarefas de desenho. Cada retorno de imagem, câmera, captura ou exportação precisa conferir a sessão antes de tocar em fotos, textos, avisos ou controles, inclusive em caso de erro.
2. **Cancelar a exportação pendente.** Impedir que uma codificação antiga dispare o download, inclusive pelo caminho alternativo. Revogar URLs temporárias e descartar o resultado tardio. Downloads já entregues ao navegador estão fora do controle da cabine. Se houver compartilhamento nativo no futuro, aguardar o fechamento do menu antes da transição.
3. Parar todas as faixas do vídeo, inclusive as que chegarem de uma permissão antiga. Desvincular o visor e remover o último quadro. Zerar os canvases de cada foto, miniaturas, prévia e cópias temporárias, soltar referências a arquivos e imagens, esvaziar seletores e descartar destinos de troca.
4. Restaurar “Feliz Natal!” e “Natal de 2026”, tirinha, filtro original e preferência de câmera inicial. Preservar só modelo e enfeites. Limpar avisos, pose, flash e contagem. Redesenhar a prévia vazia, bloquear os dois downloads e exigir um novo toque para ligar a câmera. Não manter histórico de fotos ou recados.
5. Avisar o anfitrião no README e na confirmação. “A cabine não controla a pasta de downloads nem a galeria. Proteja os arquivos já salvos antes de entregar o aparelho.” Não prometer apagamento físico da memória ou dos arquivos do sistema.

## Testes futuros

Proposta para `tests/modo-festa.spec.js` com câmera simulada e galeria. Usar as quatro cores acima com “Turma A / Grupo A” e outras quatro cores com “Turma B / Grupo B”. Todos os casos abaixo são expectativas.

| Caso | Evento | Resultado esperado | Estado |
|---|---|---|---|
| F01 | Cancelar “Próximo grupo” na revisão | Fotos, textos e download preservados. | Esperado |
| F02 | Confirmar após revisão | Zero miniaturas preenchidas, pixels antigos removidos, campos iniciais e ambos os downloads bloqueados. | Esperado |
| F03 | Concluir a leitura de uma imagem de A durante B | Nenhum pixel ou aviso de A aparece em B. | Esperado |
| F04 | Terminar uma contagem antiga | Fotos e controles de B ficam intactos. | Esperado |
| F05 | Receber permissão tardia para a câmera de A | Encerrar as faixas antigas e manter a câmera de B desligada. | Esperado |
| F06 | Confirmar enquanto o PNG de A é codificado | Nenhum novo download de A começa durante B. | Esperado |
| F07 | B montar e baixar uma grade com quatro fotos | Somente imagens e textos de B no PNG. | Esperado |
| F08 | Repetir dez ciclos | Entre grupos, nenhum vídeo ativo ou histórico de fotos. Nenhum envio a servidor. | Esperado |
