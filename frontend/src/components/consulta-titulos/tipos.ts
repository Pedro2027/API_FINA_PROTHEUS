import type {
  CampoParte,
  FiltrosTitulos,
  ListaResposta,
  Titulo,
} from "@/types/api";

/** Fornecedor (pagar) ou cliente (receber) de um título. */
export interface ParteTitulo {
  codigo: string;
  nome: string;
}

export type Consulta<T extends Titulo, P extends CampoParte> =
  | { estado: "inicial" }
  | { estado: "carregando" }
  | { estado: "erro"; mensagem: string }
  | {
      estado: "sucesso";
      /** Filtros que geraram o resultado: usados na paginação e na exportação. */
      filtros: FiltrosTitulos<P>;
      resposta: ListaResposta<T>;
      paginando: boolean;
      erroPagina: string | null;
    };
