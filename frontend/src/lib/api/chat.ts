import { chamarApi, usarMocks } from "@/lib/api/http";
import { responderMock } from "@/mocks/chat";
import type { ChatRequisicao, ChatResposta } from "@/types/chat";

export const modoDemonstracao = usarMocks;

/** O contrato devolve /api/v1/...; o navegador baixa pelo proxy, em /api/... */
export function urlDoArquivo(caminho: string): string {
  return caminho.replace(/^\/api\/v1\//, "/api/");
}

/** Seção 7 do contrato. */
export async function enviarMensagem(
  requisicao: ChatRequisicao,
): Promise<ChatResposta> {
  if (usarMocks) return responderMock(requisicao);

  const resposta = await chamarApi(
    "chat",
    "Não foi possível enviar a mensagem.",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requisicao),
    },
  );
  return resposta.json();
}
