# Contrato da API

**Versão:** 0.2 (rascunho) · **Atualizado em:** 16/12/2026

Pedro, atualizei o contrato com o que as telas novas precisam: **fluxo de caixa** (seção 6) e a **resposta da IA em blocos** (seção 8). Também detalhei a inadimplência, que estava só em texto, e acrescentei natureza, prefixo e tipo nos títulos. Onde estiver **[confirmar]**, é coisa que só você sabe, tipo nome de campo ou regra da sua base. Muda o que achar que tá errado. As perguntas estão todas juntas na seção 11.

A ideia é a gente trabalhar em paralelo: eu faço o front e a IA em cima de dados de exemplo **no formato deste arquivo**, e você faz as consultas seguindo o mesmo formato. Quando uma rota sua ficar pronta, eu troco o exemplo pela rota de verdade.

### O que mudou da 0.1 para a 0.2
- Títulos (seções 3 e 4) ganharam `prefixo`, `tipo`, `natureza_codigo` e `natureza_descricao`.
- Regras de `status` agora dizem qual "hoje" vale (fuso de São Paulo) e qual vencimento (o real).
- `GET /resumo/inadimplencia` ganhou o JSON de resposta (seção 5).
- **Novo:** fluxo de caixa, com saldo bancário, projeção, lançamentos e resumo por natureza (seção 6).
- **Novo:** resposta do chat em blocos tipados, com fontes (seção 8).
- **Novo:** `GET /saude`, regras de versão e critérios de aceite (seções 9 e 10).

---

## 1. Convenções

| Item | Regra |
|---|---|
| Prefixo | `/api/v1` |
| Formato | JSON, UTF-8 |
| Campos | `snake_case`, em português |
| Datas | ISO 8601: `2026-12-08` (Protheus guarda `AAAAMMDD`; a API converte). Data e hora sempre com fuso: `2026-12-16T00:40:00-03:00` |
| "Hoje" | Data no fuso `America/Sao_Paulo`, calculada no servidor. Nunca a data do navegador |
| Valores | Número decimal em BRL com no máximo 2 casas (`1523.40`), nunca string. No backend, calcular com `Decimal`, não `float` |
| Valores negativos | Saídas aparecem como número positivo no campo `saidas`. Sinal negativo só em saldo e em variação |
| Autenticação | `Authorization: Bearer <token>` em todas as rotas, exceto login e `/saude` |
| Empresa | Vem do token (isolamento entre clientes); não é parâmetro livre |
| Filial | Parâmetro opcional `filial`; sem ele, vale o que o usuário tem permissão |
| Registros apagados | A API ignora `D_E_L_E_T_ <> ' '` |
| Período | Toda rota com período exige `de` e `ate` (ou `vencimento_de` e `vencimento_ate`). Intervalo máximo: 366 dias |
| Lista vazia | Retorna `200` com `dados: []` ou totais zerados. Nunca `404` por falta de resultado |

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
| 400 | `PARAMETRO_INVALIDO` | Filtro ou data inválida, período acima do máximo |
| 401 | `NAO_AUTENTICADO` | Token ausente ou expirado |
| 403 | `SEM_PERMISSAO` | Filial ou rota fora da permissão |
| 429 | `LIMITE_EXCEDIDO` | Rate limit (com cabeçalho `Retry-After`) |
| 503 | `ERP_INDISPONIVEL` | Falha ao consultar o banco do Protheus |
| 504 | `ERP_LENTO` | Consulta passou do tempo limite (padrão 30 s) |

Detalhes técnicos (SQL, stack trace, nome de tabela física) nunca vão na resposta; só no log, com um `id_requisicao` que também vai no cabeçalho `X-Request-Id` da resposta, pra gente achar o erro no log.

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
| `filial` | string | Filial do Protheus (ex.: `01`) |
| `vencimento_de` / `vencimento_ate` | data | Intervalo de vencimento real. Obrigatório |
| `status` | `aberto` / `vencido` / `pago` | Derivado, ver regras na seção 4 |
| `fornecedor` | string | Código ou parte do nome |
| `natureza` | string | Código da natureza (ex.: `2.01`) |
| `page`, `page_size` | int | Paginação |

