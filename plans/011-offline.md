# Plano 011 — Decidir como usar a cabine sem internet

**P3 · M · Risco médio · Confiança alta na dependência externa · direction · Sem dependências para o estudo**

Planejado em 2026-12-21 sobre `a9fad24`, com alterações locais em `index.html` (objeto Git `58ed9bef079b1237612b027a197e022822c60020`). O risco de uma futura troca de fontes é mudar a aparência da prévia e do PNG.

## Antes de começar

Este estudo entrega uma decisão sobre o arquivo que a pessoa já tem no aparelho. A primeira visita a uma URL sem rede e a instalação de um aplicativo ficam fora do escopo. Execute os comandos na raiz e guarde a saída.

```sh
git diff --stat a9fad24..HEAD -- index.html README.md plans/estudos/011-offline.md plans/README.md
git status --short --untracked-files=all
git hash-object index.html README.md
```

O diff entre commits não inclui as alterações locais. Se o primeiro hash mudar, compare manualmente os trechos abaixo. Preserve o trabalho anterior e pare se a arquitetura tiver mudado ou se o estudo existente conflitar com esta proposta.

## Objetivo e evidências

Uma família pode levar a cabine para uma festa sem internet. A pergunta é se vale preservar a mesma tipografia em qualquer aparelho e quanto isso acrescentaria ao arquivo. As fontes remotas podem mudar a composição do texto quando indisponíveis. A existência dessas solicitações, por si só, não indica envio das fotografias.

- `README.md:3,12–18` fixa “um único arquivo”, oferece a galeria e alerta que abrir via `file://` pode bloquear a câmera. Separe carregamento local, permissão da câmera e disponibilidade da rede.
- `index.html:9–14` contém `<link rel="preconnect" href="https://fonts.googleapis.com" />`, outra pré-conexão a `fonts.gstatic.com` e a folha de estilos do Google Fonts.
- `index.html:55,70,695–699,789–797` usa Nunito Sans e DM Serif Display na interface ou nas molduras, além de Great Vibes no título. O canvas mede texto e aplica peso 800 à assinatura. `index.html:1206–1210` redesenha após carregar as fontes.

Exemplo de estilo do projeto, em `index.html:789–790`. Use camelCase, dois espaços, aspas duplas e ponto e vírgula em trechos de JavaScript. Escreva a avaliação em português brasileiro.

```js
fitFont(ctx, title, W - 240, isStrip ? 118 : 128, "'Great Vibes', cursive");
ctx.fillText(title, cx, footerTop + 152);
```

## Escopo e Git

Escreva apenas `plans/estudos/011-offline.md` e a linha 011 de `plans/README.md`, salvo se o revisor mantiver o índice. Preserve HTML, README de uso, fontes e testes. Não instale bibliotecas, redistribua fontes, adicione cache persistente, hospede a cabine ou armazene fotografias. Se autorizado a versionar, sugira `advisor/011-offline` e assunto “Estudo da cabine sem internet”. Não faça push nem abra PR por iniciativa própria.

## Execução e verificações

1. **Medir a base.** Crie `plans/estudos/` se necessário. Rode `wc -c < index.html` (54.837 bytes na versão auditada) e `rg -n 'https://|font-family|ctx.font|document.fonts' index.html` (dois domínios externos e usos de fontes no CSS e no canvas). Registre em `## Inventário` os bytes, os três nomes, os pesos utilizados e os pedidos de rede observados com cache vazio. Diferencie pesos solicitados dos usados.
2. **Testar sem internet.** Com `python3 -m http.server 8000 --bind 127.0.0.1` em um terminal, execute `curl -fsS http://127.0.0.1:8000/index.html | cmp - index.html` em outro. Espere código 0. Siga a matriz de testes abaixo em perfis separados. Anote resultados em `## Matriz`. Encerre o servidor com Ctrl+C. Verifique com `grep -Ec '^\| (Local|Servidor) [AB] \|' plans/estudos/011-offline.md`, esperando quatro linhas.
3. **Quantificar alternativas.** Em `## Alternativas`, compare manter a carga remota atual, retirar as chamadas e usar fontes do sistema ou incorporar fontes autorizadas no próprio HTML. Compare tamanho, fidelidade dos textos acentuados, dependência de cache e manutenção. Para a incorporação, registre origem, autorização de redistribuição, avisos obrigatórios, pesos e bytes por arquivo verificado. Sem evidência, anote “pendente” e descarte a incorporação por ora. Para cada arquivo de N bytes, estime a parcela em Base64 com `4 × ceil(N / 3)`, somando separadamente CSS e avisos e descontando referências removidas. Verifique com `python3 -c 'import math; print(4 * math.ceil(1024 / 3))'`, esperando `1368` para a amostra sintética.
4. **Recomendar.** Escreva uma única linha `Decisão — sistema`, `Decisão — incorporar` ou `Decisão — adiar`. Registre justificativa, diferença de bytes, limitações da câmera local e alteração futura da documentação de uso. Se nenhuma opção demonstrar viabilidade, adie e liste a prova que falta. `grep -Ec '^Decisão — (sistema|incorporar|adiar)$' plans/estudos/011-offline.md` deve retornar `1`.

## Testes e aceite

Na matriz, use colunas para cenário, navegador e versão, rede externa, fontes disponíveis, galeria, saída e lacunas. Use quatro imagens sintéticas distintas. Faça um ensaio com “Feliz Natal!” e “São João • Família Gonçalves” e outro com os limites de 34 e 44 caracteres. Registre cortes já presentes na referência para distingui-los de efeitos das fontes.

| Cenário | Condição inicial |
|---|---|
| Local A | Abra `index.html` com rede disponível e cache vazio |
| Local B | Abra o arquivo com o navegador em modo offline e cache vazio |
| Servidor A | Abra a origem local com rede disponível e cache vazio |
| Servidor B | Mantenha a origem local acessível e bloqueie todos os destinos externos no contexto do teste |

Para cada linha, registre importação, troca de formato e dimensões dos PNGs com luzinhas ativas. As referências de `index.html:717–731,1173` são 880 × 2796, 1440 × 1431 e 1240 × 1860 para tirinha, grade e folha. Diferencie pedidos bloqueados de ausência de pedidos. Em uma implementação futura, o critério offline será zero pedidos HTTP externos, mesmo com cache vazio. A base auditada não dispõe de build, suíte de testes, lint ou verificação de tipos.

- [ ] `grep -Ec '^## (Inventário|Matriz|Alternativas)$' plans/estudos/011-offline.md` retorna `3`. As verificações da matriz e da decisão passam.
- [ ] `git hash-object index.html README.md` mantém os valores iniciais. `git status --short --untracked-files=all` confirma o escopo das mudanças do executor.
- [ ] Registre `DONE` na linha 011 ao concluir o estudo. Isso registra a decisão, inclusive se for adiar.

## Quando parar e manutenção

Pare e informe se o contrato de arquivo único tiver mudado, se uma verificação obrigatória falhar duas vezes ou se a análise exigir escrita fora do escopo. Uma falha de renderização observada na matriz é evidência a registrar. Reavalie o estudo quando mudarem o ajuste de texto, os pesos das fontes, os idiomas ou a distribuição da cabine.
