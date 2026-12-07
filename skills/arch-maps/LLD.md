# LLD e mapas de fluxo

Regras para o passo 3 do [`SKILL.md`](SKILL.md) ao escrever o `draw.py` (o LLD) ou o `draw_flows.py` (um mapa por fluxo). Cores exatas, tamanhos e o grid moram no `draw.py`; aqui ficam as regras e seus motivos.

## O que é biblioteca e o que é exemplo

- No `draw.py`, tudo até a função `svg()` é a biblioteca: `BRANDS`, `LUCIDE`, `glyph()`, as cores `C`/`DARK`, `box()`, `FLOW`, `arrow()`, `legend()`, `devices()`, `svg()`. Mexa só para acrescentar ícone ou renomear fluxos.
- Depois de `svg()` vem o exemplo (um app de notas): as colunas `A, X1, X2, X3`, as linhas `R1..R4`, a lista `v` e o `open(...v1.svg...)`. É isso que você substitui pelo seu sistema.
- O `draw_flows.py` importa `box`, `arrow` e `svg` do `draw.py` (e com isso redesenha o `v1.svg`, sem mudança). Cada bloco dele é um fluxo do exemplo: substitua pelos seus.

## Layout

- **Leitura da esquerda para a direita, em linhas**, na ordem em que as coisas acontecem. Uma linha por fluxo mantém as setas de cada fluxo curtas e paralelas.
- **Um grid fixo**: coluna `A` = fora, `X1`/`X2` = as partes do seu deployable, `X3` = serviços gerenciados; linhas a ~160 px uma da outra; toda caixa 220×64. O grid alinha as caixas, então as setas saem retas.
- Peças de fora ficam em **grupos tracejados areia** nomeados por quem são (USERS, TEAM, CLIENTS). O seu deployable é uma **área tracejada tingida** nomeada pelo tipo (API SERVICE, WORKER, APP). A plataforma, se houver, é uma moldura tracejada externa com o logo dela.
- Título (22 px, 800) e **uma frase** de subtítulo, no canto superior esquerdo. Escreva o mapa na língua do repo.

## Caixas: três tipos

- `service`: um recurso gerenciado que é seu (banco, fila, bucket). Cor sólida, texto branco.
- `part`: uma peça dentro do seu deployable (um grupo de rotas, um consumer, um handler de cron). A cor do papel a 20%, dentro da área do deployable.
- `api`: uma API externa que você só chama, sem recurso seu. Borda tracejada, posicionada **fora** da área do deployable.

**Uma cor por papel**, para a cor significar a mesma coisa em todo mapa: slate = fora (pessoas, clientes) · indigo = seu deployable · green = arquivos e fonte da verdade · red = banco de dados · orange = fila e assíncrono · teal = IA e busca · purple = job agendado.

Ícones: logos reais do Simple Icons (`brands.json`; para acrescentar um, copie o `path d` dele de simpleicons.org), o resto Lucide (`LUCIDE` no `draw.py`).

## Setas

- Tracejadas e ortogonais. **Uma cor por fluxo** (`FLOW` no `draw.py`; renomeie as chaves para os seus fluxos), a mesma cor na pílula do rótulo e na **legenda** sob o mapa, fora de todo grupo.
- Uma pílula por seta, no segmento mais longo; `at=` desliza ela ao longo da seta, `dy=` levanta ela de cima de uma seta curta.
- Espaço livre é a regra: uma pílula fica só sobre a própria seta, uma seta entra numa caixa pela borda e nunca pelo texto, e cada ponta de seta fica visível. Quando duas coisas se cruzam, mexa no grid.

## Mapas de fluxo

- Só as caixas que o fluxo toca.
- Setas **numeradas** em ordem (`1. …`, `2. …`); dois passos na mesma seta dividem a pílula (`2. draft · 6. saved`).
- Título `Fluxo N · Nome` e uma frase dizendo por que o fluxo tem esse formato.
- Arquivos `flows/N-nome.svg`, um por fluxo, montados no `draw_flows.py` com os mesmos `box()`/`arrow()`.
