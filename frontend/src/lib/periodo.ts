import { hojeISO } from "@/lib/status";
import type { FiltrosResumo } from "@/types/resumo";

function dataValida(iso: string | null): iso is string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const data = new Date(`${iso}T00:00:00Z`);
  // A segunda checagem recusa dias que não existem, como 31/02.
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(iso);
}

export function mesAtual(hoje = hojeISO()): FiltrosResumo {
  const [ano, mes] = hoje.split("-");
  const ultimoDia = new Date(Date.UTC(Number(ano), Number(mes), 0)).getUTCDate();
  return {
    vencimento_de: `${ano}-${mes}-01`,
    vencimento_ate: `${ano}-${mes}-${ultimoDia}`,
  };
}

/** Período e filial da query string. Sem período válido, devolve null. */
export function periodoDaUrl(
  params: Pick<URLSearchParams, "get">,
): FiltrosResumo | null {
  const de = params.get("vencimento_de");
  const ate = params.get("vencimento_ate");
  if (!dataValida(de) || !dataValida(ate) || de > ate) return null;
  return { vencimento_de: de, vencimento_ate: ate, filial: filialDaUrl(params) };
}

function filialDaUrl(params: Pick<URLSearchParams, "get">): string | undefined {
  return params.get("filial")?.trim() || undefined;
}

/** Filtros do painel: sem período válido na URL, vale o mês atual. */
export function filtrosDoPainel(
  params: Pick<URLSearchParams, "get">,
): FiltrosResumo {
  return (
    periodoDaUrl(params) ?? { ...mesAtual(), filial: filialDaUrl(params) }
  );
}

/** Query string com os campos preenchidos, nos nomes do contrato. */
export function queryDosFiltros(filtros: Partial<FiltrosResumo>): string {
  const query = new URLSearchParams();
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor) query.set(chave, valor);
  }
  return query.toString();
}
