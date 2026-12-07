# HLD e banner

Regras para o passo 3 do [`SKILL.md`](SKILL.md) ao escrever as imagens do README no `docs/assets/build.py`. Mude o bloco de CONFIG (as constantes em maiúsculas, de `NAME` a `TILES`); o código de layout abaixo dele raramente precisa ser tocado. As duas páginas também renderizam escuras com `?theme=dark`. O script imprime a altura do banner (300, ou 364 com rodapé), que o `render.sh` lê.

## CONFIG

| Campo | Formato |
|---|---|
| `NAME` | título do banner |
| `TAGLINE` | subtítulo em 2 linhas, separadas por `<br>` |
| `STACK` | lista de chips da stack |
| `STACK_LOGO` | uma chave do `brands.json` mostrada antes dos chips, ou `None` |
| `INPUTS` | lista de `(ícone, cor, rótulo)`, as entradas à direita do banner |
| `CORE` | `(ícone, cor, nome, linha)`, o bloco areia que recebe as entradas |
| `CLIENT` | `(ícone, cor, nome, selo)`, a caixa à direita do `CORE`, ou `None` |
| `FOOTER` | `None`, ou `dict(avatar="avatar.jpg", by="Seu Nome", about="o que você faz", stat="…")` |
| `PLATFORM` | `(ícone, cor, nome)` da moldura da plataforma no HLD |
| `LEFT` | `(rótulo do notebook, rótulo do celular)` no HLD |
| `TILES` | lista de `(x, y, ícone, cor, nome)`, os blocos do HLD |

## HLD (1200×500)

A primeira olhada de quem nunca viu o projeto: do que ele é feito, nada mais.

- Fundo branco. Dispositivos ilustrados à esquerda (notebook, celular), rotulados por quem os usa (`LEFT`).
- Uma moldura tracejada da plataforma com logo ou ícone (`PLATFORM`).
- **4–6 blocos** (`TILES`), cada um com 104 px, a cor do papel a 12% com um ícone colorido de 50 px, as mesmas cores de papel do LLD.
- Setas cinza sólidas e ortogonais, sem rótulo. Mover um bloco obriga a redesenhar os `path` das setas dele: são o grupo `<g ... marker-end="url(#a)">` no HTML do HLD, dentro do `build.py`.

## Banner (1280×300, ou 364 com rodapé)

- Um título enorme (`NAME`), um subtítulo de duas linhas (`TAGLINE`), chips da stack (`STACK`, logo opcional `STACK_LOGO`).
- À direita, as entradas (`INPUTS`) ligadas por curvas a um bloco areia (`CORE`) e, opcionalmente, o cliente que o usa (`CLIENT`).
- Rodapé opcional (`FOOTER`): avatar, "Um projeto de …", uma bio de uma linha e um número. Deixe `None` para não ter rodapé.
