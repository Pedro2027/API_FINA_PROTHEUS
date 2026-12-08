import type { StatusTitulo } from "@/types/api";

/** Data local no formato AAAA-MM-DD (toISOString usaria UTC e mudaria o dia). */
export function hojeISO(agora = new Date()): string {
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

/** Regra de status do contrato (seção 4). */
export function calcularStatus(
  vencimento: string,
  saldo: number,
  hoje = hojeISO(),
): StatusTitulo {
  if (saldo === 0) return "pago";
  return vencimento < hoje ? "vencido" : "aberto";
}
