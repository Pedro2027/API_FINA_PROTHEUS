import type { NextRequest } from "next/server";
import type { ErroResposta } from "@/types/api";

/**
 * Proxy para a API: o navegador chama o Next, e o Next chama
 * `${API_URL}/api/v1/<caminho>`.
 */

// Rotas do contrato (docs/CONTRATO_API.md). "*" vale um único segmento.
const ROTAS_PERMITIDAS = [
  "contas-pagar",
  "contas-receber",
  "chat",
  "relatorios/excel",
  "resumo/*",
  "conversas",
  "arquivos/*",
];

// Sem ".", "/" ou "%": impede sair do caminho permitido (ex.: "..").
const SEGMENTO_VALIDO = /^[A-Za-z0-9_-]+$/;

const CABECALHOS_REPASSADOS = [
  "content-type",
  "content-disposition",
  "retry-after",
];

const TEMPO_LIMITE_MS = 60_000;

function permitida(segmentos: string[]): boolean {
  return ROTAS_PERMITIDAS.some((rota) => {
    const partes = rota.split("/");
    return (
      partes.length === segmentos.length &&
      partes.every((parte, i) =>
        parte === "*"
          ? SEGMENTO_VALIDO.test(segmentos[i])
          : parte === segmentos[i],
      )
    );
  });
}

function erro(status: number, codigo: string, mensagem: string): Response {
  const corpo: ErroResposta = { erro: { codigo, mensagem, detalhe: null } };
  return Response.json(corpo, { status });
}

function indisponivel(): Response {
  return erro(503, "ERP_INDISPONIVEL", "Não foi possível consultar o ERP.");
}

async function repassar(
  request: NextRequest,
  { params }: RouteContext<"/api/[...caminho]">,
): Promise<Response> {
  const { caminho } = await params;
  if (!permitida(caminho)) {
    return erro(404, "NAO_ENCONTRADO", "Rota não encontrada.");
  }

  const apiUrl = process.env.API_URL?.replace(/\/+$/, "");
  if (!apiUrl) {
    console.error("Proxy: a variável API_URL não está definida.");
    return indisponivel();
  }

  // Só o necessário: cookies e outros cabeçalhos do navegador não seguem.
  const cabecalhos = new Headers();
  const tipo = request.headers.get("content-type");
  if (tipo) cabecalhos.set("content-type", tipo);
  // TODO: com o login, ler o token do cookie httpOnly e enviar aqui:
  // cabecalhos.set("authorization", `Bearer ${token}`);

  let resposta: Response;
  try {
    resposta = await fetch(
      `${apiUrl}/api/v1/${caminho.join("/")}${request.nextUrl.search}`,
      {
        method: request.method,
        headers: cabecalhos,
        body:
          request.method === "POST" ? await request.arrayBuffer() : undefined,
        cache: "no-store",
        // Um redirecionamento levaria a chamada (e o token) para outro lugar.
        redirect: "error",
        signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
      },
    );
  } catch (causa) {
    console.error("Proxy: falha ao chamar a API.", causa);
    return indisponivel();
  }

  // Dados financeiros não ficam em cache.
  const saida = new Headers({ "cache-control": "private, no-store" });
  for (const nome of CABECALHOS_REPASSADOS) {
    const valor = resposta.headers.get(nome);
    if (valor) saida.set(nome, valor);
  }

  return new Response(resposta.body, {
    status: resposta.status,
    headers: saida,
  });
}

export { repassar as GET, repassar as POST };
