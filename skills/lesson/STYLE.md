# Estilo da aula

Este é o estilo do autor original, mantido como padrão. Edite para as aulas ficarem com a sua cara.

O visual é um **documento técnico limpo**: página branca, tinta navy, areia como o único destaque quente.

## Arquivo
- Um arquivo HTML: CSS inline, SVG inline, poucas linhas de JS puro para as respostas do Check. Sem build, sem framework. Abre offline e imprime bem (`@media print`: respostas visíveis).
- Fontes do Google Fonts com fallback de sistema, para continuar legível offline: `family=Onest:wght@400;500;600;700&family=Oxanium:wght@600&family=JetBrains+Mono:wght@400;500`.
  - Onest para texto e títulos (h1 700, h2 600, `letter-spacing:-0.03em`, `text-wrap:balance`). Títulos pequenos: h1 `clamp(24px,3.4vw,30px)`, h2 ~20px.
  - Oxanium só para os cabeçalhos de seção: 12px, 600, maiúsculas, `letter-spacing:.08em`.
  - JetBrains Mono para código, números e dados (`tabular-nums`).
- `color-scheme: light` e um fundo explícito no `body`. Claro por padrão; com `--dark`, ver [Tema escuro](#tema-escuro---dark).

## Layout
- Uma coluna de leitura, no máximo 760px, margem lateral de 16px no celular.
- Título + uma frase de promessa, depois as seções da escada, depois Termos, Check, Fontes.
- Cabeçalho de seção = cabeçalho Oxanium com um ícone de 26px num quadrado tingido com a cor da seção (`color-mix` 12%, raio 4px).
- A hierarquia vem de bordas finas de 1px, da cor da seção e da tipografia, nunca de sombras.

## Tokens
| Papel | Valor |
|---|---|
| Fundo / sutil | `#FFFFFF` / `#F5F7F9` |
| Tinta forte / corpo / apagada / sutil | `#1B2632` / `#263444` / `#4A5D72` / `#677A8E` |
| Linha / linha forte | `#E3E8ED` / `#CBD3DB` |
| Destaque areia | fundo `#FCFAF7`, borda `#E6D5C1`, texto `#5B4630` |
| Acento dos Termos | `#5A4BD1` sobre `#ECEAFB` |
| Certo / errado | `#2F8A5B` sobre `#E3F3EA` · `#B83A31` sobre `#FBE6E3` |
| Foco | `#3767A8` |
| Raio | `4px` em tudo |

Cores das seções (ícone e cabeçalho): azul `#3767A8`, âmbar `#B87A12`, roxo `#5A4BD1`, verde `#2F8A5B`, teal `#0E7C86`, areia `#8A6A3F`.

## Componentes
- **Ideia-chave:** a única caixa areia da aula, com o cabeçalho em tinta areia.
- **Termos:** o termo no acento roxo, depois a definição.
- **Check:** cada opção é um botão de largura total com borda de 1px na linha forte; a escolha fica certa/errada e o motivo aparece abaixo.
- **Código:** bloco escuro `#0F161E`, texto `#D9DFE5`.
- **Negrito com parcimônia:** botões e rótulos 500, títulos de UI 500–600; 700 só no título da página.
- Texto só onde o visual não consegue dizer: nada de sobretítulos, legendas ou notas de ajuda que o desenho já deixa óbvios.
- A cor marca o elemento inteiro (fundo tingido, borda completa de 1px, texto ou ícone colorido), nunca um único lado colorido.

## Diagramas
- SVG inline, desenhado para o exemplo desta aula (os nomes e valores dele), rótulos dentro das caixas, setas que nunca cruzam uma caixa.
- Azul `#3767A8` = requisição/dado saindo, areia `#C9A96E` = resultado voltando, vermelho `#B83A31` = ataque/erro. O mesmo significado em todo diagrama.
- Logos reais (path do Simple Icons inline, cor da marca) quando o assunto é um produto; ícones pequenos do Lucide para ideias genéricas.

## Tema escuro (`--dark`)
Mesmo layout, tipografia, componentes e significado das cores; só os valores mudam. Escuro só na tela: `<meta name="color-scheme" content="dark">`, `color-scheme: dark`, fundo explícito no `body`, sem alternar por `prefers-color-scheme`. A impressão continua clara (`@media print` restaura os tokens claros), então ponha toda cor numa custom property CSS e use `var(--…)` no CSS e no SVG.

| Papel | Valor |
|---|---|
| Fundo / sutil / elevado | `#0F161E` / `#16202B` / `#1D2936` |
| Tinta forte / corpo / apagada / sutil | `#EEF2F6` / `#D3DBE3` / `#9AAABB` / `#7D8FA2` |
| Linha / linha forte | `#243140` / `#34465A` |
| Destaque areia | fundo `#221C14`, borda `#5C4A33`, texto `#E6D3B8` |
| Acento dos Termos | `#A99FF5` sobre `#231F45` |
| Certo / errado | `#5BC48C` sobre `#12301F` · `#F0857B` sobre `#3A1714` |
| Foco | `#7FA8E6` |

Cores das seções: azul `#6F9BE0`, âmbar `#E0A63C`, roxo `#A99FF5`, verde `#5BC48C`, teal `#3CBAC4`, areia `#C9A26E`. Todo par de texto passa no WCAG AA (4.5:1) sobre o fundo e o sutil.

- Tinta do quadrado do ícone de seção: `color-mix` 18% (12% fica apagado demais no escuro).
- Hover e superfícies aninhadas usam o elevado; continua sem sombras nem brilhos.
- **Código:** bloco `#0A0F14` com borda de 1px na cor da linha (mais escuro que a página, então a borda o delimita), texto `#D9DFE5`.
- **Diagramas:** caixas preenchidas com o sutil e contorno na linha forte, rótulos na tinta do corpo, nunca caixas brancas. Dado saindo `#6F9BE0`, resultado voltando `#C9A96E`, erro `#F0857B`.
- **Nenhum hex claro no SVG.** Todo `fill`/`stroke` em texto, linhas, setas e caixas é um `var(--…)` (ex.: `fill="var(--ink)"`), nunca um valor da tabela clara: texto `#1B2632` ou `#263444` some na página escura. Só o desenho *de* uma tela ou pixel (um app branco, um pixel aceso) pode usar cor fixa, e o rótulo dele continua com `var(--ink)`. Antes de terminar, procure nos SVGs os hex da tabela clara e corrija cada ocorrência.
- **Logos:** cor da marca só se tiver contraste sobre o sutil (≥ 3:1); marcas escuras (GitHub, Vercel, Next.js, Apple…) usam a tinta forte.
