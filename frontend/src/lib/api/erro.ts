/** Erro no formato único do contrato (seção 1). */
export class ApiError extends Error {
  constructor(
    readonly codigo: string,
    mensagem: string,
  ) {
    super(mensagem);
    this.name = "ApiError";
  }
}
