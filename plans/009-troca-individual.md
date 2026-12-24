# Plano 009 — Definir a troca de uma foto pela galeria

> Execute apenas o estudo. Registre uma recomendação fundamentada e deixe a implementação para uma decisão posterior. Verifique cada etapa antes de avançar.

## Estado e base

- **Prioridade** P3 · **Esforço** S · **Risco** médio, pela possibilidade de trocar a posição errada.
- **Categoria** direction · **Dependências do estudo** nenhuma.
- **Implementação futura** requer a importação segura do plano 002 e a preservação de posições ocupadas do 005.
- **Planejado em** 2026-12-21 sobre `a9fad24`, com alterações locais em `index.html` (objeto Git `58ed9bef079b1237612b027a197e022822c60020`).

Na raiz, rode primeiro `git diff --stat a9fad24..HEAD -- index.html README.md plans/estudos/009-troca-individual.md plans/README.md`, `git hash-object index.html` e `git status --short --untracked-files=all`. Registre os resultados. O hash inclui o refinamento visual local que o commit ainda não contém. Se a versão diferir, reconfira os trechos abaixo. Preserve o trabalho existente.

## Por que estudar

Quem escolheu quatro imagens da galeria pode querer corrigir só a segunda. No Chromium, com câmera desligada, um toque na segunda miniatura seguido da importação de uma imagem pelo botão geral mudou a sequência de vermelho, azul, verde e ciano para amarelo e três espaços vazios. A decisão de produto é como indicar inequivocamente o destino da troca, inclusive com câmera ativa.

## Evidências e convenções

- `README.md:8,12,18` descreve a recaptura por toque, a galeria e a privacidade. “Salve a tirinha antes de fechar a página.”
- `index.html:503–511` usa `captureSequence([idx]);` para uma posição com câmera ligada. Sem câmera, a miniatura apenas chama `setStatus("Ligue a câmera para refazer esta foto, ou escolha outra da galeria.");`.
- `index.html:333,1091–1114` mantém um único seletor múltiplo. O código usa `if (filledCount() === 4) state.photos = [null, null, null, null];` e depois `state.photos[emptySlots[k]] = imageToPhotoCanvas(img);`.
- `index.html:518–541` atualiza as miniaturas, seus nomes acessíveis e as permissões de download. Use “Foto 2” no texto, índice 1 no código. Nos exemplos, siga `refreshThumbs()`, camelCase, dois espaços, aspas duplas e ponto e vírgula. Interface em português brasileiro.

## Escopo e comandos

Crie somente `plans/estudos/009-troca-individual.md` e atualize a linha 009 de `plans/README.md` ao concluir, salvo se o revisor assumir o índice. Mantenha fora do escopo HTML, documentação de uso, testes executáveis, pacotes, reordenação e persistência. Não modifique o plano original.

O projeto é um HTML estático sem instalação, compilação, lint, checagem de tipos ou suíte configurada nesta base. Para inspecionar, rode `python3 -m http.server 8000 --bind 127.0.0.1` em outro terminal. `curl -fsS http://127.0.0.1:8000/ | grep -F 'id="fileInput"'` deve listar o seletor. Encerre o servidor ao terminar.

Se autorizado, use a branch `advisor/009-troca-individual` e o assunto curto “Estudo de troca individual pela galeria”. Não faça commit, push nem abra PR sem solicitação.

## Etapas

1. **Documente o comportamento atual.** Em aba nova, use quatro imagens sintéticas distintas, sem pessoas. Toque na segunda miniatura com câmera desligada, depois escolha uma quinta imagem pelo botão geral. Registre o aviso e as quatro posições antes e depois. Se houver mudança de comportamento, reavalie a necessidade do estudo. Crie a pasta com `mkdir -p plans/estudos` e inclua a seção `## Reprodução` no relatório.

   Verifique com `grep -Fx '## Reprodução' plans/estudos/009-troca-individual.md`. Espere uma linha e saída 0.

2. **Compare duas interações.** Avalie uma ação dedicada “Trocar foto” com escolha de posição e um menu na miniatura com “Refazer” e “Escolher da galeria”. Compare quantidade de toques, descoberta, navegação por teclado, foco após cancelar e manutenção da recaptura em um toque. Registre uma alternativa por linha de tabela, começando com `| Ação dedicada |` e `| Menu na miniatura |`. Inclua o custo de um novo controle no celular.

   Verifique com `grep -Ec '^\| (Ação dedicada|Menu na miniatura) \|' plans/estudos/009-troca-individual.md`. Espere 2.

3. **Especifique a decisão.** Escreva uma linha `Decisão = propor`, `Decisão = adiar` ou `Decisão = descartar`, com justificativa em parágrafo separado. Descreva a interface em texto, o destino escolhido, quando ele perde validade e a diferença entre seleção coletiva e individual. A opção proposta deve manter a imagem anterior até decodificar a nova e ignorar resultados atrasados. Registre os oito cenários abaixo como linhas de tabela.

   Verifique com `grep -Ex 'Decisão = (propor|adiar|descartar)' plans/estudos/009-troca-individual.md`. Espere uma linha.

## Matriz de testes para a futura implementação

Proponha `tests/troca-individual.spec.js` com imagens sintéticas, usando o fluxo manual da galeria de `AGENTS.md` como referência. Na base atual não existe teste automatizado para copiar. Registre cada identificador, entrada e resultado esperado. Distinga evidência observada de expectativa.

| Caso | Ação | Resultado esperado |
|---|---|---|
| T01 | Trocar B por E em A B C D | A E C D na prévia e no PNG |
| T02 | Cancelar o seletor | A B C D, foco devolvido e destino descartado |
| T03 | Abrir um arquivo inválido | A B C D, aviso de erro e possibilidade de tentar novamente |
| T04 | Trocar B em A B vazio vazio | A E vazio vazio, download continua bloqueado |
| T05 | Refazer a segunda pose com câmera ativa | Apenas B muda pela câmera |
| T06 | Abrir o seletor coletivo após cancelar a troca | A operação coletiva segue suas regras, sem destino antigo |
| T07 | Limpar enquanto a nova imagem é decodificada | A resposta antiga não repõe a foto |
| T08 | Escolher a troca por teclado em grade 2×2 | Nome acessível identifica a posição, grade preservada e folha 10×15 indisponível |

## Critérios de conclusão

- [ ] `grep -Eo '^\| T0[1-8] \|' plans/estudos/009-troca-individual.md | sort -u | wc -l` devolve 8.
- [ ] Os comandos das três etapas passam. `git diff --check -- plans/README.md` sai com 0.
- [ ] `git status --short --untracked-files=all` comparado à entrada mostra somente os dois caminhos autorizados atribuíveis a este estudo. `git hash-object index.html` conserva o valor inicial.
- [ ] A linha 009 do índice indica `DONE` para o estudo concluído, ou o revisor recebeu a evidência para atualizar a linha. A aplicação permanece inalterada.

## Quando parar

Pare e informe divergências se a galeria já permitir selecionar destino, os trechos forem incompatíveis com a versão atual, o relatório existir com decisão conflitante, um comando falhar duas vezes após tentativa de correção ou a investigação exigir alterações fora do escopo. Nunca teste com fotos pessoais.

## Manutenção

Ao revisar a implementação futura, confira se a escolha explícita de destino sobrevive à mudança de formato e se cancelar, limpar ou iniciar nova sessão invalida a escolha. O README deverá distinguir troca individual de preenchimento coletivo quando a funcionalidade existir.
