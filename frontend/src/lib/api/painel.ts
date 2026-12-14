import { listarContasPagar } from "@/lib/api/contas-pagar";
import { listarContasReceber } from "@/lib/api/contas-receber";
import { somarDias } from "@/lib/periodo";
import type {
  FiltrosTitulos,
  ListaResposta,
  StatusTitulo,
  Titulo,
} from "@/types/api";

/**
 * Consultas do painel sobre as listas das seções 3 e 4 do contrato.
 * As rotas não garantem ordem, então a ordenação é feita aqui, dentro da
 * página recebida.
 */

export type Lado = "receber" | "pagar";

export interface LinhaTitulo {
  chave: string;
  lado: Lado;
  titulo: string;
  nome: string;
  vencimento: string;
  valor: number;
  saldo: number;
  status: StatusTitulo;
}

/** Máximo de linhas que a API devolve por página (seção 1). */
const PAGINA_MAXIMA = 200;

async function listar(
  lado: Lado,
  filtros: FiltrosTitulos,
): Promise<ListaResposta<LinhaTitulo>> {
  const parametros = { ...filtros, page: 1, page_size: PAGINA_MAXIMA };

  function linha(titulo: Titulo, codigo: string, nome: string): LinhaTitulo {
    const { filial, parcela, vencimento, valor, saldo, status } = titulo;
    return {
      chave: `${lado}-${filial}-${titulo.titulo}-${parcela}-${codigo}`,
      lado,
      titulo: parcela ? `${titulo.titulo}-${parcela}` : titulo.titulo,
      nome,
      vencimento,
      valor,
      saldo,
      status,
    };
  }

  if (lado === "receber") {
    const { dados, paginacao } = await listarContasReceber(parametros);
    return {
      dados: dados.map((c) => linha(c, c.cliente_codigo, c.cliente_nome)),
      paginacao,
    };
  }
  const { dados, paginacao } = await listarContasPagar(parametros);
  return {
    dados: dados.map((c) => linha(c, c.fornecedor_codigo, c.fornecedor_nome)),
    paginacao,
  };
}

const porVencimento = (a: LinhaTitulo, b: LinhaTitulo) =>
  a.vencimento.localeCompare(b.vencimento) || a.titulo.localeCompare(b.titulo);

export type FiltroSituacao = "todos" | StatusTitulo;

export type ListaPorSituacao = Record<
  FiltroSituacao,
  ListaResposta<LinhaTitulo>
>;

export interface TitulosDoLado {
  lado: Lado;
  /** Os filtros consultados: a exportação usa exatamente estes. */
  filtros: FiltrosTitulos;
  situacoes: ListaPorSituacao;
}

/** Uma consulta por situação: a contagem vem de `paginacao.total`. */
export async function buscarTitulosPorSituacao({
  lado,
  vencimento_de,
  vencimento_ate,
  filial,
}: {
  lado: Lado;
  vencimento_de: string;
  vencimento_ate: string;
  filial?: string;
}): Promise<TitulosDoLado> {
  const filtros = { vencimento_de, vencimento_ate, filial };
  const situacoes = [undefined, "aberto", "vencido", "pago"] as const;
  const [todos, aberto, vencido, pago] = await Promise.all(
    situacoes.map(async (status) => {
      const resposta = await listar(lado, { ...filtros, status });
      return { ...resposta, dados: [...resposta.dados].sort(porVencimento) };
    }),
  );
  return { lado, filtros, situacoes: { todos, aberto, vencido, pago } };
}

export type ColunaId = "hoje" | "semana" | "vencido" | "pago";

export interface ColunaAcoes {
  id: ColunaId;
  nome: string;
  /** Os primeiros títulos, das duas listas juntas. */
  itens: LinhaTitulo[];
  totais: Record<Lado, number>;
  /** Filtros que reproduzem a coluna nas telas de contas. */
  filtros: FiltrosTitulos;
}

export const CARTOES_POR_COLUNA = 5;

/** Antes disso o contrato não tem como haver título em aberto. */
const INICIO_DOS_VENCIDOS = "2000-01-01";

function intervalos(hoje: string, filial?: string) {
  // Semana de segunda a domingo; "esta semana" é o que vem depois de hoje.
  const diaDaSemana = new Date(`${hoje}T00:00:00Z`).getUTCDay();
  const domingo = somarDias(hoje, diaDaSemana === 0 ? 0 : 7 - diaDaSemana);
  const [ano, mes] = hoje.split("-");
  const fimDoMes = new Date(Date.UTC(Number(ano), Number(mes), 0))
    .toISOString()
    .slice(0, 10);

  const coluna = (
    id: ColunaId,
    nome: string,
    vencimento_de: string,
    vencimento_ate: string,
    status: StatusTitulo,
  ) => ({
    id,
    nome,
    filtros: { vencimento_de, vencimento_ate, filial, status },
  });

  return [
    coluna("hoje", "Vence hoje", hoje, hoje, "aberto"),
    coluna("semana", "Esta semana", somarDias(hoje, 1), domingo, "aberto"),
    coluna(
      "vencido",
      "Vencido",
      INICIO_DOS_VENCIDOS,
      somarDias(hoje, -1),
      "vencido",
    ),
    // O contrato não tem data de pagamento: vale o vencimento no mês.
    coluna("pago", "Pago", `${ano}-${mes}-01`, fimDoMes, "pago"),
  ];
}

export async function buscarAcoes({
  hoje,
  filial,
}: {
  hoje: string;
  filial?: string;
}): Promise<ColunaAcoes[]> {
  return Promise.all(
    intervalos(hoje, filial).map(async (coluna) => {
      const { vencimento_de, vencimento_ate } = coluna.filtros;
      // No domingo não sobra dia na semana: nem consulta.
      const vazia = vencimento_de > vencimento_ate;
      const [receber, pagar] = await Promise.all(
        (["receber", "pagar"] as const).map((lado) =>
          vazia
            ? { dados: [], paginacao: { page: 1, page_size: 0, total: 0 } }
            : listar(lado, coluna.filtros),
        ),
      );
      // Vencidos: os mais antigos primeiro. Pagos: os mais recentes.
      const itens = [...receber.dados, ...pagar.dados].sort(porVencimento);
      if (coluna.id === "pago") itens.reverse();
      return {
        ...coluna,
        itens: itens.slice(0, CARTOES_POR_COLUNA),
        totais: {
          receber: receber.paginacao.total,
          pagar: pagar.paginacao.total,
        },
      };
    }),
  );
}
