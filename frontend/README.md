# ERP Copilot: frontend

Next.js (App Router), TypeScript, Tailwind CSS v4 e shadcn/ui.

## Como rodar

Requer Node.js 20.9 ou superior.

```bash
npm install
npm run dev
```

Telas: http://localhost:3000 (painel), http://localhost:3000/contas-pagar,
http://localhost:3000/contas-receber e http://localhost:3000/chat.

Em desenvolvimento os dados são fictícios por padrão; em produção o padrão é
consultar a API. Para consultar uma API em desenvolvimento, copie `.env.example`
para `.env.local`, ajuste as variáveis e reinicie o servidor.

| Variável | Onde vale | Função |
|---|---|---|
| `NEXT_PUBLIC_USAR_MOCKS` | navegador | `true` usa `src/mocks`; `false` consulta a API. Sem valor: `true` em desenvolvimento, `false` em produção |
| `API_URL` | só no servidor | origem da API, sem `/api/v1` |

O navegador não chama a API direto: ele chama `/api/<rota>` no próprio Next,
que repassa para `${API_URL}/api/v1/<rota>` (`src/app/api`). Só as rotas do
contrato são repassadas.

`NEXT_PUBLIC_USAR_MOCKS` é gravada no build: para mudar em produção, gere o
build de novo.

| Script | Função |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | checagem de tipos |

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/app` | rotas (App Router); o grupo `(painel)` aplica a casca com menu |
| `src/components/app-shell` | menu lateral |
| `src/components/ui` | componentes do shadcn/ui |
| `src/components/painel` | blocos da tela inicial |
| `src/fonts` | fonte Aspekta (licença OFL na mesma pasta) |
| `src/components/consulta-titulos` | consulta, filtros e tabela das duas telas |
| `src/lib` | utilitários |
| `src/lib/api` | acesso aos dados (mocks ou API) |
| `src/mocks` | dados fictícios no formato do contrato |
| `src/types` | tipos das respostas da API |

O tema é escuro. As cores com função (`--acc`, `--rec`, `--pag`) ficam em
`src/app/globals.css`; para a paleta violeta, troque `data-paleta="lima"` por
`data-paleta="violeta"` em `src/app/layout.tsx`.

O formato dos dados segue [docs/CONTRATO_API.md](../docs/CONTRATO_API.md).
