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

interface Titulo {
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
