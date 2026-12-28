# Stack — Python

Carregado no Step 0 quando existe `pyproject.toml`, `requirements.txt` ou
`pytest.ini`.

---

## Detectar o runner

Ler a configuração antes de escrever qualquer teste — não assumir:

```bash
grep -nE 'pytest|unittest|tool\.(uv|poetry)' pyproject.toml requirements*.txt pytest.ini tox.ini setup.cfg 2>/dev/null
ls -d uv.lock poetry.lock .venv 2>/dev/null
```

| Ambiente | Prefixo |
|---|---|
| `uv.lock` | `uv run pytest` |
| `poetry.lock` | `poetry run pytest` |
| `.venv` sem lock | `.venv/bin/python -m pytest` |
| ambiente já ativo | `python -m pytest` |

Se o pytest não estiver no projeto, **perguntar** antes de adicionar. Se o projeto
já usa `unittest`, seguir com ele: `python -m unittest`.

| Alvo | Argumento |
|---|---|
| Suíte inteira | `-q` |
| Um arquivo | `-q tests/test_pedido.py` |
| Um teste | `-q tests/test_pedido.py::test_recusa_pedido_com_valor_negativo` |

**No loop, rodar sempre o teste isolado.** A suíte inteira só no Step 0 e no fim do
trabalho.

Código de saída 5 do pytest é "nenhum teste coletado": não é verde nem vermelho.
Em projeto novo é esperado no Step 0; no loop, indica nome ou caminho errado.

Convenção de pasta e nome: seguir a que já existe no repo (`tests/` separado vs ao
lado do código). Não introduzir uma segunda convenção.

---

## Asserções

`assert` puro, com o valor exato. Para erro, tipo e mensagem:

```python
with pytest.raises(ValueError, match="valor não pode ser negativo"):
    criar_pedido(valor=-1)
```

`pytest.raises(Exception)` sem `match` passa com qualquer erro, inclusive um typo
no próprio teste.

Casos da mesma regra com dados diferentes: `@pytest.mark.parametrize`, acrescentando
um caso por ciclo, não todos de uma vez.

---

## Fronteiras típicas

Onde mockar, seguindo `mocking.md`:

| Fronteira | Como |
|---|---|
| HTTP externo | fake do cliente injetado |
| Banco | banco de teste real (Docker) ou repositório em memória |
| Tempo | injetar uma função de relógio, não `datetime.now()` inline |
| Aleatoriedade | injetar `random.Random(seed)` |
| Arquivos | fixture `tmp_path` |
| Variável de ambiente | `monkeypatch.setenv` |

`mock.patch("app.modulo.funcao")` em módulo interno é o atalho que gera o teste
acoplado à implementação descrito em `tests.md`. Preferir injeção de dependência por
parâmetro ou construtor, com um `Protocol` descrevendo a interface.

Fixture com `scope="session"` ou `"module"` que guarda estado mutável faz um teste
depender do outro. Usar o escopo padrão, de função.

---

## Tipos

Assinatura com type hints, sem `Any` nem `# type: ignore` para o teste passar — se o
tipo atrapalha, o desenho da interface está estranho, e isso é informação do ciclo.

`ImportError`, `NameError` e erro de sintaxe não são vermelho de TDD. O vermelho tem
que vir de asserção que falha: criar o esqueleto da função primeiro.
