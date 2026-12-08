# Contrato da API — ERP Copilot (rascunho v0.2)

Status: rascunho para validação. Itens marcados com **[DECIDIR]** dependem de conversa entre os dois sócios.

Base: o que já existe neste repositório (`/contas-pagar`, `/contas-receber`), evoluído para um formato estável que o frontend e a IA possam consumir.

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

Campos de origem (padrão Protheus, **[DECIDIR]** confirmar): `E2_FILIAL`, `E2_NUM`, `E2_PARCELA`, `E2_FORNECE`, `E2_NOMFOR`, `E2_EMISSAO`, `E2_VENCREA`, `E2_VALOR`, `E2_SALDO`.

---

## 4. Contas a receber (tabela SE1)

### `GET /api/v1/contas-receber`
Mesmos parâmetros e formato de contas a pagar, trocando `fornecedor` por `cliente`.

Campos de origem **[DECIDIR]**: `E1_FILIAL`, `E1_NUM`, `E1_PARCELA`, `E1_CLIENTE`, `E1_NOMCLI`, `E1_EMISSAO`, `E1_VENCREA`, `E1_VALOR`, `E1_SALDO`.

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

## 8. Pontos em aberto

1. Os nomes dos campos acima batem com o que a base do Protheus devolve?
2. Fonte de dados: continuar lendo direto do SQL Server ou usar REST do Protheus? (hoje: SQL direto)
3. Código de empresa e prefixo das tabelas (hoje fixo em `990`): vem da configuração do cliente.
4. Onde ficam usuários, empresas e permissões: PostgreSQL da plataforma (proposta) ou o ERP?
5. Quem implementa `auth`, `chat` e `resumo`.
6. Versão do contrato: congelar a `v1` antes de começar o frontend, para não quebrar as telas.

## 9. Requisitos de segurança já previstos neste contrato

Autenticação por token, isolamento por empresa e filial, controle de acesso por rota, rate limit, erros sem detalhe interno, auditoria das consultas da IA e transparência sobre uso de IA. Ficam para a fase de produção: HTTPS, política de privacidade, backup, retenção e contratos de tratamento de dados.
