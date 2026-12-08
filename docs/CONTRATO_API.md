# Contrato da API

Pedro, montei esse rascunho em cima do que você já fez (`/contas-pagar` e `/contas-receber`) pra eu conseguir começar o frontend sem ficar esperando o backend. Onde estiver **[confirmar]**, é coisa que só você sabe, tipo o nome dos campos na sua base do Protheus. Muda o que achar que tá errado.

---

## 1. Convenções

| Item | Regra |
|---|---|
| Prefixo | `/api/v1` |
| Formato | JSON, UTF-8 |
| Campos | `snake_case`, em português |
| Datas | ISO 8601: `2026-12-08` (Protheus guarda `AAAAMMDD`; a API converte) |
| Valores | número decimal em BRL (`1523.40`), nunca string |
| Autenticação | `Authorization: Bearer <token>` em todas as rotas, exceto o login |
| Empresa | vem do token (isolamento entre clientes); não é parâmetro livre |
| Filial | parâmetro opcional `filial`; sem ele, vale o que o usuário tem permissão |
| Registros apagados | a API ignora `D_E_L_E_T_ <> ' '` |

### Paginação
`?page=1&page_size=50` (padrão 50, máximo 200). Toda lista retorna:

```json
{ "dados": [], "paginacao": { "page": 1, "page_size": 50, "total": 132 } }
```

### Erros (formato único)
```json
{ "erro": { "codigo": "ERP_INDISPONIVEL", "mensagem": "Não foi possível consultar o ERP.", "detalhe": null } }
```

| HTTP | Código | Quando |
|---|---|---|
| 400 | `PARAMETRO_INVALIDO` | filtro ou data inválida |
| 401 | `NAO_AUTENTICADO` | token ausente ou expirado |
| 403 | `SEM_PERMISSAO` | filial ou rota fora da permissão |
| 429 | `LIMITE_EXCEDIDO` | rate limit |
| 503 | `ERP_INDISPONIVEL` | falha ao consultar o banco do Protheus |

Detalhes técnicos (SQL, stack trace) nunca vão na resposta; só no log.

---

## 2. Autenticação

### `POST /api/v1/auth/login`
```json
{ "email": "usuario@empresa.com", "senha": "********" }
```
Resposta `200`:
```json
{ "token": "eyJ...", "expira_em": "2026-12-08T12:00:00-03:00", "usuario": { "id": 1, "nome": "Maria", "empresa_id": 10, "filiais": ["01", "02"] } }
```

---

## 3. Contas a pagar (tabela SE2)

### `GET /api/v1/contas-pagar`

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `filial` | string | filial do Protheus (ex.: `01`) |
| `vencimento_de` / `vencimento_ate` | data | intervalo de vencimento |
| `status` | `aberto` / `vencido` / `pago` | derivado, ver regras abaixo |
| `fornecedor` | string | código ou parte do nome |
| `page`, `page_size` | int | paginação |

Resposta `200`:
```json
{
"dados": [
{ "filial": "01", "titulo": "000123", "parcela": "A", "fornecedor_codigo": "000045", "fornecedor_nome": "FORNECEDOR EXEMPLO LTDA", "emissao": "2026-11-20", "vencimento": "2026-12-10", "valor": 1523.40, "saldo": 1523.40, "status": "aberto" }
],
"paginacao": { "page": 1, "page_size": 50, "total": 1 }
}
```

Campos de origem (usei o padrão do Protheus, **[confirmar]** se bate com a sua base): `E2_FILIAL`, `E2_NUM`, `E2_PARCELA`, `E2_FORNECE`, `E2_NOMFOR`, `E2_EMISSAO`, `E2_VENCREA`, `E2_VALOR`, `E2_SALDO`.

---

## 4. Contas a receber (tabela SE1)

### `GET /api/v1/contas-receber`
Mesmos parâmetros e formato de contas a pagar, trocando `fornecedor` por `cliente`.

Campos de origem (mesma coisa, **[confirmar]**): `E1_FILIAL`, `E1_NUM`, `E1_PARCELA`, `E1_CLIENTE`, `E1_NOMCLI`, `E1_EMISSAO`, `E1_VENCREA`, `E1_VALOR`, `E1_SALDO`.

