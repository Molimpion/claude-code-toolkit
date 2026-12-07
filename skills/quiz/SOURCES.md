# O que perguntar sobre um pull request

Leia no passo 2 do [`SKILL.md`](SKILL.md) quando a fonte é um PR. Pergunte sobre o **sistema** que o diff muda, não só sobre as linhas dele.

- **Decisões e trade-offs**: por que desse jeito, qual a alternativa, o que se perde.
- **Falhas**: uma dependência fora do ar, falhar no meio, rodar duas vezes, chegar fora de ordem.
- **Números e limites**: de onde vem cada constante, timeout, tamanho ou limite.
- **Consistência e concorrência**: a fonte da verdade, o que pode divergir e por quanto tempo, duas operações ao mesmo tempo.
- **Impacto**: quem é afetado, o que pode quebrar fora do diff.

Gaste as perguntas em decisões; renomeação, tradução e formatação não carregam nenhuma.

Comentários de review: `gh api repos/{owner}/{repo}/pulls/<n>/comments`.
