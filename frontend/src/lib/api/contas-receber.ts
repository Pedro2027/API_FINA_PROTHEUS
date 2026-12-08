import { listarTitulos } from "@/lib/api/titulos";
import { contasReceberMock } from "@/mocks/contas-receber";
import type {
  ContaReceber,
  ListaResposta,
  ParametrosTitulos,
} from "@/types/api";

/** GET /api/v1/contas-receber */
export function listarContasReceber(
  parametros: ParametrosTitulos<"cliente">,
): Promise<ListaResposta<ContaReceber>> {
  return listarTitulos<ContaReceber, "cliente">(
    {
      rota: "contas-receber",
      campoParte: "cliente",
      mock: contasReceberMock,
      obterParte: (conta) => ({
        codigo: conta.cliente_codigo,
        nome: conta.cliente_nome,
      }),
    },
    parametros,
  );
}
