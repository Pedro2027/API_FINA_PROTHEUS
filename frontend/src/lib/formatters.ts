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

const decimal = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Valor sem "R$", para quando o símbolo vai separado. */
export function formatarDecimal(valor: number): string {
  return decimal.format(valor);
}

/** AAAA-MM-DD para dd/mm. */
export function formatarDiaMes(iso: string): string {
  return formatarData(iso).slice(0, 5);
}

const diaDaSemana = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  timeZone: "UTC",
});

/** AAAA-MM-DD para "qui, 17/12". */
export function formatarDiaCurto(iso: string): string {
  const semana = diaDaSemana.format(new Date(`${iso}T00:00:00Z`));
  return `${semana.replace(".", "")}, ${formatarDiaMes(iso)}`;
}

const diaPorExtenso = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** "Segunda, 14 de dezembro". */
export function formatarDiaExtenso(data: Date): string {
  const texto = diaPorExtenso.format(data).replace("-feira", "");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const hora = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
});

export function formatarHora(momento: number): string {
  return hora.format(momento);
}

/** Iniciais das duas primeiras palavras do nome. */
export function iniciais(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((palavra) => palavra.charAt(0))
    .join("")
    .toUpperCase();
}
