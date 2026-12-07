# Escrevendo um card

```json
{"title": "Idempotency key", "topic": "Sistemas distribuídos", "points": ["…"], "source": "https://…"}
```

- **Um conceito por card**: algo que 2 perguntas curtas e 1 aberta conseguem testar. Um tema amplo ("Kafka") vira 3–5 cards; proponha os títulos e salve os que o usuário escolher.
- **points**: os 3–4 essenciais que uma resposta correta precisa ter, cada um um fato verificável, cobrindo o que é, por que existe e seu principal custo ou limite. Eles são o gabarito e as perguntas curtas saem deles, então cada um precisa se sustentar sozinho; deixe os detalhes de fora.
- **source**: o que o usuário passou (um `lesson.html`, URL, arquivo, PR), lido antes de escrever os pontos. Sem nada, use as docs oficiais ou o paper e registre essa URL.
- **topic**: a área mais ampla, reaproveitando uma de `list` quando servir. As sessões intercalam por tópico.
- **"Ainda não sei isso"**: acrescente `"learn": true`, e o card espera na fila de aprendizado. Depois que o usuário estudar, rode `ready`.
