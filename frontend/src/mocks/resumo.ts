import { mesAtual } from "@/lib/periodo";
import type {
  ClienteEmAtraso,
  FaixaAtraso,
  FiltrosResumo,
  Inadimplencia,
  ResumoFinanceiro,
  TotaisTitulos,
} from "@/types/resumo";

const ATRASO_MOCK_MS = 600;

interface Parcela extends TotaisTitulos {
  filial: string;
  /** Dia de vencimento no mês atual. */
  dia: string;
}

// Somadas, dão os números de exemplo do contrato (seção 5).
const A_RECEBER: Parcela[] = [
  { filial: "01", dia: "05", total: 7550, vencido: 7550, quantidade: 8 },
  { filial: "02", dia: "05", total: 5250, vencido: 5250, quantidade: 6 },
  { filial: "01", dia: "20", total: 46700, vencido: 0, quantidade: 23 },
  { filial: "02", dia: "20", total: 32000, vencido: 0, quantidade: 17 },
];

const A_PAGAR: Parcela[] = [
  { filial: "01", dia: "05", total: 2100, vencido: 2100, quantidade: 3 },
  { filial: "02", dia: "05", total: 1100, vencido: 1100, quantidade: 2 },
  { filial: "01", dia: "20", total: 27400, vencido: 0, quantidade: 19 },
  { filial: "02", dia: "20", total: 17600, vencido: 0, quantidade: 13 },
];

const TITULOS_VENCIDOS: [
  filial: string,
  codigo: string,
  nome: string,
  faixa: FaixaAtraso,
  valor: number,
][] = [
  ["01", "000010", "CLIENTE EXEMPLO COMERCIO LTDA", "1-30", 2400],
  ["02", "000031", "CONSTRUTORA FICTICIA SA", "1-30", 1500],
  ["01", "000022", "MERCADO MODELO LTDA", "1-30", 1300],
  ["02", "000078", "ESCOLA SIMULADA LTDA", "1-30", 900],
  ["01", "000010", "CLIENTE EXEMPLO COMERCIO LTDA", "31-60", 1500],
  ["02", "000047", "DISTRIBUIDORA AMOSTRA LTDA", "31-60", 1200],
  ["01", "000053", "OFICINA DEMONSTRACAO ME", "31-60", 650],
  ["01", "000064", "CLINICA TESTE LTDA", "31-60", 350],
  ["02", "000047", "DISTRIBUIDORA AMOSTRA LTDA", "61-90", 950],
  ["01", "000085", "PADARIA MODELO ME", "61-90", 550],
  ["02", "000091", "TRANSPORTES SIMULADOS LTDA", "61-90", 400],
  ["01", "000096", "GRAFICA EXEMPLO LTDA", "+90", 600],
  ["02", "000102", "HOTEL FICTICIO SA", "+90", 300],
  ["01", "000022", "MERCADO MODELO LTDA", "+90", 200],
];

const FAIXAS: FaixaAtraso[] = ["1-30", "31-60", "61-90", "+90"];

function esperar() {
  return new Promise((resolve) => setTimeout(resolve, ATRASO_MOCK_MS));
}

/** Resposta fictícia de GET /api/v1/resumo/financeiro. */
export async function resumoFinanceiroMock({
  vencimento_de,
  vencimento_ate,
  filial,
}: FiltrosResumo): Promise<ResumoFinanceiro> {
  await esperar();

  const mes = mesAtual().vencimento_de.slice(0, 8);
  const somar = (parcelas: Parcela[]) =>
    parcelas
      .filter(
        (parcela) =>
          (!filial || parcela.filial === filial) &&
          mes + parcela.dia >= vencimento_de &&
          mes + parcela.dia <= vencimento_ate,
      )
      .reduce<TotaisTitulos>(
        (soma, { total, vencido, quantidade }) => ({
          total: soma.total + total,
          vencido: soma.vencido + vencido,
          quantidade: soma.quantidade + quantidade,
        }),
        { total: 0, vencido: 0, quantidade: 0 },
      );

  const a_pagar = somar(A_PAGAR);
  const a_receber = somar(A_RECEBER);
  return {
    periodo: { de: vencimento_de, ate: vencimento_ate },
    a_pagar,
    a_receber,
    saldo_previsto: a_receber.total - a_pagar.total,
  };
}

/** Resposta fictícia de GET /api/v1/resumo/inadimplencia. */
export async function inadimplenciaMock({
  filial,
}: Pick<FiltrosResumo, "filial">): Promise<Inadimplencia> {
  await esperar();

  const titulos = TITULOS_VENCIDOS.filter(
    ([daFilial]) => !filial || daFilial === filial,
  );
  const clientes = new Map<string, ClienteEmAtraso>();
  for (const [, codigo, nome, , valor] of titulos) {
    const atual = clientes.get(codigo);
    clientes.set(codigo, {
      cliente_codigo: codigo,
      cliente_nome: nome,
      valor: (atual?.valor ?? 0) + valor,
      quantidade: (atual?.quantidade ?? 0) + 1,
    });
  }

  return {
    total: titulos.reduce((soma, [, , , , valor]) => soma + valor, 0),
    faixas: FAIXAS.map((faixa) => {
      const daFaixa = titulos.filter((titulo) => titulo[3] === faixa);
      return {
        faixa,
        valor: daFaixa.reduce((soma, [, , , , valor]) => soma + valor, 0),
        quantidade: daFaixa.length,
      };
    }),
    maiores_clientes: [...clientes.values()]
      .sort((a, b) => b.valor - a.valor)
      .slice(0, 10),
  };
}
