/**
 * Tipos das respostas da API, conforme docs/CONTRATO_API.md (seções 1, 3 e 4).
 * O contrato ainda é um rascunho: ao mudar lá, atualize aqui.
 */

export type StatusTitulo = "aberto" | "vencido" | "pago";

export interface Paginacao {
  page: number;
  page_size: number;
  total: number;
}

export interface ListaResposta<T> {
  dados: T[];
  paginacao: Paginacao;
}

export interface Titulo {
  filial: string;
  titulo: string;
  parcela: string;
  /** ISO 8601 (AAAA-MM-DD) */
  emissao: string;
  /** ISO 8601 (AAAA-MM-DD) */
  vencimento: string;
  /** BRL */
  valor: number;
  /** BRL */
  saldo: number;
  status: StatusTitulo;
}

export interface ContaPagar extends Titulo {
  fornecedor_codigo: string;
  fornecedor_nome: string;
}

export interface ContaReceber extends Titulo {
  cliente_codigo: string;
  cliente_nome: string;
}

export interface ErroResposta {
  erro: { codigo: string; mensagem: string; detalhe: unknown };
}

/** Campo que filtra a outra parte do título: muda entre pagar e receber. */
export type CampoParte = "fornecedor" | "cliente";

/** Filtros das seções 3 e 4, sem a paginação. */
export type FiltrosTitulos<P extends CampoParte = CampoParte> = {
  vencimento_de: string;
  vencimento_ate: string;
  filial?: string;
  status?: StatusTitulo;
} & { [campo in P]?: string };

export type ParametrosTitulos<P extends CampoParte = CampoParte> =
  FiltrosTitulos<P> & {
    page?: number;
    page_size?: number;
  };
