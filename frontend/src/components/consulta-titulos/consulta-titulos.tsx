"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { DownloadIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/erro";
import { exportarExcel, type TipoRelatorio } from "@/lib/api/relatorios";
import { periodoDaUrl, statusDaUrl } from "@/lib/periodo";
import type { FiltrosResumo } from "@/types/resumo";
import type {
  CampoParte,
  FiltrosTitulos,
  ListaResposta,
  ParametrosTitulos,
  StatusTitulo,
  Titulo,
} from "@/types/api";
import { FiltrosForm, FILTROS_VAZIOS, type CamposFiltro } from "./filtros-form";
import { ResultadoTitulos } from "./resultado-titulos";
import type { Consulta, ParteTitulo } from "./tipos";

const PAGE_SIZE = 50;

interface Props<T extends Titulo, P extends CampoParte> {
  campoParte: P;
  rotuloParte: string;
  tipoExportacao: TipoRelatorio;
  buscarTitulos: (
    parametros: ParametrosTitulos<P>,
  ) => Promise<ListaResposta<T>>;
  obterParte: (titulo: T) => ParteTitulo;
}

function validar({ de, ate }: CamposFiltro): string | null {
  if (!de || !ate) return "Informe o período de vencimento (de e até).";
  if (de > ate) return "A data inicial não pode ser posterior à final.";
  return null;
}

function mensagemDe(erro: unknown): string {
  return erro instanceof ApiError
    ? erro.message
    : "Não foi possível concluir a consulta.";
}

/** Com um período na URL (links do painel), a tela já abre consultada. */
export function ConsultaTitulos<T extends Titulo, P extends CampoParte>(
  props: Props<T, P>,
) {
  const params = useSearchParams();
  return (
    <Consultar
      key={params.toString()}
      {...props}
      periodoInicial={periodoDaUrl(params)}
      statusInicial={statusDaUrl(params)}
    />
  );
}

function Consultar<T extends Titulo, P extends CampoParte>({
  periodoInicial,
  statusInicial,
  campoParte,
  rotuloParte,
  tipoExportacao,
  buscarTitulos,
  obterParte,
}: Props<T, P> & {
  periodoInicial: FiltrosResumo | null;
  statusInicial: StatusTitulo | null;
}) {
  const [campos, setCampos] = useState<CamposFiltro>({
    ...FILTROS_VAZIOS,
    de: periodoInicial?.vencimento_de ?? "",
    ate: periodoInicial?.vencimento_ate ?? "",
    filial: periodoInicial?.filial ?? "",
    status: statusInicial ?? "todos",
  });
  const [erroFiltro, setErroFiltro] = useState<string | null>(null);
  const [consulta, setConsulta] = useState<Consulta<T, P>>({
    estado: periodoInicial ? "carregando" : "inicial",
  });
  const [aviso, setAviso] = useState<string | null>(null);

  const ocupado =
    consulta.estado === "carregando" ||
    (consulta.estado === "sucesso" && consulta.paginando);

  /** Consulta nova: descarta o resultado anterior. */
  async function buscar(filtros: FiltrosTitulos<P>) {
    setAviso(null);
    setConsulta({ estado: "carregando" });
    await executar(filtros);
  }

  async function executar(filtros: FiltrosTitulos<P>) {
    try {
      const resposta = await buscarTitulos({
        ...filtros,
        page: 1,
        page_size: PAGE_SIZE,
      });
      setConsulta({
        estado: "sucesso",
        filtros,
        resposta,
        paginando: false,
        erroPagina: null,
      });
    } catch (erro) {
      setConsulta({ estado: "erro", mensagem: mensagemDe(erro) });
    }
  }

  const consultouInicial = useRef(false);
  useEffect(() => {
    if (!periodoInicial || consultouInicial.current) return;
    consultouInicial.current = true;
    void executar({
      ...periodoInicial,
      status: statusInicial ?? undefined,
    } as FiltrosTitulos<P>);
    // Só na abertura: depois disso, quem consulta é o formulário.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Troca de página: se falhar, a tabela atual continua na tela. */
  async function irParaPagina(page: number) {
    if (consulta.estado !== "sucesso") return;
    const atual = { ...consulta, erroPagina: null };
    setAviso(null);
    setConsulta({ ...atual, paginando: true });
    try {
      const resposta = await buscarTitulos({
        ...atual.filtros,
        page,
        page_size: PAGE_SIZE,
      });
      setConsulta({ ...atual, resposta, paginando: false });
    } catch (erro) {
      setConsulta({
        ...atual,
        paginando: false,
        erroPagina: mensagemDe(erro),
      });
    }
  }

  function consultar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const erro = validar(campos);
    setErroFiltro(erro);
    if (erro) return;

    const filtros: FiltrosTitulos = {
      vencimento_de: campos.de,
      vencimento_ate: campos.ate,
      filial: campos.filial.trim() || undefined,
      status: campos.status === "todos" ? undefined : campos.status,
    };
    filtros[campoParte] = campos.parte.trim() || undefined;
    buscar(filtros as FiltrosTitulos<P>);
  }

  async function exportar() {
    if (consulta.estado !== "sucesso") return;
    setAviso(null);
    try {
      setAviso(
        await exportarExcel({
          tipo: tipoExportacao,
          filtros: consulta.filtros,
        }),
      );
    } catch (erro) {
      setAviso(
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível gerar a planilha.",
      );
    }
  }

  return (
    <>
      <FiltrosForm
        campos={campos}
        erro={erroFiltro}
        rotuloParte={rotuloParte}
        onChange={setCampos}
        onSubmit={consultar}
      >
        <Button type="submit" disabled={ocupado}>
          <SearchIcon data-icon="inline-start" />
          Consultar
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={consulta.estado !== "sucesso" || ocupado}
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

      <ResultadoTitulos
        consulta={consulta}
        campoParte={campoParte}
        rotuloParte={rotuloParte}
        obterParte={obterParte}
        onPagina={irParaPagina}
      />
    </>
  );
}
