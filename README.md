# Cabine de Fotos de Natal 🎄📸

Cabine de fotos de Natal que roda inteiramente no navegador, em um único arquivo (`index.html`), sem login e sem servidor: as fotos nunca saem do aparelho.

## Como usar

1. Abra o `index.html` no computador ou no celular e libere a câmera.
2. Junte todo mundo na frente da tela: são 4 fotos seguidas, com contagem regressiva, flash e dica de pose em cada uma. Dá para virar a câmera e refazer uma foto só tocando nela.
3. Escolha o modelo da tirinha (Clássica, Pinheiro, Noite dourada ou Neve), o formato (tirinha ou grade 2×2), um dos 5 filtros, os enfeites (luzinhas, neve, azevinho) e escreva título e assinatura.
4. Baixe a tirinha em PNG ou a folha 10×15 com duas tirinhas para imprimir e recortar.

Ao retomar uma sequência interrompida ou combinar galeria e câmera, a cabine fotografa apenas as poses que faltam. Com quatro fotos, use **Refazer as 4 fotos** para repetir a sequência ou toque em uma miniatura com a câmera ligada para repetir só aquela pose.

Use **Escolher da galeria** para preencher as vagas em ordem. Para substituir uma montagem completa, selecione quatro imagens juntas. Se algum arquivo falhar ou a seleção exceder as vagas, as fotos anteriores serão mantidas.

> **Atenção:** navegadores só liberam a câmera em contexto seguro (HTTPS ou `localhost`). Abrir o arquivo direto (`file://`) pode bloquear a câmera em alguns aparelhos; nesse caso, sirva a pasta com um servidor local, por exemplo `python3 -m http.server` e acesse `http://localhost:8000`, ou publique em qualquer hospedagem HTTPS.

## Privacidade

Nenhuma foto é enviada para servidor algum: captura, montagem da tirinha e download acontecem só no navegador. Salve a tirinha antes de fechar a página.

## Testes de navegador

Para usar a cabine, basta o `index.html`. Para executar os testes, instale Node.js 20 ou superior com npm e Python 3. Na raiz do projeto, rode os comandos abaixo.

```sh
npm ci
npx playwright install chromium
npm test
```

O Playwright inicia e encerra um servidor local em `http://127.0.0.1:8000`. Deixe a porta livre ou escolha outra com `CABINE_PORT=8001 npm test`.

Os testes usam uma câmera simulada do Chromium, imagens geradas em memória e fontes do sistema. Eles conferem a captura, a galeria, a prévia, os PNGs e a disposição dos controles em três tamanhos de tela. A câmera e as permissões de um celular real exigem um teste separado em HTTPS. A impressão e o recorte também precisam de uma conferência em papel.

## Origem

Criada com o Muse em dezembro de 2026, inspirada em cabines de fotos de Natal feitas com IA que circularam no Instagram.