Resposta `200`:
```json
{
  "dados": [
    {
      "filial": "01",
      "prefixo": "NF",
      "titulo": "000123",
      "parcela": "A",
      "tipo": "NF",
      "fornecedor_codigo": "000045",
      "fornecedor_loja": "01",
      "fornecedor_nome": "FORNECEDOR EXEMPLO LTDA",
      "natureza_codigo": "2.01",
      "natureza_descricao": "Fornecedores",
      "emissao": "2026-11-20",
      "vencimento": "2026-12-10",
      "valor": 1523.40,
      "saldo": 1523.40,
      "status": "aberto"
    }
  ],
  "paginacao": { "page": 1, "page_size": 50, "total": 1 }
}
```

Campos de origem (padrão do Protheus, **[confirmar]** se bate com a sua base): `E2_FILIAL`, `E2_PREFIXO`, `E2_NUM`, `E2_PARCELA`, `E2_TIPO`, `E2_FORNECE`, `E2_LOJA`, `E2_NOMFOR`, `E2_NATUREZ` (descrição em `SED.ED_DESCRIC`), `E2_EMISSAO`, `E2_VENCREA`, `E2_VALOR`, `E2_SALDO`.

O título é único pela combinação **filial + prefixo + número + parcela + tipo** (+ fornecedor e loja no pagar). Só o número repete entre prefixos, por isso o prefixo e o tipo entraram.

---

## 4. Contas a receber (tabela SE1)

### `GET /api/v1/contas-receber`
Mesmos parâmetros e formato de contas a pagar, trocando `fornecedor` por `cliente` (`cliente_codigo`, `cliente_loja`, `cliente_nome`).

Campos de origem (**[confirmar]**): `E1_FILIAL`, `E1_PREFIXO`, `E1_NUM`, `E1_PARCELA`, `E1_TIPO`, `E1_CLIENTE`, `E1_LOJA`, `E1_NOMCLI`, `E1_NATUREZ`, `E1_EMISSAO`, `E1_VENCREA`, `E1_VALOR`, `E1_SALDO`.

### Regra de `status` (vale para pagar e receber)
- `pago`: saldo = 0
- `vencido`: saldo > 0 e vencimento real (`*_VENCREA`) anterior a hoje
- `aberto`: saldo > 0 e vencimento real hoje ou futuro

### Tipos de título que não entram nas somas
Abatimentos e impostos gerados (tipos `AB-`, `IR-`, `PI-`, `CF-`, `CS-`, `IN-`) e adiantamentos (`PA`, `RA`, `NCC`, `NDF`) distorcem totais e o fluxo. **[confirmar]** quais tipos a sua base usa e quais devem ficar de fora. A lista vira configuração, não código fixo.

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
Regra: `saldo_previsto = a_receber.total − a_pagar.total`. `total` soma o `saldo` dos títulos do período (não o valor original), incluindo os vencidos.

### `GET /api/v1/resumo/inadimplencia?filial=`
```json
{
  "data_base": "2026-12-16",
  "total": 12800.00,
  "faixas": [
    { "faixa": "1-30", "valor": 4200.00, "quantidade": 7 },
    { "faixa": "31-60", "valor": 3600.00, "quantidade": 5 },
    { "faixa": "61-90", "valor": 2900.00, "quantidade": 4 },
    { "faixa": "+90", "valor": 2100.00, "quantidade": 2 }
  ],
  "maiores_clientes": [
    { "cliente_codigo": "000012", "cliente_nome": "CLIENTE EXEMPLO S.A.", "valor": 3900.00, "quantidade": 4 }
  ]
}
```
Regras: dias de atraso = `data_base − vencimento real`. As faixas sempre vêm as 4, na ordem acima, mesmo com valor zero. `maiores_clientes` traz até 10, do maior para o menor. A soma das faixas é igual a `total`.

---

## 6. Fluxo de caixa

Alimenta a aba Fluxo de caixa e as respostas da IA sobre caixa. Previsto = saldo bancário de hoje + títulos em aberto a receber − títulos em aberto a pagar, pela data de vencimento real.

