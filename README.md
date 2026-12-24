# Cabine de Fotos de Natal 🎄📸

Cabine de fotos de Natal que roda inteiramente no navegador, sem login: as fotos nunca saem do aparelho. A página é um único `index.html`, acompanhado só dos arquivos de ícone.

**No ar em https://cabine.proframos.com**

## Como usar

1. Abra https://cabine.proframos.com no celular ou no computador e libere a câmera.
2. Junte todo mundo na frente da tela: são 4 fotos seguidas, com contagem regressiva, flash e dica de pose em cada uma. Dá para virar a câmera e refazer uma foto só tocando nela.
3. Escolha o modelo da tirinha (Clássica, Pinheiro, Noite dourada ou Neve), o formato (tirinha ou grade 2×2), um dos 5 filtros, os enfeites (luzinhas, neve, azevinho) e escreva título e assinatura.
4. Baixe a tirinha em PNG ou a folha 10×15 com duas tirinhas para imprimir e recortar.

Sem câmera, dá para escolher 4 fotos da galeria. Se algumas posições já estiverem preenchidas, a câmera e a galeria completam só as que faltam. Com a câmera desligada, toque em uma foto para trocar só ela. No iPhone, ao escolher pelo app Arquivos, a ordem das fotos pode mudar.

> **Atenção:** navegadores só liberam a câmera em contexto seguro (HTTPS ou `localhost`). Abrir o arquivo direto (`file://`) pode bloquear a câmera em alguns aparelhos; nesse caso, sirva a pasta com um servidor local, por exemplo `python3 -m http.server` e acesse `http://localhost:8000`, ou publique em qualquer hospedagem HTTPS.

## Privacidade

Nenhuma foto é enviada para servidor algum: captura, montagem da tirinha e download acontecem só no navegador. Salve a tirinha antes de fechar ou recarregar a página.

## Publicação

A página fica no Cloudflare Workers. A publicação é manual: mudanças no repositório não vão ao ar sozinhas.

```
npx wrangler login
npx wrangler deploy
```

O `.assetsignore` define os arquivos publicados; ao criar um arquivo novo para a página, inclua-o ali. O `cloudflare/worker.js` redireciona HTTP para HTTPS, porque sem HTTPS o navegador não libera a câmera.

## Testes

```
npm ci
npx playwright install chromium
npm test
```

Os testes usam fotos sintéticas e câmera simulada. A porta 8000 precisa estar livre; para usar outra, defina `CABINE_PORT`.

## Origem

Criada com o Muse em dezembro de 2026, inspirada em cabines de fotos de Natal feitas com IA que circularam no Instagram.
