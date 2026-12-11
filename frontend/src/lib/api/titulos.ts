import { chamarApi, usarMocks } from "@/lib/api/http";
import { calcularStatus, hojeISO } from "@/lib/status";
import type {
  CampoParte,
  ListaResposta,
  ParametrosTitulos,
  Titulo,
} from "@/types/api";

const PAGE_SIZE_PADRAO = 50;
const PAGE_SIZE_MAXIMO = 200;
const ATRASO_MOCK_MS = 600;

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
  return usarMocks
    ? buscarNosMocks(fonte, parametros)
    : buscarNaApi<T>(fonte.rota, parametros);
}

async function buscarNaApi<T>(
  rota: string,
  parametros: object,
): Promise<ListaResposta<T>> {
  const query = new URLSearchParams();
  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== "") query.set(chave, String(valor));
  }

  const resposta = await chamarApi(
    `${rota}?${query}`,
    "Não foi possível consultar o ERP.",
  );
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
