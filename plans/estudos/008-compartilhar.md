# Compartilhar a montagem pelo menu do aparelho

Decisão — adiar

O [ensaio do plano 008](../008-compartilhar.md) não encontrou suporte no navegador testado. Falta confirmar a capacidade de compartilhar um arquivo PNG em celulares. Manter o download como saída principal e repetir a sondagem em aparelhos físicos antes de propor qualquer mudança.

## Alternativas

| Opção | Benefício | Custo |
|---|---|---|
| Apenas “Baixar PNG” | Funciona sem integração com outros aplicativos. | É preciso localizar o arquivo para anexá-lo depois. |
| Também oferecer “Compartilhar” | Permite escolher o destino sem procurar na pasta de downloads. | Exige suporte a arquivos, revisão do aviso de privacidade e controle da versão da montagem. |

A folha 10 × 15 permanece uma ação separada, disponível apenas para duas cópias da tirinha. Na base `3e58074`, `refreshThumbs()` exige quatro fotos e `downloadCanvas()` recebe a prévia ou a folha conforme o botão acionado.

## Compatibilidade

Em 21/12/2026, abri `http://localhost:8108/` (HTTP 200) em perfil limpo. A sondagem do plano converteu um canvas vazio em `teste.png`, sem câmera nem fotos. A ordem dos resultados é contexto seguro, presença de `share` e suporte declarado por `canShare` ao arquivo.

| Ambiente | Resultado |
|---|---|
| Chromium 156.0.8078.4 sem interface, macOS 26.7.3 | `[true, false, false]` |
| Safari em iPhone, via HTTPS | pendente |
| Chrome em Android, via HTTPS | pendente |

Nenhum aparelho físico com origem HTTPS autorizada estava disponível. Mesmo três valores positivos só indicariam capacidade declarada. Não invoquei `navigator.share` nem entreguei arquivos a outro aplicativo.

## Fluxo

1. Com quatro fotos, em contexto seguro e com suporte a arquivos PNG, oferecer a opção junto de “Baixar PNG”. Usar somente o PNG atual de `stripCanvas`, na tirinha ou na grade.
2. Preparar o PNG antes do toque permite uma ação só, mas consome memória e exige recodificar após edições. Preferir “Preparar PNG” e depois “Compartilhar”. O segundo toque permite chamar a API diretamente, mesmo se a [ativação transitória exigida pelo navegador](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) expirar durante a codificação.
3. Associar a preparação à sessão e à versão da prévia. Se mudar uma foto, o texto, a fonte, o formato ou o estilo, ou se houver limpeza, descartar o arquivo e ignorar conclusões antigas. No toque final, verificar novamente as quatro fotos, a versão e `canShare({ files })` com o arquivo efetivo. Bloquear ativações repetidas enquanto a operação estiver pendente.
4. No cancelamento, voltar à edição sem alerta ou mensagem de sucesso. Em falha de permissão ou de codificação, informar “Não foi possível compartilhar. Tente de novo ou baixe o PNG.” Preservar a edição e o download. A [Web Share API](https://www.w3.org/TR/web-share/) não fornece recibo de entrega ao destinatário.

## Privacidade

Textos sugeridos apenas para uma futura implementação.

- `README.md`, abertura — “A cabine monta as fotos no navegador, em um único arquivo. Você decide se quer baixar a montagem ou compartilhá-la.”
- `README.md`, privacidade — “A cabine não envia suas fotos a um servidor. Só ao tocar em Compartilhar e escolher um destino no aparelho você entrega a montagem a esse destino. O aplicativo escolhido pode armazená-la ou enviá-la conforme as próprias regras. Baixe o PNG antes de fechar a página para guardar uma cópia.”
- `index.html`, rodapé — “Suas fotos ficam nesta aba. Baixe o PNG para guardar. Se compartilhar, o destino que você escolher receberá a montagem.”

## Testes

Simular as capacidades e interceptar a chamada antes da entrega a qualquer destino.

- [ ] Com zero a três fotos, nenhuma chamada de compartilhamento.
- [ ] Com quatro, uma chamada por toque final, com um único PNG igual à prévia atual da tirinha ou da grade.
- [ ] Sem suporte ou sem permissão, o download continua disponível.
- [ ] Ao cancelar, fotos e edição permanecem, sem alerta ou confirmação de sucesso.
- [ ] Após editar o texto ou limpar a cabine, nenhum PNG antigo pode ser compartilhado.
- [ ] Falha de codificação ou dois toques seguidos não causam envio duplicado nem upload.
