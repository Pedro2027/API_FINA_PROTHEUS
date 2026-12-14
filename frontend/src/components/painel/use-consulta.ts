import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/erro";

export type EstadoConsulta<T> =
  | { estado: "carregando" }
  | { estado: "erro"; codigo: string }
  | { estado: "sucesso"; dados: T };

/**
 * Busca de novo quando os parâmetros mudam. Uma resposta atrasada, de
 * parâmetros antigos, é descartada. `buscar` precisa ser estável.
 */
export function useConsulta<P extends object, T>(
  buscar: (parametros: P) => Promise<T>,
  parametros: P,
): [EstadoConsulta<T>, tentarDeNovo: () => void] {
  const [tentativa, setTentativa] = useState(0);
  const json = JSON.stringify(parametros);
  const chave = `${tentativa}:${json}`;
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
      (dados) => concluir({ estado: "sucesso", dados }),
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

  return [
    resultado?.chave === chave ? resultado.consulta : { estado: "carregando" },
    () => setTentativa((atual) => atual + 1),
  ];
}
