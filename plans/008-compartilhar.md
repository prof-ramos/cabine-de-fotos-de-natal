# Plano 008 — Avaliar o compartilhamento pelo menu do aparelho

> Execute somente o estudo. Registre uma decisão fundamentada e atualize a linha 008 em `plans/README.md`, salvo se o revisor cuidar do índice. Nenhuma escolha autoriza enviar fotos ou publicar mudanças.

**P3 · S · Risco médio · Confiança alta na oportunidade · direction · Sem dependências para o estudo**

## Antes de começar

Uma saída externa muda a promessa de privacidade e depende do suporte a arquivos em cada navegador. Planejado em 2026-12-21 sobre `a9fad24`, com alterações locais em `index.html` (objeto Git `58ed9bef079b1237612b027a197e022822c60020`).

Execute primeiro na raiz e guarde a saída para comparar ao final.

```sh
git diff --stat a9fad24..HEAD -- index.html README.md plans/estudos/008-compartilhar.md plans/README.md
git status --short --untracked-files=all
git hash-object index.html README.md
```

O diff de commits pode estar vazio com a interface nova ainda no disco. Se o primeiro hash for diferente, confira os trechos abaixo. Pare se o contrato de exportação mudou ou se o estudo já existe e conflita com a tarefa.

## Objetivo e evidências

Hoje a família precisa baixar o PNG e localizá-lo no aplicativo de destino. Estime se vale oferecer “Compartilhar” como ação opcional ao lado de “Baixar PNG”, com escolha explícita do usuário. O README diz “as fotos nunca saem do aparelho” (`README.md:3`) e “Nenhuma foto é enviada para servidor algum” (`README.md:18`). Qualquer proposta deve explicar quem recebe a imagem depois da escolha.

A cabine roda em um único HTML. A prévia usa `#stripCanvas` e os botões de exportação ficam em `index.html:383–404`. A lógica já separa as duas saídas.

```js
// index.html:532–535, em refreshThumbs()
var remaining = 4 - filledCount();
var isStrip = state.layout === "tirinha";
downloadBtn.disabled = remaining > 0;
printSheetBtn.disabled = remaining > 0 || !isStrip;

// index.html:1164–1165, no clique de downloadBtn
renderStrip();
downloadCanvas(stripCanvas, state.layout === "tirinha" ? "tirinha-de-natal-2026.png" : "grade-de-natal-2026.png");
```

`downloadCanvas()` em `index.html:1139–1153` já produz PNG com `toBlob` e tem alternativa via `toDataURL`. O exemplo acima mostra o padrão de identificadores camelCase, dois espaços por nível, aspas duplas e ponto e vírgula. Escreva instruções e mensagens em português brasileiro.

## Escopo e Git

Escreva apenas `plans/estudos/008-compartilhar.md` e a linha 008 de `plans/README.md`. Preserve fontes, testes, documentação de uso e mudanças locais. Deixe fora do estudo qualquer integração direta com WhatsApp, hospedagem de fotos, telemetria ou pedido de acesso à agenda. Se houver autorização para versionar, sugira `advisor/008-compartilhar` e assunto curto como “Estudo do compartilhamento de tirinhas”. Não publique nem abra PR por iniciativa própria.

## Execução e verificações

1. **Confirmar o fluxo.** Execute `rg -n 'downloadCanvas\(|remaining > 0|as fotos nunca saem' index.html README.md`. Espere a definição, chamadas para `stripCanvas` e `sheet`, dois controles condicionais e a promessa do README. Crie `plans/estudos/` se necessário. Registre em `## Alternativas` o custo e a vantagem de manter apenas download ou oferecer também o menu nativo. A folha de impressão fica separada.
2. **Medir suporte sem enviar.** Rode `python3 -m http.server 8000 --bind 127.0.0.1` e, em outro terminal, `curl -fsS -o /dev/null -w '%{http_code}' http://localhost:8000/` deve mostrar `200`. Em um perfil limpo, abra essa origem. Use o console abaixo sem câmera e sem fotos pessoais. Registre a saída, versão do navegador e sistema em `## Compatibilidade`. Repita em iOS/Safari e Android/Chrome quando houver ambiente HTTPS autorizado e disponível. Identifique plataformas ausentes como “pendente”. Emulação de viewport não confirma suporte físico.

```js
(async () => {
  const canvas = document.createElement("canvas");
  const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
  if (!png) throw new Error("PNG indisponível");
  const files = [new File([png], "teste.png", { type: "image/png" })];
  return [isSecureContext, typeof navigator.share === "function",
    typeof navigator.canShare === "function" && navigator.canShare({ files })];
})()
```

   A promessa deve resolver para três booleanos. Mesmo três resultados positivos só indicam capacidade declarada. Não invoque o compartilhamento real. Feche o servidor com Ctrl+C.

3. **Descrever o contrato.** Em `## Fluxo`, proponha oferecer o PNG final com quatro fotos e suporte confirmado. Preveja perda do gesto do usuário na codificação assíncrona, arquivo desatualizado após editar ou limpar, cancelamento sem alerta e erro recuperável. Compare preparar o PNG antes do toque com solicitar um segundo toque após a preparação. Preserve o download em todos os casos. Em `## Privacidade`, redija a revisão futura de `README.md:3,18` e `index.html:410` indicando que somente a ação explícita entrega a montagem ao destino escolhido. Verifique com `rg '^## (Fluxo|Privacidade)$' plans/estudos/008-compartilhar.md`, esperando os dois títulos.
4. **Decidir.** Escreva uma linha `Decisão — avançar` ou `Decisão — adiar`, com justificativa e lacunas abaixo. Recomende adiar se faltar evidência em celular ou se o mecanismo exigir envio automático. Verifique com `grep -Ec '^Decisão — (avançar|adiar)$' plans/estudos/008-compartilhar.md`, esperando `1`.

## Testes propostos e aceite

Na seção `## Testes` do estudo, especifique estes seis casos, um por linha iniciada por `- [ ]`. Em futura implementação, simule as capacidades do navegador e intercepte a operação antes da entrega a outro app.

- De zero a três fotos, nenhuma chamada.
- Com quatro fotos, uma chamada por toque com um único PNG da tirinha ou grade, igual à prévia atual.
- Sem suporte ou sem permissão, download preservado.
- Ao cancelar, fotos e edição mantidas, sem mensagem de sucesso.
- Após trocar o texto ou limpar a cabine, nenhum PNG antigo disponível.
- Em erro de codificação ou duas ativações seguidas, sem envio duplicado ou upload.

Na base auditada, não há build, suíte, lint ou verificação de tipos configurados. O aceite deste estudo é documental.

- [ ] `grep -Ec '^## (Alternativas|Compatibilidade|Fluxo|Privacidade|Testes)$' plans/estudos/008-compartilhar.md` retorna `5`.
- [ ] `grep -Fc -- '- [ ]' plans/estudos/008-compartilhar.md` retorna `6`. A decisão aparece uma vez.
- [ ] `git hash-object index.html README.md` preserva ambos os valores iniciais. `git status --short --untracked-files=all` identifica somente o estudo e a linha de índice como mudanças do executor. Marque o estudo como `DONE` mesmo se a decisão for adiar.

## Quando parar e manutenção

Pare e informe se houver divergência material nos trechos, se uma verificação falhar duas vezes ou se o estudo exigir gravação fora do escopo, envio real ou uso de imagem pessoal. Revise a decisão sempre que mudarem a composição do PNG, as regras de limpeza da sessão ou a política de compartilhamento do navegador.
