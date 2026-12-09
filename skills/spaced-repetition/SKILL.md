---
name: spaced-repetition
description: Repetição espaçada com active recall. Perguntas curtas sobre o que você aprendeu, trazidas de volta pelo FSRS (o agendador do Anki) logo antes de você esquecer.
disable-model-invocation: true
argument-hint: "[add <tópico> | list | <tópico>]"
---

<!--
  Adaptado de YudiG12/ganeko-skills — skills/beta/spaced-repetition
  Licença: MIT (ver THIRD_PARTY_LICENSES/yudig12-ganeko-skills-MIT.txt)
-->

Mantenha vivo o que o usuário aprendeu: a **repetição espaçada** decide *quando* um card volta, o **active recall** é *como* ele é revisado. Um **card** guarda um conceito e seus pontos; a cada revisão você escreve uma pergunta nova para ele.

`scripts/sr`, ao lado deste arquivo, é dono dos cards, da fila, dos limites e de todas as datas. Repasse a saída dele como veio. Rode sem argumentos para ver o uso; mande JSON por um heredoc entre aspas (`<<'EOF'`). Fale a língua do usuário.

## Pré-requisito

O `sr` roda em Node (o mesmo runtime do Claude Code, presente no host e em todo devcontainer) e trava os dados com `flock` enquanto lê e grava, então sessões simultâneas não perdem nota. Os cards e a biblioteca `ts-fsrs` ficam em `~/.claude/spaced-repetition/`, pasta montada em todo devcontainer: host e containers veem os mesmos cards.

O `sr` **não instala nada sozinho**. Se ele sair com `ts-fsrs not installed`, pare, mostre ao usuário o comando que a mensagem traz e espere ele rodar ou autorizar. Nunca rode o `npm install` por conta própria.

| Argumento | Faça |
|---|---|
| nenhum | **Revisão** do que `next` devolver |
| `add <tópico>` | **Adicionar** |
| `list` | Mostre `list` como tabela, vencidos primeiro, com a fila de aprendizado separada |
| `<tópico>` | Case com os ids de `list` e faça a **Revisão** com `next <ids>`. Sem correspondência: ofereça adicionar |

Pausar, retomar, remover, desfazer uma nota e mover para a fila de aprendizado ou tirar dela são pedidos simples ("pausa kafka"). Confirme antes de `remove`: ele apaga o histórico.

## Adicionar

Leia [`CARDS.md`](CARDS.md), confira em `list` se algum card já cobre o tópico e salve. Adicionar só registra: a primeira pergunta espera uma revisão. Pronto quando você disse ao usuário, numa linha por card, o que foi salvo.

## Revisão

Rode `next` uma vez e pegue os cards na ordem dada, **uma pergunta por mensagem**. Sem cards: diga isso, informe `next_date` e ofereça revisar um card antes da hora (`next <ids>`). Ids em `skipped` estão pausados ou na fila de aprendizado; ofereça `resume` ou `ready`.

1. **Pergunte** 3 coisas sobre o conceito, uma por mensagem, com o cabeçalho "📚 <Conceito> (<tópico>) · pergunta <n> de 3". A primeira mensagem da sessão também nomeia os conceitos da sessão, e a primeira pergunta de cada conceito abre com "Tema: <Conceito>" e uma linha dizendo a que área ele pertence, sem entregar nenhum ponto. Depois de cada resposta, vá direto para a próxima pergunta e guarde a correção para o fim. A 1 e a 2 são **curtas**: uma frase, respondível em uma frase, cada uma sobre um ponto diferente do card. A 3 é **aberta**: uma frase que faz o usuário explicar o conceito como um todo em 2–4 frases, do jeito que um entrevistador perguntaria, de preferência num caso concreto. Use `history` para começar pelo que ele errou e para variar o ângulo (um caso novo, uma falha, uma comparação). A redação deixa a resposta para o usuário lembrar, e um termo técnico que ele ainda não usou vem com uma definição curta entre parênteses, a menos que o termo seja a resposta. Pronto quando as 3 foram respondidas.

2. **Corrija** as respostas curtas só contra o que cada pergunta pediu; um ponto dito em qualquer uma das 3 respostas conta. A resposta aberta passa quando a ideia central está certa (o que resolve e como); um detalhe que faltou vai na linha dela como 💬 "você poderia acrescentar…" e não mexe na nota. Uma dica torna a tentativa *Again*.

3. **Dê a nota.** A correção e a nota são uma mensagem só, neste formato e nada mais:

   | <Conceito> | <n> de 3 | 💡 Resposta-modelo |
   |:---|:---|:---|
   | ✅ 1 | o que ele acertou | uma frase, como o usuário diria numa entrevista |
   | ❌ 2 | uma frase completa dizendo o que ele não disse: "Você não disse o que o servidor faz quando a mesma chave chega de novo" | … |
   | ✅ 3 | a ideia central que ele acertou · 💬 você poderia acrescentar… | 2–3 frases |

   | 🎯 | Quão difícil foi lembrar? | 📅 Volta em |
   |:---|:---|:---|
   | 🔴 1 Again | não lembrou, ou precisou de dica | 1 dia |
   | 🟠 2 Hard | lembrou com muito esforço | … |
   | 🟢 3 Good 👈 | lembrou com esforço normal | … |
   | 🔵 4 Easy | lembrou na hora | … |

   Tabelas markdown, que o terminal desenha com bordas. Ele centraliza a linha de cabeçalho, então o cabeçalho leva só o título e o conteúdo começa na linha seguinte. O placar conta as respostas certas entre as 3. 👈 vai ao lado do nome da nota. Os dias vêm de `days_if_rated` do card.

   - Uma resposta curta errada ou ausente, a aberta sem a ideia central, ou uma dica usada: ponha 👈 em **Again** e vá para o 4. Se o usuário contestar, confira de novo contra a fonte, rode `undo` e dê a nota de novo.
   - Senão, ponha 👈 em **Good**, ou em **Hard** quando as respostas foram hesitantes ou rodeadas, e vá para o 4 sem perguntar. **Easy** é o usuário quem reivindica, porque só ele sabe o esforço. Se ele disser outra nota, rode `undo` e dê a nota de novo.

4. **Salve** com `rate` (as 3 perguntas, um resumo curto das respostas dizendo quais ele errou, a nota). Pronto quando "📅 **<Conceito>** volta em <next_date> (em N dias)" está na tela; ponha a primeira pergunta do próximo conceito na mesma mensagem. Se ele não sabia nada de um card `new`, ou se o resultado diz `struggling`, ofereça mover o card para a fila de aprendizado, onde `/lesson` (ou qualquer estudo) vem antes de mais revisão.

**Feche** com uma tabela (conceito, nota, próxima data, fonte a reler se Again) e `left_after_this`; se for maior que zero, ofereça outra rodada.

Toda mensagem leva só a pergunta, as tabelas e a próxima data.
