# Cabine de Fotos de Natal 🎄📸

Cabine de fotos de Natal que roda inteiramente no navegador, sem login: as fotos nunca saem do aparelho. A página é um único `index.html`, acompanhado só dos arquivos de ícone.

**No ar em https://cabine.proframos.com**

## Como usar

1. Abra https://cabine.proframos.com e toque em **Ligar a câmera** ou **Escolher da galeria**.
2. Complete quatro fotos. A câmera dá uma dica de pose e faz uma contagem regressiva antes de cada foto. Se já houver fotos da galeria ou você tiver parado a sequência, a câmera preenche apenas as vagas restantes.
3. Escolha o modelo, o formato, o filtro e os enfeites. Escreva o título e a assinatura. Use **Ampliar** para conferir a montagem.
4. Use **Baixar PNG** para salvar a tirinha ou a grade 2 × 2. No formato **Tirinha**, também dá para baixar a folha 10 × 15 com duas cópias e uma linha de corte.

### Como trocar as fotos

- Com a câmera desligada, toque em **Trocar** na miniatura e escolha uma imagem da galeria. Com a câmera ligada, **Refazer** inicia a contagem para aquela pose.
- Para substituir uma montagem completa pela galeria, toque em **Trocar as 4** e selecione quatro imagens juntas. Se um arquivo falhar ou a quantidade não couber, a seleção anterior será mantida.
- **Desfazer** recupera as fotos anteriores depois de uma troca ou limpeza. No iPhone, confira a ordem das fotos ao selecionar pelo app Arquivos.

> **Atenção:** navegadores só liberam a câmera em contexto seguro (HTTPS ou `localhost`). Abrir o arquivo direto (`file://`) pode bloquear a câmera em alguns aparelhos; nesse caso, sirva a pasta com um servidor local, por exemplo `python3 -m http.server` e acesse `http://localhost:8000`, ou publique em qualquer hospedagem HTTPS.

## Privacidade

Nenhuma foto é enviada para servidor algum: captura, montagem da tirinha e download acontecem só no navegador. Salve a tirinha antes de fechar ou recarregar a página.

## Testes locais

Use `npm ci`, `npx playwright install chromium` e `npm test`. Se a porta 8000 estiver ocupada, use `CABINE_PORT=8044 npm test`. A suíte usa fotos sintéticas e câmera simulada no Chromium, em computador e celular. A folha é verificada no PNG, sem acionar impressora.

Para repetir os cenários que dispensam câmera simulada em WebKit móvel, use `npx playwright install webkit` e `CABINE_WEBKIT=1 npm test`.

## Publicação

A página fica no Cloudflare Workers. A publicação é manual: mudanças no repositório não vão ao ar sozinhas.

```
npx wrangler login
npx wrangler deploy
```

O `.assetsignore` define os arquivos publicados; ao criar um arquivo novo para a página, inclua-o ali. O `cloudflare/worker.js` redireciona HTTP para HTTPS, porque sem HTTPS o navegador não libera a câmera.

## Origem

Criada com o Muse em dezembro de 2026, inspirada em cabines de fotos de Natal feitas com IA que circularam no Instagram.
