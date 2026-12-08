import { ApiError } from "@/lib/api/erro";
import { calcularStatus, hojeISO } from "@/lib/status";
import type {
  CampoParte,
  ErroResposta,
  ListaResposta,
  ParametrosTitulos,
  Titulo,
} from "@/types/api";

const PAGE_SIZE_PADRAO = 50;
const PAGE_SIZE_MAXIMO = 200;
const ATRASO_MOCK_MS = 600;

// Sem NEXT_PUBLIC_API_URL, os dados vêm dos mocks.
const URL_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

interface Fonte<T extends Titulo, P extends CampoParte> {
  /** Rota abaixo de /api/v1. */
  rota: "contas-pagar" | "contas-receber";
  campoParte: P;
  mock: Omit<T, "status">[];
  obterParte: (titulo: Omit<T, "status">) => { codigo: string; nome: string };
}

/** Consulta comum às seções 3 e 4 do contrato. */
export function listarTitulos<T extends Titulo, P extends CampoParte>(
  fonte: Fonte<T, P>,
  parametros: ParametrosTitulos<P>,
): Promise<ListaResposta<T>> {
  return URL_BASE
    ? buscarNaApi<T>(`${URL_BASE}/api/v1/${fonte.rota}`, parametros)
    : buscarNosMocks(fonte, parametros);
}

// A autenticação (Bearer token, seção 2) entra aqui quando existir o login.
async function buscarNaApi<T>(
  url: string,
  parametros: object,
): Promise<ListaResposta<T>> {
  const query = new URLSearchParams();
  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== "") query.set(chave, String(valor));
  }

  let resposta: Response;
  try {
    resposta = await fetch(`${url}?${query}`);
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

async function buscarNosMocks<T extends Titulo, P extends CampoParte>(
  { campoParte, mock, obterParte }: Fonte<T, P>,
  parametros: ParametrosTitulos<P>,
): Promise<ListaResposta<T>> {
  await new Promise((resolve) => setTimeout(resolve, ATRASO_MOCK_MS));

  const {
    vencimento_de,
    vencimento_ate,
    filial,
    status,
    page = 1,
    page_size = PAGE_SIZE_PADRAO,
  } = parametros;
  const hoje = hojeISO();
  const busca = normalizar(parametros[campoParte]?.trim() ?? "");
  const tamanho = Math.min(page_size, PAGE_SIZE_MAXIMO);

  const filtrados = mock
    .map(
      (titulo) =>
        ({
          ...titulo,
          status: calcularStatus(titulo.vencimento, titulo.saldo, hoje),
        }) as T,
    )
    .filter((titulo) => {
      const parte = obterParte(titulo);
      return (
        titulo.vencimento >= vencimento_de &&
        titulo.vencimento <= vencimento_ate &&
        (!filial || titulo.filial === filial) &&
        (!status || titulo.status === status) &&
        (!busca ||
          parte.codigo === busca ||
          normalizar(parte.nome).includes(busca))
      );
    })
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
