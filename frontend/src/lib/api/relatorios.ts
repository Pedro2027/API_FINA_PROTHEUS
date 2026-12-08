import type { FiltrosTitulos } from "@/types/api";

export type TipoRelatorio = "contas_pagar" | "contas_receber";

export interface PedidoRelatorio {
  tipo: TipoRelatorio;
  filtros: FiltrosTitulos;
}

/**
 * POST /api/v1/relatorios/excel (seção 6).
 * Stub: devolve um aviso para a tela. A versão real envia o pedido, baixa o
 * arquivo .xlsx e devolve null.
 */
export async function exportarExcel(
  pedido: PedidoRelatorio,
): Promise<string | null> {
  const { vencimento_de, vencimento_ate } = pedido.filtros;
  if (!vencimento_de || !vencimento_ate) {
    return "Informe o período de vencimento para exportar.";
  }
  return "A exportação para Excel depende da API conectada. Nenhum arquivo foi gerado.";
}