### `GET /api/v1/fluxo-caixa/saldo-atual?filial=`
```json
{
  "data": "2026-12-16",
  "total": 150000.00,
  "contas": [
    { "banco": "341", "agencia": "1234", "conta": "56789-0", "nome": "ITAU CC", "saldo": 98000.00, "data_saldo": "2026-12-15" }
  ]
}
```
Campos de origem (**[confirmar]**): tabela `SE8` (`E8_BANCO`, `E8_AGENCIA`, `E8_CONTA`, `E8_DTSALAT`, `E8_SALATUA`), pegando o registro mais recente de cada conta, com nome da conta em `SA6`. Se a sua base não usar SE8, me avisa: a alternativa é somar a movimentação bancária (`SE5`).

`data_saldo` existe porque o saldo de banco costuma estar com um dia de atraso. A tela mostra isso quando a data for anterior a hoje.

### `GET /api/v1/fluxo-caixa/projecao?de=&ate=&filial=&agrupar=dia&incluir_vencidos=false`

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `de` / `ate` | data | Obrigatórios. `de` não pode ser anterior a hoje. Máximo 180 dias |
| `agrupar` | `dia` / `semana` / `mes` | Padrão `dia`. Semana começa na segunda |
| `incluir_vencidos` | boolean | Padrão `false`. Se `true`, títulos já vencidos entram no primeiro ponto da série |
| `filial` | string | Opcional |

Resposta `200` (série resumida no exemplo; a real tem um ponto por dia):
```json
{
  "periodo": { "de": "2026-12-16", "ate": "2027-01-15" },
  "agrupamento": "dia",
  "saldo_inicial": 150000.00,
  "serie": [
    { "data": "2026-12-16", "entradas": 18400.00, "saidas": 0.00, "saldo": 168400.00 },
    { "data": "2026-12-17", "entradas": 0.00, "saidas": 22000.00, "saldo": 146400.00 }
  ],
  "resumo": {
    "entradas": 330000.00,
    "saidas": 345000.00,
    "saldo_final": 135000.00,
    "menor_saldo": { "valor": -10000.00, "data": "2026-12-31" },
    "dias_negativos": ["2026-12-31", "2027-01-01"]
  },
  "dados_ate": "2026-12-16T00:40:00-03:00"
}
```
Regras:
- `serie` tem **um ponto por dia (ou semana, ou mês) do período, sem buracos**. Dia sem movimento vem com `entradas` e `saidas` zerados.
- `saldo` de cada ponto = saldo do ponto anterior (ou `saldo_inicial`) + `entradas` − `saidas`.
- `resumo.saldo_final` = último `saldo` da série = `saldo_inicial + resumo.entradas − resumo.saidas`.
- `menor_saldo` é o menor `saldo` da série; em empate, a data mais cedo.
- `saldo_inicial` = `total` de `/fluxo-caixa/saldo-atual` para a mesma filial.
- `dados_ate` é o momento da leitura no ERP. A tela e a IA mostram isso ("dados de 16/12, 00:40").

### `GET /api/v1/fluxo-caixa/lancamentos?de=&ate=&filial=&page=&page_size=`
Lista única de títulos em aberto a pagar e a receber, ordenada por vencimento real e depois por valor (do maior para o menor). Alimenta "Próximos lançamentos".
```json
{
  "dados": [
    { "data": "2026-12-18", "lado": "receber", "filial": "01", "prefixo": "NF", "titulo": "000981", "parcela": "", "tipo": "NF", "participante_nome": "CLIENTE EXEMPLO S.A.", "natureza_codigo": "1.01", "natureza_descricao": "Venda de produtos", "valor": 18400.00, "status": "aberto" }
  ],
  "paginacao": { "page": 1, "page_size": 50, "total": 23 }
}
```
`lado`: `receber` ou `pagar`. `valor` é sempre positivo; o lado diz se entra ou sai.

> Essa é a única rota que lê SE1 e SE2 juntas. A regra "uma tabela por vez" da seção 7 vale só para **relatórios e exportação**.

