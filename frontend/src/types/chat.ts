/**
 * Tipos do chat, conforme docs/CONTRATO_API.md (seção 7).
 * O contrato ainda é um rascunho: ao mudar lá, atualize aqui.
 */

export interface ArquivoChat {
  nome: string;
  /** Caminho abaixo da URL base da API, ex.: /api/v1/arquivos/a_91bc */
  url: string;
}

export interface ChatRequisicao {
  /** null na primeira mensagem de uma conversa. */
  conversa_id: string | null;
  mensagem: string;
}

export interface ChatResposta {
  conversa_id: string;
  resposta: string;
  /** Ainda sem formato definido no contrato. */
  dados: unknown;
  arquivos: ArquivoChat[];
}
