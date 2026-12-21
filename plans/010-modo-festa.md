# Plano 010 — Avaliar a passagem segura da cabine entre grupos

> Execute apenas o estudo. Documente a transição entre grupos e recomende propor, adiar ou descartar o modo festa. A conclusão do estudo não autoriza implementar nem publicar a funcionalidade.

## Estado e base

- **Prioridade** P3 · **Esforço** M · **Risco** alto na implementação, pois um grupo poderia ver dados do anterior.
- **Categoria** direction · **Dependências do estudo** nenhuma.
- **Implementação futura** requer importação segura (002), cancelamento confiável (003), captura parcial (005) e controle da câmera (006). Esses mecanismos precisam respeitar a troca de sessão.
- **Planejado em** 2026-12-21 sobre `a9fad24`, com mudanças locais em `index.html` (objeto Git `58ed9bef079b1237612b027a197e022822c60020`).

Rode primeiro na raiz e preserve os resultados.

```sh
git diff --stat a9fad24..HEAD -- index.html README.md plans/estudos/010-modo-festa.md plans/README.md
git status --short --untracked-files=all
git hash-object index.html README.md
```

O commit não contém a revisão visual presente no disco. Se o primeiro hash diferir, compare as evidências com a versão encontrada antes de avançar. Preserve alterações preexistentes.

## Problema e evidências

Em uma festa, o grupo seguinte deveria poder usar o mesmo aparelho sem herdar fotos ou recados. A cabine atual atende a uma sessão. Em Chromium com câmera simulada, “Limpar fotos” ocultou as miniaturas, mas manteve o vídeo ativo, os dois campos personalizados e pixels no primeiro canvas oculto. Esse é o comportamento observado de uma limpeza parcial. A decisão é se vale oferecer uma ação distinta para encerrar a sessão.

- `README.md:3,18` prevê arquivo único, operação local e “Salve a tirinha antes de fechar a página”. Um arquivo já baixado continua sob controle do aparelho. Explique essa limitação a quem organizar a festa.
- `index.html:374–378,440–452` guarda título e assinatura em campos do DOM. O objeto `state` contém `photos: [null, null, null, null]`, aparência, câmera e `cancelToken: 0`.
- `index.html:518–535` redesenha a miniatura em `if (p) {` e controla `downloadBtn.disabled = remaining > 0;`. O ramo vazio só altera a apresentação.
- `index.html:913–919,1050–1066` separa `state.stream.getTracks().forEach(function (tr) { tr.stop(); });` da ação de limpar, que executa `state.photos = [null, null, null, null];`.
- `index.html:929–939,1007–1031,1109–1119,1139–1146` recebe resultados assíncronos de câmera, captura, galeria e exportação. Considere o caso de um resultado do grupo A chegar quando B já começou.

## Escopo, convenções e comandos

Crie apenas `plans/estudos/010-modo-festa.md` e atualize a linha 010 em `plans/README.md` ao concluir, salvo se o revisor assumir o índice. Não altere o HTML, o README do projeto, a suíte, o armazenamento ou os planos anteriores. Escreva em português brasileiro. Nos exemplos mantenha dois espaços, aspas duplas, camelCase e ponto e vírgula, como em `refreshAll(); updateMainBtn();` (`index.html:1065`).

O projeto auditado não possui comandos de instalação, compilação, lint, checagem de tipos ou testes automatizados. Para inspecionar a página, abra `python3 -m http.server 8000 --bind 127.0.0.1` em outro terminal. `curl -fsS http://127.0.0.1:8000/ | grep -F 'id="clearBtn"'` deve listar “Limpar fotos”. Encerre o servidor ao terminar.

Se autorizado, use a branch `advisor/010-modo-festa` e o assunto curto “Estudo de sessões da cabine em festas”. Não faça commit, push ou PR sem solicitação.

## Etapas e verificações

1. **Mapeie os dados de cada grupo.** Com imagens sintéticas, preencha título e assinatura, escolha um modelo e use “Limpar fotos”. Registre campos, visor, miniaturas e downloads antes e depois. Use vídeo simulado ou registre a lacuna. Crie a pasta com `mkdir -p plans/estudos` e documente a reprodução e as limitações sob `## Sessão atual`.

   Verifique com `grep -Fx '## Sessão atual' plans/estudos/010-modo-festa.md`. Espere uma linha.

