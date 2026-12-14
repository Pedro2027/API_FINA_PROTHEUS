const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatarMoeda(valor: number): string {
  return moeda.format(valor);
}

const moedaSemCentavos = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

const moedaCompacta = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

/**
 * Rótulo de gráfico: sem centavos e, a partir de 1 milhão, abreviado
 * ("R$ 1,2 mi"). O valor exato precisa estar em outro lugar da tela.
 */
export function formatarMoedaCurta(valor: number): string {
  return (Math.abs(valor) < 1_000_000 ? moedaSemCentavos : moedaCompacta).format(
    valor,
  );
}

const percentual = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Recebe a fração: 0.14 vira "14,0%". */
export function formatarPercentual(fracao: number): string {
  return percentual.format(fracao);
}

const inteiro = new Intl.NumberFormat("pt-BR");

export function formatarInteiro(valor: number): string {
  return inteiro.format(valor);
}

export function contarTitulos(quantidade: number): string {
  return `${formatarInteiro(quantidade)} ${quantidade === 1 ? "título" : "títulos"}`;
}

/** AAAA-MM-DD para dd/mm/aaaa, sem passar por Date (evita erro de fuso). */
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}
