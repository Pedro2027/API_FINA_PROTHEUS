/** Volume extra, sempre igual a cada execução, para testar a paginação. */
export function gerarTitulos(
  quantidade: number,
  primeiroNumero: number,
  partes: [codigo: string, nome: string][],
) {
  const data = (dia: number) =>
    new Date(Date.UTC(2026, 9, dia)).toISOString().slice(0, 10);

  return Array.from({ length: quantidade }, (_, i) => {
    const [codigo, nome] = partes[i % partes.length];
    const dia = 1 + ((i * 7) % 120);
    const valor = (25000 + i * 13745) / 100;
    return {
      filial: i % 3 === 0 ? "02" : "01",
      titulo: String(primeiroNumero + i).padStart(6, "0"),
      parcela: "",
      codigo,
      nome,
      emissao: data(dia - 30),
      vencimento: data(dia),
      valor,
      saldo: i % 4 === 0 ? 0 : valor,
    };
  });
}
