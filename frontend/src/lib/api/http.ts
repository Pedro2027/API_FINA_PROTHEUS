import { ApiError } from "@/lib/api/erro";
import type { ErroResposta } from "@/types/api";

/** Padrão "true": só com outro valor o app chama a API. */
export const usarMocks =
  (process.env.NEXT_PUBLIC_USAR_MOCKS || "true") === "true";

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
