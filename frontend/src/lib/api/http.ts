import { ApiError } from "@/lib/api/erro";
import type { ErroResposta } from "@/types/api";

/**
 * Sem NEXT_PUBLIC_USAR_MOCKS, os mocks só ligam fora de produção.
 * Com a variável definida, só "true" liga.
 */
export const usarMocks = process.env.NEXT_PUBLIC_USAR_MOCKS
  ? process.env.NEXT_PUBLIC_USAR_MOCKS === "true"
  : process.env.NODE_ENV !== "production";

/**
 * Chama o proxy do próprio Next (/api/<rota>) e converte falhas em ApiError.
 * `mensagemPadrao` vale quando a resposta não segue o formato do contrato.
 */
export async function chamarApi(
  rota: string,
  mensagemPadrao: string,
  init?: RequestInit,
): Promise<Response> {
  let resposta: Response;
  try {
    resposta = await fetch(`/api/${rota}`, init);
  } catch {
    throw new ApiError("ERP_INDISPONIVEL", "Não foi possível conectar à API.");
  }

  if (!resposta.ok) {
    const corpo: Partial<ErroResposta> | null = await resposta
      .json()
      .catch(() => null);
    throw new ApiError(
      corpo?.erro?.codigo ?? `HTTP_${resposta.status}`,
      corpo?.erro?.mensagem ?? mensagemPadrao,
    );
  }

  return resposta;
}
