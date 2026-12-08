import { listarTitulos } from "@/lib/api/titulos";
import { contasPagarMock } from "@/mocks/contas-pagar";
import type {
  ContaPagar,
  ListaResposta,
  ParametrosTitulos,
} from "@/types/api";

/** GET /api/v1/contas-pagar */
export function listarContasPagar(
  parametros: ParametrosTitulos<"fornecedor">,
): Promise<ListaResposta<ContaPagar>> {
  return listarTitulos<ContaPagar, "fornecedor">(
    {
      rota: "contas-pagar",
      campoParte: "fornecedor",
      mock: contasPagarMock,
      obterParte: (conta) => ({
        codigo: conta.fornecedor_codigo,
        nome: conta.fornecedor_nome,
      }),
    },
    parametros,
  );
}
