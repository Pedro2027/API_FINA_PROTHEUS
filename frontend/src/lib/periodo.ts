import { hojeISO } from "@/lib/status";
import type { StatusTitulo } from "@/types/api";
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

/** Soma dias a uma data AAAA-MM-DD, em UTC para o fuso não mudar o dia. */
export function somarDias(iso: string, dias: number): string {
  const data = new Date(`${iso}T00:00:00Z`);
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
}

/** Dias de `de` até `ate` (negativo se `ate` veio antes). */
export function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(ate) - Date.parse(de)) / 86_400_000);
}

export type PeriodoPronto = "mes" | "30dias" | "ano";

export const PERIODOS: { id: PeriodoPronto; rotulo: string }[] = [
  { id: "mes", rotulo: "Este mês" },
  { id: "30dias", rotulo: "Próximos 30 dias" },
  { id: "ano", rotulo: "Este ano" },
];

export function datasDoPeriodo(
  id: PeriodoPronto,
  hoje = hojeISO(),
): FiltrosResumo {
  if (id === "mes") return mesAtual(hoje);
  if (id === "30dias") {
    return { vencimento_de: hoje, vencimento_ate: somarDias(hoje, 29) };
  }
  const ano = hoje.slice(0, 4);
  return { vencimento_de: `${ano}-01-01`, vencimento_ate: `${ano}-12-31` };
}

/** Qual botão corresponde às datas. Datas de um link próprio não têm botão. */
export function periodoPronto(
  { vencimento_de, vencimento_ate }: FiltrosResumo,
  hoje = hojeISO(),
): PeriodoPronto | null {
  return (
    PERIODOS.find(({ id }) => {
      const datas = datasDoPeriodo(id, hoje);
      return (
        datas.vencimento_de === vencimento_de &&
        datas.vencimento_ate === vencimento_ate
      );
    })?.id ?? null
  );
}

export function statusDaUrl(
  params: Pick<URLSearchParams, "get">,
): StatusTitulo | null {
  const status = params.get("status");
  return status === "aberto" || status === "vencido" || status === "pago"
    ? status
    : null;
}
