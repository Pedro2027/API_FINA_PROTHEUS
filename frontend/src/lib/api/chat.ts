import { ApiError } from "@/lib/api/erro";
import { responderMock } from "@/mocks/chat";
import type { ErroResposta } from "@/types/api";
import type { ChatRequisicao, ChatResposta } from "@/types/chat";

// Sem NEXT_PUBLIC_API_URL, as respostas vêm dos mocks.
const URL_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

export const modoDemonstracao = !URL_BASE;

/** Endereço completo de um arquivo devolvido pelo chat. */
export function urlDoArquivo(caminho: string): string {
  return `${URL_BASE ?? ""}${caminho}`;
}

/** Seção 7 do contrato. */
export function enviarMensagem(
  requisicao: ChatRequisicao,
): Promise<ChatResposta> {
  return URL_BASE ? enviarNaApi(requisicao) : responderMock(requisicao);
}

// A autenticação (Bearer token, seção 2) entra aqui quando existir o login.
async function enviarNaApi(requisicao: ChatRequisicao): Promise<ChatResposta> {
  let resposta: Response;
  try {
    resposta = await fetch(`${URL_BASE}/api/v1/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requisicao),
    });
  } catch {
    throw new ApiError("ERP_INDISPONIVEL", "Não foi possível conectar à API.");
  }

  if (!resposta.ok) {
    const corpo: Partial<ErroResposta> | null = await resposta
      .json()
      .catch(() => null);
    throw new ApiError(
      corpo?.erro?.codigo ?? `HTTP_${resposta.status}`,
      corpo?.erro?.mensagem ?? "Não foi possível enviar a mensagem.",
    );
  }

  return resposta.json();
}