### `GET /api/v1/fluxo-caixa/por-natureza?de=&ate=&filial=`
Totais previstos do período por natureza. Alimenta a explicação da IA ("para onde vai o dinheiro"). Exemplo resumido, com uma natureza de cada lado:
```json
{
  "periodo": { "de": "2026-12-16", "ate": "2027-01-15" },
  "entradas": [ { "natureza_codigo": "1.01", "natureza_descricao": "Venda de produtos", "valor": 248000.00 } ],
  "saidas": [ { "natureza_codigo": "2.02", "natureza_descricao": "Folha de pagamento", "valor": 96000.00 } ]
}
```
Regra: soma de `entradas` = `projecao.resumo.entradas`; soma de `saidas` = `projecao.resumo.saidas`, para o mesmo período e filial. Título sem natureza entra como `natureza_codigo: null`, `natureza_descricao: "Sem natureza"`.

---

## 7. Relatórios

### Fluxo obrigatório: consultar primeiro, exportar depois
1. O cliente escolhe o que quer ver (contas a pagar **ou** a receber) e os filtros.
2. O frontend chama a rota de consulta (seções 3 ou 4) e mostra o resultado na tela.
3. Só então o cliente pede a planilha, e ela sai com **os mesmos filtros** da consulta.

Nenhuma rota de relatório busca as duas tabelas de uma vez, e não existe relatório "completo" por padrão.

### `POST /api/v1/relatorios/excel`
```json
{ "tipo": "contas_pagar", "filtros": { "vencimento_de": "2026-12-01", "vencimento_ate": "2026-12-07", "filial": "01" } }
```
`tipo`: `contas_pagar`, `contas_receber` ou `fluxo_caixa` (um por vez). Filtros de período são obrigatórios, para não exportar a tabela inteira. Limite: 50.000 linhas; acima disso, `400 PARAMETRO_INVALIDO` pedindo para reduzir o período.

Resposta `200`: arquivo `.xlsx` (`Content-Disposition: attachment; filename="Contas_a_Pagar_20261208.xlsx"`).

---

## 8. Chat com IA

### `POST /api/v1/chat`
```json
{ "conversa_id": null, "mensagem": "Como está meu fluxo de caixa para os próximos 30 dias?", "contexto": { "tela": "copilot", "filial": null } }
```
`contexto` é opcional: diz de qual tela veio a pergunta, pra IA saber do que a pessoa está falando.

Resposta `200` (exemplo resumido; o gráfico real traz todos os pontos):
```json
{
  "conversa_id": "c_8f2a",
  "mensagem_id": "m_31c0",
  "gerado_em": "2026-12-16T00:41:12-03:00",
  "dados_ate": "2026-12-16T00:40:00-03:00",
  "blocos": [
    { "tipo": "texto", "conteudo": "O caixa fecha os 30 dias no positivo, mas fica **negativo em 31/12**.", "destaque": true },
    { "tipo": "metricas", "itens": [
      { "rotulo": "Disponibilidade atual", "valor": 150000.00, "formato": "brl", "tom": "neutro", "fonte": 3 },
      { "rotulo": "Recebimentos previstos", "valor": 330000.00, "formato": "brl", "tom": "positivo", "fonte": 1 },
      { "rotulo": "Pagamentos previstos", "valor": 345000.00, "formato": "brl", "tom": "negativo", "fonte": 2 },
      { "rotulo": "Saldo projetado em 15/01", "valor": 135000.00, "formato": "brl", "tom": "neutro", "fonte": 4 }
    ]},
    { "tipo": "grafico", "grafico": "linha", "titulo": "Saldo projetado", "formato": "brl", "series": [
      { "nome": "Saldo", "pontos": [ { "x": "2026-12-16", "y": 150000.00 }, { "x": "2026-12-31", "y": -10000.00 } ] }
    ], "destaques": [ { "x": "2026-12-31", "rotulo": "−R$ 10.000", "tom": "negativo" } ], "fonte": 4 },
    { "tipo": "alerta", "nivel": "risco", "titulo": "Risco: saldo negativo de R$ 10.000 em 31/12", "conteudo": "Entre 30/12 e 02/01 vencem R$ 52.000 de folha e R$ 38.000 de fornecedores." },
    { "tipo": "sugestoes", "itens": [
      { "titulo": "Renegociar ou adiar R$ 15.000 de fornecedores de 31/12 para 05/01", "detalhe": "Resolve o negativo e deixa R$ 5.000 de folga." }
    ]},
    { "tipo": "acoes", "itens": [
      { "rotulo": "Ver fluxo de caixa completo", "acao": "abrir_tela", "alvo": "fluxo_caixa", "parametros": { "de": "2026-12-16", "ate": "2027-01-15" }, "principal": true },
      { "rotulo": "Exportar Excel", "acao": "exportar", "alvo": "fluxo_caixa", "parametros": { "de": "2026-12-16", "ate": "2027-01-15" } }
    ]}
  ],
  "fontes": [
    { "id": 1, "descricao": "Títulos a receber (SE1)", "rota": "/api/v1/contas-receber", "parametros": { "vencimento_de": "2026-12-16", "vencimento_ate": "2027-01-15" } },
    { "id": 2, "descricao": "Títulos a pagar (SE2)", "rota": "/api/v1/contas-pagar", "parametros": { "vencimento_de": "2026-12-16", "vencimento_ate": "2027-01-15" } },
    { "id": 3, "descricao": "Saldos bancários (SE8)", "rota": "/api/v1/fluxo-caixa/saldo-atual", "parametros": {} },
    { "id": 4, "descricao": "Projeção do fluxo de caixa", "rota": "/api/v1/fluxo-caixa/projecao", "parametros": { "de": "2026-12-16", "ate": "2027-01-15" } }
  ],
  "perguntas_sugeridas": [ "E se eu adiar os fornecedores?", "Quais títulos vencem em 31/12?" ]
}
```

