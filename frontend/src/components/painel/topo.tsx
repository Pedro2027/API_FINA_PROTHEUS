import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  formatarData,
  formatarDiaExtenso,
  formatarHora,
} from "@/lib/formatters";
import {
  datasDoPeriodo,
  periodoPronto,
  queryDosFiltros,
  type PeriodoPronto,
} from "@/lib/periodo";
import type { FiltrosResumo } from "@/types/resumo";
import { PILULA_ESCURA } from "./estilos";
import { SeletorPeriodo } from "./seletor-periodo";

function saudacao(horas: number): string {
  if (horas >= 5 && horas < 12) return "Bom dia";
  if (horas >= 12 && horas < 18) return "Boa tarde";
  return "Boa noite";
}

export type SituacaoDosDados =
  | { tipo: "buscando" }
  | { tipo: "erro" }
  | { tipo: "em-dia"; quando: number };

export function Topo({
  filtros,
  situacao,
  onAtualizar,
  onFiltrar,
}: {
  filtros: FiltrosResumo;
  situacao: SituacaoDosDados;
  onAtualizar: () => void;
  onFiltrar: (query: string) => void;
}) {
  const agora = new Date();
  // Em alguns dias dois botões dão as mesmas datas: vale o que foi clicado.
  const [clicado, setClicado] = useState<PeriodoPronto | null>(null);
  const datas = clicado && datasDoPeriodo(clicado);
  const periodo =
    datas &&
    datas.vencimento_de === filtros.vencimento_de &&
    datas.vencimento_ate === filtros.vencimento_ate
      ? clicado
      : periodoPronto(filtros);

  // Acompanha a URL (ex.: botão voltar) sem recriar o campo, que tem o foco.
  const campoFilial = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (campoFilial.current) campoFilial.current.value = filtros.filial ?? "";
  }, [filtros.filial]);

  function aplicarFilial(valor: string) {
    const filial = valor.trim();
    if (filial === (filtros.filial ?? "")) return;
    onFiltrar(queryDosFiltros({ ...filtros, filial }));
  }

  function enviarFilial(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    aplicarFilial(String(new FormData(evento.currentTarget).get("filial")));
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-2 pt-2 pb-1">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] text-muted-foreground">
          <span>{formatarDiaExtenso(agora)}</span>
          <span
            role="status"
            className="inline-flex h-7 items-center gap-2 rounded-full border border-(--acc)/25 bg-(--acc)/8 px-3 text-[13px] text-(--acc-hi) tabular-nums"
          >
            <span aria-hidden className="ponto-vivo" />
            {situacao.tipo === "buscando" && "Atualizando..."}
            {situacao.tipo === "erro" && "Sem atualizar"}
            {situacao.tipo === "em-dia" &&
              `Atualizado às ${formatarHora(situacao.quando)}`}
          </span>
          <button
            type="button"
            className={`${PILULA_ESCURA} text-[13px]`}
            onClick={onAtualizar}
          >
            Atualizar
          </button>
        </div>
        <h1 className="mt-1 text-[34px] font-bold tracking-[-0.03em]">
          {saudacao(agora.getHours())}
        </h1>
        {!periodo && (
          <p className="text-sm text-muted-foreground">
            Período do link: {formatarData(filtros.vencimento_de)} a{" "}
            {formatarData(filtros.vencimento_ate)}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 max-sm:w-full">
        <SeletorPeriodo
          atual={periodo}
          onEscolher={(id) => {
            setClicado(id);
            onFiltrar(
              queryDosFiltros({
                ...datasDoPeriodo(id),
                filial: filtros.filial,
              }),
            );
          }}
        />
        <form
          onSubmit={enviarFilial}
          className="flex h-13 items-center gap-2 rounded-full border border-border bg-afundado pr-1 pl-4.5 text-sm text-muted-foreground"
        >
          <label htmlFor="painel-filial">Filial</label>
          <input
            ref={campoFilial}
            id="painel-filial"
            name="filial"
            placeholder="Todas"
            autoComplete="off"
            maxLength={8}
            enterKeyHint="go"
            defaultValue={filtros.filial}
            onBlur={(evento) => aplicarFilial(evento.target.value)}
            className="h-11 w-20 rounded-full bg-accent text-center text-[15px] font-semibold text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring"
          />
        </form>
      </div>
    </header>
  );
}
