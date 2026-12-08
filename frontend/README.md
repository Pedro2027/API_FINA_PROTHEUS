# ERP Copilot: frontend

Next.js (App Router), TypeScript, Tailwind CSS v4 e shadcn/ui.

## Como rodar

Requer Node.js 20.9 ou superior.

```bash
npm install
npm run dev
```

Telas: http://localhost:3000/contas-pagar e http://localhost:3000/contas-receber.

Por padrão os dados são fictícios. Para consultar uma API, copie `.env.example`
para `.env.local`, preencha `NEXT_PUBLIC_API_URL` e reinicie o servidor.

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
| `src/components/consulta-titulos` | consulta, filtros e tabela das duas telas |
| `src/lib` | utilitários |
| `src/lib/api` | acesso aos dados (mocks ou API) |
| `src/mocks` | dados fictícios no formato do contrato |
| `src/types` | tipos das respostas da API |

O formato dos dados segue [docs/CONTRATO_API.md](../docs/CONTRATO_API.md).
