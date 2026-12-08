# ERP Copilot: frontend

Next.js (App Router), TypeScript, Tailwind CSS v4 e shadcn/ui.

## Como rodar

Requer Node.js 20.9 ou superior.

```bash
npm install
npm run dev
```

Acesse http://localhost:3000.

| Script | Função |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | checagem de tipos |

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/app` | rotas (App Router) |
| `src/components/ui` | componentes do shadcn/ui |
| `src/lib` | utilitários |
| `src/mocks` | dados fictícios no formato do contrato |
| `src/types` | tipos das respostas da API |

O formato dos dados segue [docs/CONTRATO_API.md](../docs/CONTRATO_API.md).
