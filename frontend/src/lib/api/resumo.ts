import { ApiError } from "@/lib/api/erro";
import { chamarApi, usarMocks } from "@/lib/api/http";
import { queryDosFiltros } from "@/lib/periodo";
import { inadimplenciaMock, resumoFinanceiroMock } from "@/mocks/resumo";
import type {
  FiltrosResumo,
  Inadimplencia,
  ResumoFinanceiro,
} from "@/types/resumo";

export const dadosDeExemplo = usarMocks;

const MENSAGEM_PADRAO = "Não foi possível consultar o ERP.";

/** GET /api/v1/resumo/financeiro (seção 5). */
export async function buscarResumoFinanceiro(
  filtros: FiltrosResumo,
): Promise<ResumoFinanceiro> {
  if (usarMocks) return resumoFinanceiroMock(filtros);

  const resposta = await chamarApi(
    `resumo/financeiro?${queryDosFiltros(filtros)}`,
    MENSAGEM_PADRAO,
  );
  return resposta.json();
}

/** GET /api/v1/resumo/inadimplencia (seção 5). Não recebe período. */
export async function buscarInadimplencia(
  filtros: Pick<FiltrosResumo, "filial">,
): Promise<Inadimplencia> {
  if (usarMocks) return inadimplenciaMock(filtros);

  const resposta = await chamarApi(
    `resumo/inadimplencia?${queryDosFiltros(filtros)}`,
    MENSAGEM_PADRAO,
  );
  const corpo: Partial<Inadimplencia> | null = await resposta.json();
  // O formato desta rota ainda não está fechado no contrato (types/resumo.ts).
  if (!Array.isArray(corpo?.faixas) || !Array.isArray(corpo.maiores_clientes)) {
    throw new ApiError(
      "RESPOSTA_INVALIDA",
      "A resposta da API veio em um formato diferente do esperado.",
    );
  }
  return corpo as Inadimplencia;
}
