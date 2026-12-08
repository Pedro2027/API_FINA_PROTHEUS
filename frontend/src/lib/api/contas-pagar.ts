import { ApiError } from "@/lib/api/erro";
import { calcularStatus, hojeISO } from "@/lib/status";
import { contasPagarMock } from "@/mocks/contas-pagar";
import type {
  ContaPagar,
  ErroResposta,
  ListaResposta,
  ParametrosContasPagar,
} from "@/types/api";

const PAGE_SIZE_PADRAO = 50;
const PAGE_SIZE_MAXIMO = 200;
const ATRASO_MOCK_MS = 600;

// Sem NEXT_PUBLIC_API_URL, os dados vêm dos mocks.
const URL_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

/** GET /api/v1/contas-pagar */
export function listarContasPagar(
  parametros: ParametrosContasPagar,
): Promise<ListaResposta<ContaPagar>> {
  return URL_BASE
    ? buscarNaApi(URL_BASE, parametros)
    : buscarNosMocks(parametros);
}

// A autenticação (Bearer token, seção 2) entra aqui quando existir o login.
async function buscarNaApi(
  urlBase: string,
  parametros: ParametrosContasPagar,
): Promise<ListaResposta<ContaPagar>> {
  const query = new URLSearchParams();
  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== "") query.set(chave, String(valor));
  }

  let resposta: Response;
  try {
    resposta = await fetch(`${urlBase}/api/v1/contas-pagar?${query}`);
  } catch {
    throw new ApiError("ERP_INDISPONIVEL", "Não foi possível conectar à API.");
  }

  if (!resposta.ok) {
    const corpo: Partial<ErroResposta> | null = await resposta
      .json()
      .catch(() => null);
    throw new ApiError(
      corpo?.erro?.codigo ?? `HTTP_${resposta.status}`,
      corpo?.erro?.mensagem ?? "Não foi possível consultar o ERP.",
    );
  }

  return resposta.json();
}

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

async function buscarNosMocks({
  vencimento_de,
  vencimento_ate,
  filial,
  status,
  fornecedor,
  page = 1,
  page_size = PAGE_SIZE_PADRAO,
}: ParametrosContasPagar): Promise<ListaResposta<ContaPagar>> {
  await new Promise((resolve) => setTimeout(resolve, ATRASO_MOCK_MS));

  const hoje = hojeISO();
  const busca = fornecedor ? normalizar(fornecedor.trim()) : "";
  const tamanho = Math.min(page_size, PAGE_SIZE_MAXIMO);

  const filtrados = contasPagarMock
    .map((conta) => ({
      ...conta,
      status: calcularStatus(conta.vencimento, conta.saldo, hoje),
    }))
    .filter(
      (conta) =>
        conta.vencimento >= vencimento_de &&
        conta.vencimento <= vencimento_ate &&
        (!filial || conta.filial === filial) &&
        (!status || conta.status === status) &&
        (!busca ||
          conta.fornecedor_codigo === busca ||
          normalizar(conta.fornecedor_nome).includes(busca)),
    )
    .sort(
      (a, b) =>
        a.vencimento.localeCompare(b.vencimento) ||
        a.titulo.localeCompare(b.titulo),
    );

  const inicio = (page - 1) * tamanho;
  return {
    dados: filtrados.slice(inicio, inicio + tamanho),
    paginacao: { page, page_size: tamanho, total: filtrados.length },
  };
}
