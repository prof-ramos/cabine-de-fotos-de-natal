# A cabine sem internet

Decisão — sistema

Para quem já tem o arquivo, recomendo usar as fontes do sistema e retirar as chamadas externas. A galeria e os três PNGs funcionaram no Chromium sem as fontes remotas. O título muda de aparência e de largura, mas a distribuição continua simples. Incorporar as três fontes latinas acrescentaria cerca de 143 kB ao HTML de 54,8 kB. Reavaliar se a mesma caligrafia em todos os aparelhos for essencial.

## Inventário

Em 21/12/2026, `wc -c < index.html` retornou 54.837 bytes na base `3e58074`. A resposta de `http://127.0.0.1:8108/index.html` era idêntica ao arquivo em disco (`cmp` com saída 0). A fonte local dos testes foi esse mesmo arquivo via `file://`.

| Família | Pesos solicitados pelo HTML | Uso observado no CSS e no canvas |
|---|---|---|
| DM Serif Display | 400 | Título da página, visor e numeração dos espaços vazios. |
| Great Vibes | 400 | Título da montagem. |
| Nunito Sans | 400, 600, 700, 800 e 900 | 400 e 600 na interface, 700 nos espaços vazios e 800 na assinatura. O ajuste inicial da assinatura mede em 400. O peso 900 foi solicitado na URL, sem uso observado. |

Com cache vazio e rede disponível, cada abertura fez um GET a `fonts.googleapis.com` para a folha de estilos de 14.155 bytes e três GETs a `fonts.gstatic.com` para os WOFF2 latinos. Todos retornaram HTTP 200. Os pesos de Nunito Sans compartilhavam a mesma URL. As duas pré-conexões não são pedidos adicionais de arquivos. Não houve requisição de envio das imagens.

## Matriz

Usei quatro perfis limpos em Chromium sem interface no macOS 26.7.3, com Playwright 1.62.1. Em cada um, importei os PNGs vermelho, azul, verde e ciano, conferi os centros das quatro miniaturas e mantive as luzinhas ativas. Fiz dois ensaios por perfil. Em cada ensaio exportei a tirinha, a folha e depois a grade 2×2. Interceptei os links de download e decodifiquei os 24 PNGs em memória.

| Cenário | Navegador e versão | Rede externa | Fontes disponíveis | Galeria | Saída em pixels, tirinha / folha / grade | Lacunas |
|---|---|---|---|---|---|---|
| Local A | Chromium 156.0.8078.4 | Disponível, 4 GETs externos | Três famílias remotas | 4/4 em ordem | 880×2796 / 1240×1860 / 1440×1431 | Câmera local não testada |
| Local B | Chromium 156.0.8078.4 | Offline, 1 tentativa de CSS falhou com `ERR_INTERNET_DISCONNECTED` | Substitutas locais | 4/4 em ordem | 880×2796 / 1240×1860 / 1440×1431 | Câmera local não testada |
| Servidor A | Chromium 156.0.8078.4 | Origem local e 4 GETs externos | Três famílias remotas | 4/4 em ordem | 880×2796 / 1240×1860 / 1440×1431 | Sem dispositivo móvel |
| Servidor B | Chromium 156.0.8078.4 | Origem local acessível, 1 pedido de CSS bloqueado com `ERR_BLOCKED_BY_CLIENT` | Substitutas locais | 4/4 em ordem | 880×2796 / 1240×1860 / 1440×1431 | Sem dispositivo móvel |

As duas linhas B ainda tentaram buscar o CSS. Uma versão totalmente local deve fazer **zero pedidos HTTP externos** com cache vazio. O ensaio não incluiu salvar os arquivos no sistema, impressão física ou comparação visual entre celulares.

### Texto na referência

Registrei os limites horizontais dos glifos com `measureText` no momento de `fillText`. Os dois cenários A coincidiram entre si, assim como os dois B. As medidas abaixo pertencem à versão anterior ao [ajuste de texto do plano 004](../004-texto.md).

