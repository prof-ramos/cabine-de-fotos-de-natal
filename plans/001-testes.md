# Plano 001 — Proteger a captura e a exportação com testes de navegador

| Prioridade | Esforço | Risco | Dependências | Categoria | Estado |
|---|---|---|---|---|---|
| P1 | M | LOW | — | tests | TODO |

Planejado em 2026-12-21 sobre `a9fad24`, com alterações locais em `index.html` (objeto Git `58ed9bef079b1237612b027a197e022822c60020`).

## Antes de começar

Execute em ordem, na raiz. Compare `git diff --stat a9fad24..HEAD -- index.html README.md package.json package-lock.json playwright.config.js tests/cabine.spec.js .gitignore plans/README.md`, `git status --short -uall` e `git hash-object index.html`. Registre o estado inicial. O commit sozinho não contém a revisão visual que serviu de base para este plano. Em caso de diferença, confira os trechos abaixo antes de prosseguir. Preserve todo trabalho anterior.

## Objetivo e evidências

Uma regressão pode apagar fotos que só existem na aba. A rotina manual de `AGENTS.md:19–28` cobre câmera, galeria e impressão. Ainda faltam testes repetíveis, manifesto de pacotes e comandos de verificação. O produto deve continuar em um HTML autônomo. O compromisso de `README.md:18` é “Nenhuma foto é enviada para servidor algum”.

- `index.html:518–535` liga as miniaturas aos arquivos prontos. Confira `th.btn.classList.toggle("filled", !!p);` e `printSheetBtn.disabled = remaining > 0 || !isStrip;`.
- `index.html:717–731` calcula a resolução a partir do formato e das luzinhas. Use o PNG baixado para validar a saída. Os atributos iniciais do canvas mudam na primeira renderização.
- `index.html:1163–1199` exporta o canvas e usa `sheet.width = 1240; sheet.height = 1860;` para a folha dupla.

## Escopo e Git

Crie apenas `package.json`, `package-lock.json`, `playwright.config.js`, `tests/cabine.spec.js` e `.gitignore`. Edite a seção de testes em `README.md` e a linha 001 de `plans/README.md`. Preserve `AGENTS.md`, `index.html`, o fluxo de distribuição e a hospedagem. Sem dependências no produto, novos serviços ou CI.

Use dois espaços, aspas duplas, ponto e vírgula em JS e camelCase, como em `var stripCanvas = document.getElementById("stripCanvas");` (`index.html:472`). Escreva descrições em pt-BR. Se o operador pedir uma branch, sugira `advisor/001-testes`. Para commits autorizados, use assunto curto como “Testes de captura e exportação”. Não publique, faça push ou abra PR por iniciativa própria.

## Execução e verificações

Os comandos npm abaixo serão criados nesta tarefa. O projeto original só fornece validação manual com `python3 -m http.server 8000 --bind 127.0.0.1`. Não há build, lint ou checagem de tipos.

1. **Preparar o ambiente.** Confira `node --version && npm --version && python3 --version` (três versões). Escolha Node compatível com a versão de Playwright instalada. Crie manifesto privado com `"test": "playwright test"`, sem dependências de produção. Ignore `node_modules/`, `test-results/` e `playwright-report/`. Rode `npm install --save-dev --save-exact @playwright/test` para gerar o lock. Valide com `npm ci && npx playwright install chromium` e `npm ls --depth=0` (saída 0 e apenas `@playwright/test` como dependência direta).
2. **Isolar o navegador.** Em `playwright.config.js`, defina `testDir` como `./tests`, um projeto `chromium`, `baseURL` e `webServer.url` como `http://127.0.0.1:8000`, `webServer.command` como o comando Python acima e `reuseExistingServer: false`. Configure `--use-fake-device-for-media-stream` e `--use-fake-ui-for-media-stream`. Use um contexto novo por caso. Em `tests/cabine.spec.js`, adicione o caso “abertura”, com `page.goto("/")`, quatro espaços vazios e ambos os downloads bloqueados. Rode `npm test -- tests/cabine.spec.js -g abertura` (um aprovado, servidor encerrado).
3. **Cobrir o fluxo principal.** Implemente os cinco casos adicionais abaixo no mesmo arquivo. Aguarde condições observáveis, como `.thumb.filled`, o fim da captura e eventos de download. Dê à sequência de quatro poses e retomada até 45 s. Rode `npm test -- tests/cabine.spec.js --repeat-each=2 --workers=1` (12 aprovações, zero pulos ou falhas).
4. **Documentar.** Em `README.md`, separe o uso do HTML dos pré-requisitos de desenvolvimento. Inclua os comandos de instalação, execução, porta e limitações da câmera simulada. Verifique `grep -F 'npm test' README.md && npm test` (instrução encontrada e todos os testes aprovados).

## Plano de testes

Este arquivo estabelece o modelo para futuros `tests/*.spec.js`. Antes de navegar, monitore erros de página e requisições, bloqueie o Google Fonts com resposta local vazia para eliminar a dependência de rede e falhe se houver erros JS. Use apenas imagens sintéticas geradas em memória.

| Caso além da abertura | Ação e resultado obrigatório |
|---|---|
| Câmera | Acione `#mainBtn` para ligar e novamente para capturar. Aguarde quatro fotos e fim da contagem. Refaça a segunda clicando em sua miniatura e espere a sequência terminar. Compare os pixels das miniaturas antes e depois. Só a segunda deve mudar. |
| Recusa e galeria | Antes da navegação, simule rejeição de `getUserMedia` com `NotAllowedError`. Verifique `#status.error`, importe quatro PNGs sólidos distintos em `#fileInput` e valide a ordem pelos pixels centrais de `.thumb canvas`. |
| Formatos e impressão | Com quatro imagens e luzinhas ativas, aguarde o evento de download registrado antes de cada clique. Decodifique os PNGs. Exija tirinha 880 × 2796, folha 1240 × 1860 com as mesmas quatro cores em cada metade e traços centrais, grade 1440 × 1431 com folha desativada. |
| Personalização e privacidade | Troque modelo, filtro, enfeites e recado. Verifique alterações visíveis no canvas e igualdade dos pixels do PNG com a prévia estável. Durante a importação e exportação registre as requisições HTTP(S). Falhe se houver qualquer envio de corpo ou destino externo além das URLs de fontes previstas. |
| Visor responsivo | Em 320 × 640, 390 × 844 e 1440 × 900, exija largura do documento até a da janela, instruções dentro do visor e botão inicial inteiro na primeira tela. |

## Critérios de aceite

- [ ] `npm ci && npx playwright install chromium && npm test` termina com código 0, pelo menos seis casos executados e nenhum ignorado.
- [ ] `git hash-object index.html` permanece igual ao início. `git diff --check` passa e `git status --short -uall` só acrescenta os caminhos do escopo.
- [ ] Atualize 001 para `DONE` em `plans/README.md` e confirme com `grep -E '001.*DONE' plans/README.md`, salvo se o revisor mantiver o índice.

## Quando parar e manutenção

Pare e comunique se os trechos divergirem em comportamento, se já existir outra suíte, se a câmera exigir hardware real, se precisar alterar arquivos fora do escopo ou se uma etapa falhar duas vezes após tentativa razoável. Registre falhas do produto sem mascará-las com esperas fixas ou testes ignorados.

Reavalie as dimensões ao mudar as luzinhas ou a geometria de impressão. A aprovação no Chromium simulado ainda exige validação separada em celular físico e impressora antes de atestar esses ambientes.
