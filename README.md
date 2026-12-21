# Cabine de Fotos de Natal 🎄📸

Cabine de fotos de Natal que roda inteiramente no navegador, em um único arquivo (`index.html`), sem login e sem servidor: as fotos nunca saem do aparelho.

## Como usar

1. Abra o `index.html` no computador ou no celular e libere a câmera.
2. Junte todo mundo na frente da tela: são 4 fotos seguidas, com contagem regressiva, flash e dica de pose em cada uma. Dá para virar a câmera e refazer uma foto só tocando nela.
3. Escolha o modelo da tirinha (Clássica, Pinheiro, Noite dourada ou Neve), o formato (tirinha ou grade 2×2), um dos 5 filtros, os enfeites (luzinhas, neve, azevinho) e escreva título e assinatura.
4. Baixe a tirinha em PNG ou a folha 10×15 com duas tirinhas para imprimir e recortar.

Sem câmera, dá para enviar 4 fotos da galeria.

> **Atenção:** navegadores só liberam a câmera em contexto seguro (HTTPS ou `localhost`). Abrir o arquivo direto (`file://`) pode bloquear a câmera em alguns aparelhos; nesse caso, sirva a pasta com um servidor local, por exemplo `python3 -m http.server` e acesse `http://localhost:8000`, ou publique em qualquer hospedagem HTTPS.

## Privacidade

Nenhuma foto é enviada para servidor algum: captura, montagem da tirinha e download acontecem só no navegador. Salve a tirinha antes de fechar a página.

## Origem

Criada com o Muse em dezembro de 2026, inspirada em cabines de fotos de Natal feitas com IA que circularam no Instagram.
