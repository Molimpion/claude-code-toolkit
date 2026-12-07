---
name: lesson
description: Escreve uma aula visual em HTML que explica um conceito técnico, do problema real até o nome técnico.
disable-model-invocation: true
argument-hint: "<conceito> [link, arquivo ou material colado] [--dark]"
---

<!--
  Adaptado de YudiG12/ganeko-skills — skills/beta/lesson
  Licença: MIT (ver THIRD_PARTY_LICENSES/yudig12-ganeko-skills-MIT.txt)
-->

Uma **aula** é um único arquivo HTML autocontido que ensina um conceito, começando pelo problema que obriga o conceito a existir. O leitor termina numa sentada e consegue explicar o conceito depois.

## Passos

1. **Escopo.** Nomeie o único conceito. Se o pedido traz vários (ex.: "OAuth inteiro"), proponha uma série numerada de aulas, pergunte qual escrever e espere a resposta. Pronto quando um conceito foi escolhido.

2. **Pesquisa.** Leia o material que o usuário passou e encontre 1–3 **fontes primárias** (docs oficiais, o paper, o post do próprio criador). Nunca confie no conhecimento de memória: toda afirmação da aula vem de uma fonte lida nesta sessão. Pronto quando você tem as fontes e o único exemplo concreto sobre o qual a aula vai rodar.

3. **Escreva** `~/Documentos/lessons/<projeto>/<slug>/lesson.html`, fora de qualquer repositório. `<projeto>` é o nome da pasta do repositório atual (`basename "$(git rev-parse --show-toplevel)"`); fora de um repositório, `geral`. Escreva na língua do pedido (ou `--lang`), no estilo de [`STYLE.md`](STYLE.md). Claro por padrão; `--dark` usa o tema escuro.

   Abra com o **mapa**: um diagrama, logo abaixo do título, mostrando o mundo onde o conceito vive (um sistema, um processo, um time), com o conceito destacado como a peça que ele acrescenta. 4–7 elementos, só rótulos, legível de relance. O mapa orienta; a escada explica.

   Depois suba a **escada**, um degrau por seção:
   1. um cenário real e simples;
   2. o que quebra, mostrado no exemplo concreto (nomes, valores, o que acontece em cada passo);
   3. por que quebra;
   4. só agora, o nome técnico;
   5. como se resolve, dizendo qual parte do problema cada correção elimina.

   Cada degrau ganha um diagrama quando uma imagem mostra melhor que o texto. Depois acrescente:
   - **Termos**: todo termo técnico que a aula usou, uma definição de uma linha cada (o que ele É), com `Evite:` para sinônimos mais fracos.
   - **Check**: 3–5 perguntas que fazem o leitor aplicar o conceito a um caso novo, com a resposta escondida atrás de um clique.
   - **Fontes**: as fontes primárias, uma marcada como a próxima coisa a ler ou assistir.

4. **Abra** o arquivo no navegador (`xdg-open` no Linux, `open` no macOS). Pronto quando o leitor está com ele na tela.