2. **Compare duas alternativas.** Descreva reabrir a cabine em nova aba após fechar a anterior e oferecer “Próximo grupo” com confirmação explícita. Compare esforço por grupo, risco de descarte antes do download e manutenção do tema. Registre qual ação conserva a sessão se o usuário cancelar. Modele em texto cinco estados, com evento de entrada, guarda, saída e ação do usuário. Use os nomes abaixo como primeira coluna de uma tabela.

   Verifique com `grep -Eo '^\| (Início|Captura|Revisão|Confirmação|Limpeza) \|' plans/estudos/010-modo-festa.md | sort -u | wc -l`. Espere 5.

3. **Defina a fronteira da sessão.** Especifique como invalidar callbacks antigos, encerrar as faixas de vídeo, limpar pixels e referências, restaurar os textos iniciais e exigir ação explícita para ligar a câmera. Defina se modelo e enfeites podem permanecer. Proíba conservar fotos ou recados pessoais entre grupos. Inclua o aviso de que a cabine não controla a pasta de downloads. Para uma exportação em andamento, escolha entre aguardar e cancelar antes de passar o aparelho. Inclua a matriz abaixo, uma justificativa e uma única linha de decisão.

   Verifique com `grep -Ex 'Decisão = (propor|adiar|descartar)' plans/estudos/010-modo-festa.md`. Espere uma linha.

## Testes a especificar para uma implementação futura

Use `tests/modo-festa.spec.js` como caminho proposto. Siga os fluxos de câmera e galeria descritos em `AGENTS.md` com dois grupos de cores e textos sintéticos diferentes. Registre no estudo uma linha por cenário e se o resultado já foi observado ou é apenas esperado. Não gere esses testes nesta etapa.

| Caso | Evento | Resultado esperado |
|---|---|---|
| F01 | Cancelar “Próximo grupo” | Fotos, textos e possibilidade de baixar mantidos |
| F02 | Confirmar após revisão | Zero miniaturas preenchidas, pixels anteriores removidos, campos iniciais e ambos os downloads bloqueados |
| F03 | Chegar uma imagem atrasada de A | Nenhum pixel ou aviso de A aparece em B |
| F04 | Terminar uma contagem antiga | A captura anterior não altera os controles nem as fotos de B |
| F05 | Permissão da câmera retornar tarde | O fluxo antigo é encerrado e a câmera permanece desligada em B |
| F06 | Exportação pendente na transição | Nenhum novo download de A é iniciado durante B |
| F07 | B montar uma grade com quatro fotos | O PNG só contém imagens e textos de B |
| F08 | Repetir dez ciclos | Sem vídeo ativo entre grupos, sem histórico de fotos nem envios a servidor |

## Critérios de conclusão

- [ ] As três verificações passam e `grep -Eo '^\| F0[1-8] \|' plans/estudos/010-modo-festa.md | sort -u | wc -l` devolve 8.
- [ ] `git hash-object index.html README.md` repete os valores iniciais. `git diff --check -- plans/README.md` sai com 0.
- [ ] A comparação de `git status --short --untracked-files=all` com a entrada identifica somente o relatório e a linha do índice como alterações próprias. A linha 010 registra `DONE` para o estudo ou o revisor recebeu a evidência.

## Quando parar

Interrompa e reporte se o projeto já possuir sessões isoladas, os trechos não corresponderem ao fluxo atual, houver decisão prévia conflitante, uma verificação falhar duas vezes após tentativa de correção ou for necessário escrever fora do escopo. Não prometa apagar arquivos do aparelho ou garantir eliminação física de dados na memória.

## Manutenção

Ao revisar uma implementação futura, verifique a transição com cada nova fonte de dados, incluindo compartilhamentos pendentes. Preserve a função simples de “Limpar fotos” para uso individual. Se a funcionalidade avançar, documente no README como o anfitrião protege os arquivos baixados em aparelho compartilhado.
