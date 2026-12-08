import type { ContaPagar } from "@/types/api";

/**
 * Dados fictícios de GET /api/v1/contas-pagar.
 * O status não fica aqui: é calculado a partir de vencimento e saldo.
 */
export const contasPagarMock: Omit<ContaPagar, "status">[] = [
  {
    filial: "01",
    titulo: "000123",
    parcela: "A",
    fornecedor_codigo: "000045",
    fornecedor_nome: "FORNECEDOR EXEMPLO LTDA",
    emissao: "2026-11-20",
    vencimento: "2026-12-10",
    valor: 1523.40,
    saldo: 1523.40,
  },
  {
    filial: "01",
    titulo: "000124",
    parcela: "",
    fornecedor_codigo: "000012",
    fornecedor_nome: "PAPELARIA MODELO ME",
    emissao: "2026-11-03",
    vencimento: "2026-12-03",
    valor: 389.90,
    saldo: 389.90,
  },
  {
    filial: "01",
    titulo: "000125",
    parcela: "A",
    fornecedor_codigo: "000078",
    fornecedor_nome: "TRANSPORTADORA FICTICIA SA",
    emissao: "2026-10-15",
    vencimento: "2026-11-15",
    valor: 4800.00,
    saldo: 0.00,
  },
  {
    filial: "01",
    titulo: "000125",
    parcela: "B",
    fornecedor_codigo: "000078",
    fornecedor_nome: "TRANSPORTADORA FICTICIA SA",
    emissao: "2026-10-15",
    vencimento: "2026-12-15",
    valor: 4800.00,
    saldo: 4800.00,
  },
  {
    filial: "02",
    titulo: "000126",
    parcela: "",
    fornecedor_codigo: "000103",
    fornecedor_nome: "ENERGIA DEMONSTRACAO SA",
    emissao: "2026-11-28",
    vencimento: "2026-12-08",
    valor: 2217.65,
    saldo: 2217.65,
  },
  {
    filial: "02",
    titulo: "000127",
    parcela: "A",
    fornecedor_codigo: "000045",
    fornecedor_nome: "FORNECEDOR EXEMPLO LTDA",
    emissao: "2026-09-10",
    vencimento: "2026-10-10",
    valor: 7350.00,
    saldo: 2350.00,
  },
  {
    filial: "01",
    titulo: "000128",
    parcela: "",
    fornecedor_codigo: "000151",
    fornecedor_nome: "SOFTWARE AMOSTRA LTDA",
    emissao: "2026-12-01",
    vencimento: "2026-12-20",
    valor: 990.00,
    saldo: 990.00,
  },
  {
    filial: "02",
    titulo: "000129",
    parcela: "A",
    fornecedor_codigo: "000087",
    fornecedor_nome: "METALURGICA TESTE LTDA",
    emissao: "2026-11-05",
    vencimento: "2026-12-05",
    valor: 12480.75,
    saldo: 0.00,
  },
  {
    filial: "02",
    titulo: "000129",
    parcela: "B",
    fornecedor_codigo: "000087",
    fornecedor_nome: "METALURGICA TESTE LTDA",
    emissao: "2026-11-05",
    vencimento: "2027-01-05",
    valor: 12480.75,
    saldo: 12480.75,
  },
  {
    filial: "01",
    titulo: "000130",
    parcela: "",
    fornecedor_codigo: "000012",
    fornecedor_nome: "PAPELARIA MODELO ME",
    emissao: "2026-08-12",
    vencimento: "2026-09-12",
    valor: 642.30,
    saldo: 642.30,
  },
  {
    filial: "01",
    titulo: "000131",
    parcela: "",
    fornecedor_codigo: "000164",
    fornecedor_nome: "LIMPEZA SIMULADA EIRELI",
    emissao: "2026-11-25",
    vencimento: "2026-12-25",
    valor: 1800.00,
    saldo: 1800.00,
  },
  {
    filial: "02",
    titulo: "000132",
    parcela: "",
    fornecedor_codigo: "000103",
    fornecedor_nome: "ENERGIA DEMONSTRACAO SA",
    emissao: "2026-10-28",
    vencimento: "2026-11-08",
    valor: 2104.18,
    saldo: 0.00,
  },
  ...gerarTitulos(60),
];

/** Volume extra, sempre igual a cada execução, para testar a paginação. */
function gerarTitulos(quantidade: number): Omit<ContaPagar, "status">[] {
  const fornecedores = [
    ["000012", "PAPELARIA MODELO ME"],
    ["000045", "FORNECEDOR EXEMPLO LTDA"],
    ["000078", "TRANSPORTADORA FICTICIA SA"],
    ["000103", "ENERGIA DEMONSTRACAO SA"],
    ["000151", "SOFTWARE AMOSTRA LTDA"],
  ];
  const data = (dia: number) =>
    new Date(Date.UTC(2026, 9, dia)).toISOString().slice(0, 10);

  return Array.from({ length: quantidade }, (_, i) => {
    const [fornecedor_codigo, fornecedor_nome] =
      fornecedores[i % fornecedores.length];
    const dia = 1 + ((i * 7) % 120);
    const valor = (25000 + i * 13745) / 100;
    return {
      filial: i % 3 === 0 ? "02" : "01",
      titulo: String(200 + i).padStart(6, "0"),
      parcela: "",
      fornecedor_codigo,
      fornecedor_nome,
      emissao: data(dia - 30),
      vencimento: data(dia),
      valor,
      saldo: i % 4 === 0 ? 0 : valor,
    };
  });
}