### Tipos de bloco (v1)

| `tipo` | Campos | Para quê |
|---|---|---|
| `texto` | `conteudo` (só `**negrito**`), `destaque` (bool) | Frase principal ou explicação |
| `metricas` | `itens[]`: `rotulo`, `valor`, `formato` (`brl` / `numero` / `percentual`), `tom` (`neutro` / `positivo` / `negativo`), `fonte` | Números-chave |
| `grafico` | `grafico` (`linha` / `barras` / `cascata`), `titulo`, `formato`, `series[]` (`nome`, `pontos[]` com `x` e `y`), `destaques[]`, `fonte` | Gráfico simples |
| `tabela` | `colunas[]` (`chave`, `rotulo`, `formato`), `linhas[]`, `fonte` | Até 20 linhas; mais que isso vira arquivo |
| `alerta` | `nivel` (`info` / `atencao` / `risco`), `titulo`, `conteudo` | Risco ou aviso |
| `sugestoes` | `itens[]`: `titulo`, `detalhe` | O que a IA recomenda fazer |
| `acoes` | `itens[]`: `rotulo`, `acao` (`abrir_tela` / `exportar` / `perguntar`), `alvo`, `parametros`, `principal` | Botões |
| `arquivo` | `nome`, `url`, `tamanho_bytes`, `linhas` | Planilha gerada |

### Regras do chat
- **Números só de ferramenta.** Todo valor em `metricas`, `grafico` e `tabela` vem do resultado de uma rota das seções 3 a 6, chamada pela IA via tool calling, e aponta a `fonte`. O backend recusa bloco numérico sem `fonte` válida. A IA nunca recebe SQL livre nem acesso direto ao banco.
- **Somente leitura na v1.** Nenhuma `acao` grava no ERP. Sugestões são texto; quem decide e executa é a pessoa, no Protheus.
- **Compatível pra frente.** O front ignora tipo de bloco que não conhece, e campo novo não quebra nada.
- **Sem dado, sem chute.** Se a rota falhar, a IA responde com um bloco `alerta` de nível `atencao` dizendo o que não conseguiu consultar, em vez de estimar.
- **Auditoria.** Toda pergunta gera um registro: usuário, empresa, pergunta, rotas chamadas com parâmetros, `mensagem_id`, data e hora.
- **Identificação.** Resposta gerada por IA é identificada como tal na interface, com `dados_ate`.
- **Tempo.** A resposta pode demorar. Na v1, a chamada espera até 60 s; streaming por SSE fica para a v1.1, com o mesmo formato de blocos.

