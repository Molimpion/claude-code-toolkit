---
name: arch-maps
description: Desenha os mapas de arquitetura de um sistema a partir de um script (LLD, um mapa por fluxo, HLD, banner do README), renderiza em PNG e confere cada imagem. Use para diagramar uma arquitetura, um fluxo, um sistema ou o banner de um repo, para README, ARCHITECTURE.md, artifact, slide ou doc.
disable-model-invocation: true
argument-hint: "[lld | flows | hld | banner]"
---

<!--
  Adaptado de YudiG12/ganeko-skills — skills/beta/arch-maps
  Licença: MIT (ver THIRD_PARTY_LICENSES/yudig12-ganeko-skills-MIT.txt)
  Ícones: Simple Icons (CC0) e Lucide (ISC, ver THIRD_PARTY_LICENSES/lucide-icons-ISC.txt)
-->

Todo **mapa de arquitetura** sai de um ciclo **script → render → olhar**: Python escreve SVG/HTML, um navegador Chromium headless renderiza PNG em 2x, e você abre cada PNG antes de alguém ver. O script é a fonte da verdade; o PNG é o que aparece em todo lugar.

| Mapa | Para | Script | Saída |
|---|---|---|---|
| **LLD** | tudo o que existe e quem fala com quem | `docs/architecture/draw.py` | `v1.svg` + `v1.png` |
| **Mapa de fluxo** | um fluxo por imagem, setas numeradas em ordem | `docs/architecture/draw_flows.py` | `flows/N-nome.png` |
| **HLD** | a primeira olhada de quem chega (topo do README) | `docs/assets/build.py` | `hld-light.png` |
| **Banner** | o topo do README | `docs/assets/build.py` | `banner.png` |

Requer Python 3 (só biblioteca padrão) e um navegador baseado em Chromium. O `render.sh` procura, nesta ordem, `google-chrome`, `chromium`, `brave-browser` e `microsoft-edge`, e para com erro se não achar nenhum; Firefox não serve. A variável `CHROME` aponta outro binário.

## Passos

1. **Inventário.** Leia o código e os docs e liste as peças do sistema: quem está fora (pessoas, clientes), o que você faz deploy e suas partes, os serviços gerenciados, as APIs externas que você só chama, e os **fluxos** (cada um uma sequência de chamadas). Pronto quando cada peça e fluxo aponta para um arquivo ou config que você leu.

2. **Copie os templates** na primeira vez: `templates/architecture/*` (desta pasta da skill) → `docs/architecture/`, `templates/assets/build.py` → `docs/assets/`. Respeite a convenção de docs que o repo já tiver (ex.: `doc/` em vez de `docs/`). Pronto quando os arquivos estão no lugar e o exemplo ainda renderiza.

3. **Escreva os mapas.** LLD e mapas de fluxo: substitua o bloco de exemplo do `draw.py` (o app de notas, depois da função `svg()`) e os fluxos do `draw_flows.py`, pelas regras de [`LLD.md`](LLD.md). HLD e banner: edite o bloco de CONFIG do `build.py`, por [`README-IMAGES.md`](README-IMAGES.md). Reaproveite `box()`, `arrow()`, `legend()`, `devices()`, `glyph()`. Pronto quando toda peça e fluxo do passo 1 está num mapa.

4. **Renderize** com `docs/architecture/render.sh`. Pronto quando ele sai com 0.

5. **Olhe.** Abra cada PNG. Todo rótulo e seta precisa de espaço livre: uma pílula só sobre a própria seta, uma seta tocando só as suas duas pontas, cada ponta de seta visível. Algo cruzou? Mexa no grid e volte ao passo 4. Pronto quando todo PNG está limpo.

6. **Posicione** os PNGs:
   - **README**: banner → badges → uma frase → `hld-light.png` a 720 px.
   - **ARCHITECTURE.md**: `v1.png` no topo, depois `## Fluxos` com cada `flows/*.png` a 760 px.
   - **Artifact, slide, doc**: os mesmos arquivos PNG como imagens.

   Pronto quando todo lugar mostra o PNG atual. Quando o sistema muda (um serviço novo, um fluxo novo), mude o script, rode os passos 4–6 e atualize todos os lugares na mesma mudança.
