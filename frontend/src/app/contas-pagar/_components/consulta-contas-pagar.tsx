"use client";

import { useState, type FormEvent } from "react";
import { DownloadIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listarContasPagar } from "@/lib/api/contas-pagar";
import { ApiError } from "@/lib/api/erro";
import { exportarExcel } from "@/lib/api/relatorios";
import type {
  ContaPagar,
  FiltrosContasPagar,
  ListaResposta,
} from "@/types/api";
import { FiltrosForm, FILTROS_VAZIOS, type CamposFiltro } from "./filtros-form";
import { ResultadoContasPagar } from "./resultado-contas-pagar";

export type Consulta =
  | { estado: "inicial" }
  | { estado: "carregando" }
  | { estado: "erro"; mensagem: string }
  | {
      estado: "sucesso";
      /** Filtros que geraram o resultado: usados na paginação e na exportação. */
      filtros: FiltrosContasPagar;
      resposta: ListaResposta<ContaPagar>;
    };

function validar({ de, ate }: CamposFiltro): string | null {
  if (!de || !ate) return "Informe o período de vencimento (de e até).";
  if (de > ate) return "A data inicial não pode ser posterior à final.";
  return null;
}

export function ConsultaContasPagar() {
  const [campos, setCampos] = useState<CamposFiltro>(FILTROS_VAZIOS);
  const [erroFiltro, setErroFiltro] = useState<string | null>(null);
  const [consulta, setConsulta] = useState<Consulta>({ estado: "inicial" });
  const [aviso, setAviso] = useState<string | null>(null);

  const carregando = consulta.estado === "carregando";

  async function buscar(filtros: FiltrosContasPagar, page: number) {
    setAviso(null);
    setConsulta({ estado: "carregando" });
    try {
      const resposta = await listarContasPagar({
        ...filtros,
        page,
        page_size: 50,
      });
      setConsulta({ estado: "sucesso", filtros, resposta });
    } catch (erro) {
      setConsulta({
        estado: "erro",
        mensagem:
          erro instanceof ApiError
            ? erro.message
            : "Não foi possível concluir a consulta.",
      });
    }
  }

  function consultar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const erro = validar(campos);
    setErroFiltro(erro);
    if (erro) return;

    buscar(
      {
        vencimento_de: campos.de,
        vencimento_ate: campos.ate,
        filial: campos.filial.trim() || undefined,
        status: campos.status === "todos" ? undefined : campos.status,
        fornecedor: campos.fornecedor.trim() || undefined,
      },
      1,
    );
  }

  async function exportar() {
    if (consulta.estado !== "sucesso") return;
    setAviso(
      await exportarExcel({ tipo: "contas_pagar", filtros: consulta.filtros }),
    );
  }

  return (
    <>
      <FiltrosForm
        campos={campos}
        erro={erroFiltro}
        onChange={setCampos}
        onSubmit={consultar}
      >
        <Button type="submit" disabled={carregando}>
          <SearchIcon data-icon="inline-start" />
          Consultar
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={consulta.estado !== "sucesso"}
          onClick={exportar}
        >
          <DownloadIcon data-icon="inline-start" />
          Exportar Excel
        </Button>
      </FiltrosForm>

      {aviso && (
        <p
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {aviso}
        </p>
      )}

      <ResultadoContasPagar
        consulta={consulta}
        onPagina={(page) => {
          if (consulta.estado === "sucesso") buscar(consulta.filtros, page);
        }}
      />
    </>
  );
}
