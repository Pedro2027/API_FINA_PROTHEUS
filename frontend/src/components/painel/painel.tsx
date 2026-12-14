"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { buscarInadimplencia, buscarResumoFinanceiro } from "@/lib/api/resumo";
import { filtrosDoPainel, queryDosFiltros } from "@/lib/periodo";
import { hojeISO } from "@/lib/status";
import { Acoes } from "./acoes";
import { Atraso } from "./atraso";
import { Bloco } from "./bloco";
import { CartaoLado } from "./cartao-lado";
import { Devedores } from "./devedores";
import { Carregando, ErroPainel } from "./estados";
import { Saldo } from "./saldo";
import { Titulos } from "./titulos";
import { Topo, type SituacaoDosDados } from "./topo";
import { useConsulta } from "./use-consulta";

export function Painel() {
  // A query string vem antes: só depois dela dá para usar a data de hoje.
  const filtros = filtrosDoPainel(useSearchParams());
  const router = useRouter();
  const [versao, setVersao] = useState(0);
  const [resumo] = useConsulta(
    buscarResumoFinanceiro,
    filtros,
    versao,
  );
  const [atrasos, repetirAtrasos] = useConsulta(
    buscarInadimplencia,
    { filial: filtros.filial },
    versao,
  );

  const atualizar = () => setVersao((atual) => atual + 1);
  const erroGeral = resumo.estado === "erro" ? resumo.codigo : null;
  const query = queryDosFiltros(filtros);

  const situacao: SituacaoDosDados =
    resumo.estado === "sucesso" && !resumo.atualizando
      ? { tipo: "em-dia", quando: resumo.quando }
      : resumo.estado === "erro"
        ? { tipo: "erro" }
        : { tipo: "buscando" };

  return (
    <>
      <Topo
        filtros={filtros}
        situacao={situacao}
        onAtualizar={atualizar}
        onFiltrar={(nova) => router.push(`/?${nova}`, { scroll: false })}
      />

      {resumo.estado === "carregando" && (
        <Carregando texto="Carregando o resumo do período..." className="min-h-80" />
      )}
      {resumo.estado === "erro" && (
        // Se o resumo falhou, tentar de novo refaz o painel inteiro.
        <ErroPainel codigo={resumo.codigo} onTentar={atualizar} />
      )}
      {resumo.estado === "sucesso" &&
        (resumo.dados.a_receber.quantidade === 0 &&
        resumo.dados.a_pagar.quantidade === 0 ? (
          <Bloco as="div" role="status" className="px-7 py-10 text-center">
            <p className="text-lg font-bold">Nenhum título neste período</p>
            <p className="text-muted-foreground">
              Escolha outro período{filtros.filial ? " ou limpe a filial" : ""}.
            </p>
          </Bloco>
        ) : (
          <div
            aria-busy={resumo.atualizando}
            className="flex flex-wrap gap-4"
          >
            <Saldo resumo={resumo.dados} quando={resumo.quando} />
            <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
              <CartaoLado
                lado="receber"
                totais={resumo.dados.a_receber}
                query={query}
              />
              <CartaoLado
                lado="pagar"
                totais={resumo.dados.a_pagar}
                query={query}
              />
            </div>
          </div>
        ))}

      {atrasos.estado === "carregando" && (
        <Carregando texto="Carregando os atrasos..." />
      )}
      {atrasos.estado === "erro" && atrasos.codigo !== erroGeral && (
        <ErroPainel codigo={atrasos.codigo} onTentar={repetirAtrasos} />
      )}
      {atrasos.estado === "sucesso" && (
        <div
          aria-busy={atrasos.atualizando}
          className="flex flex-wrap items-start gap-4"
        >
          <Atraso inadimplencia={atrasos.dados} />
          <Devedores clientes={atrasos.dados.maiores_clientes} query={query} />
        </div>
      )}

      <Acoes
        hoje={hojeISO()}
        filial={filtros.filial}
        versao={versao}
        erroGeral={erroGeral}
      />
      <Titulos filtros={filtros} versao={versao} erroGeral={erroGeral} />
    </>
  );
}
