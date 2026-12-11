import type { ChatRequisicao, ChatResposta } from "@/types/chat";

const CONVERSA_MOCK = "c_demo";

function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

const RESPOSTAS: { palavras: string[]; resposta: string }[] = [
  {
    palavras: ["pagar", "semana"],
    resposta:
      "Você tem 7 contas a pagar esta semana, somando R$ 12.340,00. A maior é a do fornecedor EXEMPLO LTDA, de R$ 4.800,00.",
  },
  {
    palavras: ["receber", "semana"],
    resposta:
      "Você tem 5 contas a receber esta semana, somando R$ 9.215,50. Nenhuma está vencida.",
  },
  {
    palavras: ["total", "mes"],
    resposta:
      "O total a pagar neste mês é de R$ 38.920,75, em 21 títulos. Desses, R$ 3.100,00 já estão vencidos.",
  },
  {
    palavras: ["vencid"],
    resposta:
      "Há 3 títulos vencidos a pagar, somando R$ 3.100,00. O mais antigo venceu há 12 dias.",
  },
];

const RESPOSTA_PADRAO =
  "Estou em modo de demonstração e só sei responder algumas perguntas de exemplo, como \"Quais contas tenho a pagar esta semana?\" ou \"Qual o total a pagar neste mês?\". Com a API conectada, eu consulto os dados reais do ERP.";

/** Resposta fictícia de POST /api/v1/chat. */
export async function responderMock(
  { conversa_id, mensagem }: ChatRequisicao,
): Promise<ChatResposta> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const texto = normalizar(mensagem);
  const encontrada = RESPOSTAS.find(({ palavras }) =>
    palavras.every((palavra) => texto.includes(palavra)),
  );

  return {
    conversa_id: conversa_id ?? CONVERSA_MOCK,
    resposta: encontrada?.resposta ?? RESPOSTA_PADRAO,
    dados: null,
    arquivos: [],
  };
}