Complementares: `GET /api/v1/conversas` (histórico) e `GET /api/v1/arquivos/{id}` (download, link válido por 24 h).

---

## 9. Saúde e versão

### `GET /api/v1/saude` (sem autenticação)
```json
{ "status": "ok", "versao_api": "0.2.0", "erp": "ok" }
```
`erp`: `ok` ou `indisponivel`. Serve para a tela avisar "ERP fora do ar" antes de a pessoa tentar consultar.

### Regras de versão
- Acrescentar campo, rota ou tipo de bloco: pode, sem mudar a versão principal.
- Renomear, remover ou mudar o tipo de um campo: só numa `/api/v2`, e a v1 continua no ar por um tempo combinado.
- Toda mudança neste arquivo entra na lista "O que mudou" lá em cima.

---

## 10. Critérios de aceite (o que a gente testa em cada rota)

Antes de dizer que uma rota tá pronta, ela precisa passar nisto. Eu vou escrever testes automáticos com esses mesmos critérios, rodando contra os dados de exemplo e contra a sua API.

- **Formato:** a resposta tem exatamente os campos e tipos deste arquivo. Valores com até 2 casas, datas ISO.
- **Período vazio:** devolve `200` com zeros ou lista vazia.
- **Erros:** filial sem permissão → `403`; data inválida → `400`; banco fora → `503`, sempre no formato único e sem SQL na mensagem.
- **Fechamento das contas:**
  - Resumo: `saldo_previsto = a_receber.total − a_pagar.total`.
  - Inadimplência: soma das faixas = `total`.
  - Projeção: cada `saldo` = anterior + `entradas` − `saidas`, e `saldo_final = saldo_inicial + entradas − saidas`. Série sem buracos.
  - Por natureza: soma das naturezas = entradas e saídas da projeção, no mesmo período.
- **Conferência com o Protheus:** pra uma filial e um período escolhidos, os totais batem com a consulta equivalente no próprio Protheus (por exemplo, o relatório de títulos a pagar e a receber). Essa conferência é manual e quem faz é você, que conhece a base.
- **Desempenho:** até 2 s para listas paginadas e 5 s para projeção de 180 dias, com a base de teste.
- **Isolamento:** um token da empresa A nunca devolve dado da empresa B, mesmo trocando parâmetros.

---

## 11. O que eu preciso que você me diga

Da 0.1 (ainda em aberto):
1. Os nomes dos campos batem com o que a sua base devolve?
2. Você quer continuar lendo direto do SQL Server ou usar o REST do Protheus? Hoje tá direto no SQL.
3. O código da empresa (hoje fixo em `990`) a gente tira do código e passa pra configuração do cliente?
4. Usuários, empresas e permissões: eu proponho guardar no PostgreSQL da plataforma, não no ERP. Faz sentido pra você?
5. Divisão: sugiro você ficar com as consultas SQL e a planilha, e eu pegar login, chat e IA. O que acha?

Novas na 0.2:

6. A sua base usa a `SE8` para saldo bancário, ou o saldo sai da `SE5`?
7. As naturezas estão preenchidas nos títulos (`E1_NATUREZ` e `E2_NATUREZ`)? E quais códigos vocês usam (ex.: `1.01` vendas, `2.02` folha)?
8. Quais tipos de título devem ficar fora das somas (abatimentos, impostos, adiantamentos)?
9. Vencimento: usamos sempre o real (`*_VENCREA`), certo?
10. Bora fechar a 0.2 antes de você começar as rotas novas? Assim eu já monto as telas e os testes em cima dela.

---

## 12. Segurança

Já está no contrato: login com token, cada empresa vê só os próprios dados, permissão por rota, limite de requisições, erro sem detalhe interno, registro das perguntas feitas à IA e IA só lendo pelas rotas (nunca SQL livre). Fica pra quando for pra produção: HTTPS, política de privacidade (LGPD), backup, retenção de dados e conta de banco com usuário só de leitura no SQL Server.
