# API_FINA_PROTHEUS

API financeira em Python (FastAPI) que consulta o banco do TOTVS Protheus e gera planilhas Excel. Faz parte do projeto ERP Copilot.

## O que faz hoje

| Rota | Tabela | Retorno |
|---|---|---|
| GET /contas-pagar | SE2 | 50 títulos mais recentes (título, parcela, valor) |
| GET /contas-receber | SE1 | 50 títulos mais recentes (filial, título, parcela, valor) |

O script gerar_planilha.py chama a API e salva um arquivo .xlsx com uma aba para contas a pagar e outra para contas a receber.

## Requisitos

- Python 3.11 ou superior
- ODBC Driver 18 for SQL Server
- Acesso a um banco SQL Server do Protheus

## Como rodar

1. Instale as dependências: pip install -r requirements.txt
2. Inicie a API: python main.py (usuário e senha do SQL são pedidos no terminal e não ficam gravados em arquivo).
3. A documentação interativa fica em http://127.0.0.1:8000/docs
4. Para gerar a planilha, com a API rodando: python gerar_planilha.py

O servidor (PEDRO) e o banco (protheus_2510) estão fixos em main.py. Ajuste para o seu ambiente.

## Estrutura

| Arquivo | Função |
|---|---|
| main.py | API FastAPI e consultas SQL |
| database.py | Reservado para a conexão com o banco (ainda vazio) |
| gerar_planilha.py | Geração do Excel a partir da API |
| teste_conexao.py | Teste rápido de conexão com o SQL Server |
| requirements.txt | Dependências Python |
| docs/ | Documentação e contrato da API |

## Documentação

O contrato da API (rotas, filtros, formato das respostas e erros) está em docs/CONTRATO_API.md.

## Segurança

- Nunca commite senhas, arquivos .env ou planilhas com dados reais (o .gitignore já cobre esses casos).
- A API escuta apenas em 127.0.0.1.
- As rotas ainda não têm autenticação (planejado no contrato).
