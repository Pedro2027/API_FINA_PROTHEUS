"use client";

import { useSearchParams } from "next/navigation";
import { buscarInadimplencia, buscarResumoFinanceiro } from "@/lib/api/resumo";
import { filtrosDoPainel } from "@/lib/periodo";
import {
  CarregandoInadimplencia,
  CarregandoResumo,
  ErroPainel,
} from "./estados";
import { SecaoInadimplencia } from "./secao-inadimplencia";
import { SecaoResumo } from "./secao-resumo";
import { useConsulta } from "./use-consulta";

export function ConteudoPainel() {
  const filtros = filtrosDoPainel(useSearchParams());
  const [resumo, repetirResumo] = useConsulta(buscarResumoFinanceiro, filtros);
  const [atrasos, repetirAtrasos] = useConsulta(buscarInadimplencia, {
    filial: filtros.filial,
  });

  // Se as duas consultas falham pelo mesmo motivo, um aviso só basta.
  if (
    resumo.estado === "erro" &&
    atrasos.estado === "erro" &&
    resumo.codigo === atrasos.codigo
  ) {
    return (
      <ErroPainel
        codigo={resumo.codigo}
        onTentar={() => {
          repetirResumo();
          repetirAtrasos();
        }}
      />
    );
  }

  return (
    <>
      {resumo.estado === "carregando" && <CarregandoResumo />}
      {resumo.estado === "erro" && (
        <ErroPainel codigo={resumo.codigo} onTentar={repetirResumo} />
      )}
      {resumo.estado === "sucesso" && (
        <SecaoResumo resumo={resumo.dados} filtros={filtros} />
      )}

      {atrasos.estado === "carregando" && <CarregandoInadimplencia />}
      {atrasos.estado === "erro" && (
        <ErroPainel codigo={atrasos.codigo} onTentar={repetirAtrasos} />
      )}
      {atrasos.estado === "sucesso" && (
        <SecaoInadimplencia inadimplencia={atrasos.dados} />
      )}
    </>
  );
}