- “Feliz Natal!” e “São João • Família Gonçalves” couberam nas bordas dos dois formatos. Na tirinha, o título mediu 548 px com rede e 598 px sem as fontes remotas. A assinatura chegou a x = 24–851 e x = 23–851, respectivamente, invadindo as margens planejadas. Caber na largura não assegura distância dos enfeites.
- Com 34 letras W no título e 44 na assinatura, **já havia cortes com rede**. Na tirinha de 880 px, os limites foram −250 a 1.130 e −382 a 1.256. A assinatura da grade de 1.440 px também excedeu as bordas, de −102 a 1.536.
- Sem fontes remotas, os dois textos ainda ultrapassaram a tirinha, de −16 a 899 e de −273 a 1.147. Na grade, a assinatura ficou entre 7 e 1.427, sem margem segura. A folha reproduz duas vezes a tirinha já desenhada. Repetir a matriz após qualquer ajuste de texto.

## Alternativas

| Opção | Tamanho do HTML | Acentos, cache e manutenção |
|---|---|---|
| Manter Google Fonts | 54.837 bytes | Preserva o desenho quando as fontes carregam. Sem rede e sem cache, a fonte substituta altera as métricas. Mantém dependência externa. |
| Usar fontes do sistema | 54.474 bytes ao retirar só as linhas 9–14, redução de 363 bytes antes de simplificar CSS e JavaScript | Dispensa cache externo. Os textos acentuados foram renderizados no Mac. Conferir legibilidade, cursiva e margens por plataforma. Remover também as cargas explícitas por `document.fonts.load`. |
| Incorporar WOFF2 ao HTML | Cerca de 197.775 bytes, acréscimo de 142.938 | Preserva as famílias para caracteres cobertos pelo conjunto latino sem depender do cache. Exige manter versões, licenças e cobertura de caracteres. Não garante pixels idênticos entre sistemas. |

### Custo da incorporação

Respostas medidas em memória, sem copiar fontes para o projeto. Os links dos arquivos identificam as versões retornadas ao Chromium. A coluna de licença aponta para o aviso e o texto da SIL Open Font License 1.1 de cada família.

| Arquivo latino do Google Fonts | Peso | WOFF2 em bytes | Base64 em bytes | Licença e aviso em bytes |
|---|---|---:|---:|---:|
| [DM Serif Display v17](https://fonts.gstatic.com/s/dmserifdisplay/v17/-nFnOHM81r4j6k0gjAW3mujVU2B2G_Bx0vrx52g.woff2) | 400 | 17.844 | 23.792 | [4.605](https://raw.githubusercontent.com/google/fonts/main/ofl/dmserifdisplay/OFL.txt) |
| [Great Vibes v21](https://fonts.gstatic.com/s/greatvibes/v21/RWmMoKWR9v4ksMfaWd_JN9XFiaQoDmlr.woff2) | 400 | 29.596 | 39.464 | [4.399](https://raw.githubusercontent.com/google/fonts/main/ofl/greatvibes/OFL.txt) |
| [Nunito Sans v19](https://fonts.gstatic.com/s/nunitosans/v19/pe0AMImSLYBIv1o4X1M8ce2xCx3yop4tQpF_MeTm0lfUVwoNnq4CLz0_kJ3xzHGGVFM.woff2) | 400, 600, 700, 800 e 900 | 49.612 | 66.152 | [4.393](https://raw.githubusercontent.com/google/fonts/main/ofl/nunitosans/OFL.txt) |

As licenças permitem incorporar e redistribuir as fontes com o software, mantendo cada aviso de direitos autorais e a licença em formato acessível. Preservar a licença das fontes e respeitar nomes reservados em modificações, inclusive “Source” para DM Serif Display. Antes de distribuir, conferir a correspondência dos avisos com as versões escolhidas e a cobertura de glifos de cada arquivo.

Para cada arquivo, `4 × ceil(N / 3)`. A amostra de 1.024 bytes retornou 1.368 em Python. Os 97.052 bytes de fontes viram 129.408 em Base64. A estimativa soma 426 bytes para três regras compactas `@font-face`, 13.397 para os três textos de licença e 70 para o invólucro HTML dos avisos, descontando 363 das referências remotas. O tamanho final dependeria da formatação e dos subconjuntos efetivamente incluídos.

## Orientação para o README futuro

“Guarde o arquivo da cabine no aparelho antes de sair de casa. Abra-o e teste a galeria, a câmera e o download. As letras podem mudar de um aparelho para outro. Abrir o arquivo diretamente pode bloquear a câmera. Se isso acontecer, use a galeria ou teste antes uma origem segura, como localhost no próprio computador ou HTTPS.”

A primeira visita a um endereço sem internet, instalação de aplicativo e cache persistente ficam fora desta proposta.
