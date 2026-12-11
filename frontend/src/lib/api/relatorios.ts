import { chamarApi, usarMocks } from "@/lib/api/http";
import type { FiltrosTitulos } from "@/types/api";

export type TipoRelatorio = "contas_pagar" | "contas_receber";

export interface PedidoRelatorio {
  tipo: TipoRelatorio;
  filtros: FiltrosTitulos;
}

/** Nome do arquivo informado em Content-Disposition. */
function nomeDoArquivo(cabecalho: string | null, padrao: string): string {
  return cabecalho?.match(/filename="?([^";]+)"?/i)?.[1] ?? padrao;
}

function baixar(arquivo: Blob, nome: string) {
  const url = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  // Revogar logo após o click pode cancelar o download.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * POST /api/v1/relatorios/excel (seção 6).
 * Baixa o .xlsx e devolve null. Com mocks, devolve um aviso para a tela.
 */
export async function exportarExcel(
  pedido: PedidoRelatorio,
): Promise<string | null> {
  const { vencimento_de, vencimento_ate } = pedido.filtros;
  if (!vencimento_de || !vencimento_ate) {
    return "Informe o período de vencimento para exportar.";
  }
  if (usarMocks) {
    return "A exportação para Excel depende da API conectada. Nenhum arquivo foi gerado.";
  }

  const resposta = await chamarApi(
    "relatorios/excel",
    "Não foi possível gerar a planilha.",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pedido),
    },
  );
  baixar(
    await resposta.blob(),
    nomeDoArquivo(
      resposta.headers.get("content-disposition"),
      `${pedido.tipo}.xlsx`,
    ),
  );
  return null;
}