### Regra de `status` (vale para pagar e receber)
- `pago`: saldo = 0
- `vencido`: saldo > 0 e vencimento anterior a hoje
- `aberto`: saldo > 0 e vencimento hoje ou futuro

---

## 5. Resumos (alimentam dashboard e IA)

### `GET /api/v1/resumo/financeiro?vencimento_de=&vencimento_ate=&filial=`
```json
{
"periodo": { "de": "2026-12-01", "ate": "2026-12-31" },
"a_pagar": { "total": 48200.00, "vencido": 3200.00, "quantidade": 37 },
"a_receber": { "total": 91500.00, "vencido": 12800.00, "quantidade": 54 },
"saldo_previsto": 43300.00
}
```

### `GET /api/v1/resumo/inadimplencia?filial=`
Retorna o total vencido a receber, por faixa de atraso (1-30, 31-60, 61-90, +90 dias) e os 10 maiores clientes em atraso.

---

## 6. Relatórios

### Fluxo obrigatório: consultar primeiro, exportar depois
1. O cliente escolhe o que quer ver (contas a pagar **ou** a receber) e os filtros.
2. O frontend chama a rota de consulta (seções 3 ou 4) e mostra o resultado na tela.
3. Só então o cliente pede a planilha, e ela sai com **os mesmos filtros** da consulta.

Nenhuma rota busca as duas tabelas de uma vez, e não existe relatório "completo" por padrão.

### `POST /api/v1/relatorios/excel`
```json
{ "tipo": "contas_pagar", "filtros": { "vencimento_de": "2026-12-01", "vencimento_ate": "2026-12-07", "filial": "01" } }
```
`tipo`: `contas_pagar` ou `contas_receber` (um por vez). Filtros de período são obrigatórios, para não exportar a tabela inteira.

Resposta `200`: arquivo `.xlsx` (`Content-Disposition: attachment; filename="Contas_a_Pagar_20261208.xlsx"`).

---

## 7. Chat com IA

### `POST /api/v1/chat`
```json
{ "conversa_id": null, "mensagem": "Quais contas tenho a pagar esta semana?" }
```
Resposta `200`:
```json
{ "conversa_id": "c_8f2a", "resposta": "Você tem 7 contas a pagar esta semana, somando R$ 12.340,00.", "dados": null, "arquivos": [ { "nome": "Contas_a_Pagar_20261208.xlsx", "url": "/api/v1/arquivos/a_91bc" } ] }
```

Regras:
- A IA só consulta o ERP chamando as rotas das seções 3 a 6 (tool calling). Ela nunca recebe SQL livre nem acesso direto ao banco.
- Toda pergunta respondida gera um registro de auditoria: usuário, empresa, pergunta, rotas chamadas, data e hora.
- Resposta gerada por IA é identificada como tal na interface.

Complementares: `GET /api/v1/conversas` (histórico) e `GET /api/v1/arquivos/{id}` (download).

---

## 8. O que eu preciso que você me diga

1. Os nomes dos campos acima batem com o que a sua base devolve?
2. Você quer continuar lendo direto do SQL Server ou usar o REST do Protheus? Hoje tá direto no SQL.
3. O código da empresa (hoje fixo em `990`) a gente tira do código e passa pra configuração do cliente?
4. Usuários, empresas e permissões: eu proponho guardar no PostgreSQL da plataforma, não no ERP. Faz sentido pra você?
5. Divisão: sugiro você ficar com as consultas SQL e a planilha, e eu pegar login, chat e IA. O que acha?
6. Vamos fechar a v1 desse contrato antes de eu começar as telas, pra não quebrar nada depois.

## 9. Segurança

Já deixei no contrato: login com token, cada empresa vê só os próprios dados, permissão por rota, limite de requisições, erro sem detalhe interno e registro das perguntas feitas à IA. Fica pra depois, quando for pra produção: HTTPS, política de privacidade, backup e retenção de dados.
