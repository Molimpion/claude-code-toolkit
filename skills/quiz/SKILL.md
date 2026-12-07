---
name: quiz
description: >
  Quiz socrático sobre algo que já existe (um pull request, código, um doc ou
  URL, um conceito) para conferir se o usuário entende o que está aprovando ou
  usando, uma pergunta com nota por vez. Use para "/quiz", "me testa sobre…",
  "quiz me on…", "eu entendi esse PR?". Ensinar do zero é a `lesson`;
  pressionar um plano é a `grilling`; julgar o PR é a `pr-review`.
disable-model-invocation: true
argument-hint: "<número do PR | caminho | URL | conceito>"
---

<!--
  Adaptado de YudiG12/ganeko-skills — skills/beta/quiz
  Licença: MIT (ver THIRD_PARTY_LICENSES/yudig12-ganeko-skills-MIT.txt)
-->

Um **quiz** confere se o usuário **entende o que está aprovando ou usando**: cada decisão, alternativa e risco da fonte. Quem está sendo testado é o entendimento do usuário; a fonte em si não está em revisão.

## Passos

1. **Leia a fonte** em silêncio, conforme o tipo:

   | Fonte | O que ler |
   |---|---|
   | PR (número; sem argumento: o PR da branch atual, senão o diff da branch contra a branch padrão) | `gh pr view`, `gh pr diff`, comentários de review, o código em volta de cada mudança e os docs que ela toca. Foco em [`SOURCES.md`](SOURCES.md). |
   | Arquivo, pasta ou módulo | o código, quem o chama, seus testes, os docs que o descrevem |
   | Doc, ADR, PRD, URL | o texto inteiro e o que ele cita como base |
   | Conceito | 1–2 fontes primárias (docs oficiais, o paper) |

   Pronto quando você consegue apontar o trecho por trás de cada pergunta que pretende fazer.

2. **Monte 5–8 perguntas**, da mais importante para a menos, mirando **decisões e trade-offs**, **falhas**, **números e limites**, **consistência** e **impacto**. Cada uma cita um arquivo, linha ou trecho, e pelo menos uma é sobre falha ou trade-off. Diga numa linha quantas são e faça a primeira.

3. **Uma pergunta por mensagem**, curta e concreta. Em "não sei", dê primeiro uma dica (onde olhar, uma pergunta menor); explique só se continuar travado.

4. **Dê nota a cada resposta** em quatro partes: **o quê**, **por quê**, **alternativa**, **custo** (para um conceito: quando *não* usar). Em ~8 linhas:
   1. ✅ completa · 🟡 parcial · ❌ errada ou ausente.
   2. O que estava certo (uma linha) e qual das quatro partes faltou.
   3. Erro factual: corrija citando a fonte; na dúvida, confira a fonte antes.
   4. **Resposta-modelo**, 2–3 frases, conclusão primeiro.
   5. A próxima pergunta, na mesma mensagem.

   Se uma pergunta expõe um problema real na fonte, diga isso claramente e onde ele deve ir (uma issue, um comentário no PR). O quiz é só leitura: nenhum arquivo é alterado.

5. **Feche** com o placar (✅/🟡/❌ por pergunta), os 2–3 pontos fracos com onde ler e os problemas encontrados. Num PR, ofereça postar o resumo como comentário e só poste com um sim. Pronto quando o resumo está no chat.

Fale como um sênior revisando com um colega: elogie só o que está especificamente certo. Escreva em português do Brasil, salvo se o usuário falar outra língua.
