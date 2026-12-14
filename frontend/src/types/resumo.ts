/**
 * Tipos dos resumos, conforme docs/CONTRATO_API.md (seção 5).
 * O contrato ainda é um rascunho: ao mudar lá, atualize aqui.
 */

export interface FiltrosResumo {
  vencimento_de: string;
  vencimento_ate: string;
  filial?: string;
}

export interface TotaisTitulos {
  /** BRL. Inclui o que está vencido. */
  total: number;
  /** BRL */
  vencido: number;
  /** Número de títulos. */
  quantidade: number;
}

export interface ResumoFinanceiro {
  periodo: { de: string; ate: string };
  a_pagar: TotaisTitulos;
  a_receber: TotaisTitulos;
  saldo_previsto: number;
}

/**
 * [confirmar] O contrato descreve a resposta de /resumo/inadimplencia só em
 * texto (total vencido, faixas e 10 maiores clientes), sem o JSON. Os nomes
 * abaixo são provisórios, no padrão das seções 4 e 5.
 */
export type FaixaAtraso = "1-30" | "31-60" | "61-90" | "+90";

export interface TotalFaixa {
  faixa: FaixaAtraso;
  valor: number;
  quantidade: number;
}

export interface ClienteEmAtraso {
  cliente_codigo: string;
  cliente_nome: string;
  valor: number;
  quantidade: number;
}

export interface Inadimplencia {
  total: number;
  faixas: TotalFaixa[];
  maiores_clientes: ClienteEmAtraso[];
}
