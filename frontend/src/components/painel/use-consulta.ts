import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/erro";

export type EstadoConsulta<T> =
  | { estado: "carregando" }
  | { estado: "erro"; codigo: string }
  | {
      estado: "sucesso";
      dados: T;
      /** Momento em que a resposta chegou. */
      quando: number;
      /** Há uma busca nova em andamento; `dados` ainda são os anteriores. */
      atualizando: boolean;
    };

/**
 * Busca de novo quando os parâmetros ou a `versao` mudam. Uma resposta
 * atrasada, de um pedido antigo, é descartada. Enquanto a nova não chega, os
 * dados anteriores continuam na tela. `buscar` precisa ser estável.
 */
export function useConsulta<P extends object, T>(
  buscar: (parametros: P) => Promise<T>,
  parametros: P,
  versao = 0,
): [EstadoConsulta<T>, tentarDeNovo: () => void] {
  const [tentativa, setTentativa] = useState(0);
  const json = JSON.stringify(parametros);
  const chave = `${versao}:${tentativa}:${json}`;
  const [resultado, setResultado] = useState<{
    chave: string;
    consulta: EstadoConsulta<T>;
  } | null>(null);

  useEffect(() => {
    let ativo = true;
    const concluir = (consulta: EstadoConsulta<T>) => {
      if (ativo) setResultado({ chave, consulta });
    };
    buscar(JSON.parse(json) as P).then(
      (dados) =>
        concluir({
          estado: "sucesso",
          dados,
          quando: Date.now(),
          atualizando: false,
        }),
      (erro: unknown) =>
        concluir({
          estado: "erro",
          codigo: erro instanceof ApiError ? erro.codigo : "DESCONHECIDO",
        }),
    );
    return () => {
      ativo = false;
    };
  }, [buscar, chave, json]);

  let consulta: EstadoConsulta<T> = { estado: "carregando" };
  if (resultado?.chave === chave) {
    consulta = resultado.consulta;
  } else if (resultado?.consulta.estado === "sucesso") {
    consulta = { ...resultado.consulta, atualizando: true };
  }

  return [consulta, () => setTentativa((atual) => atual + 1)];
}
