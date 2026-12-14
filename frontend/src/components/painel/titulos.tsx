import { useState } from "react";
import Link from "next/link";
import { Tabs } from "@base-ui/react/tabs";
import { ApiError } from "@/lib/api/erro";
import {
  buscarTitulosPorSituacao,
  type FiltroSituacao,
  type Lado,
  type TitulosDoLado,
} from "@/lib/api/painel";
import { exportarExcel } from "@/lib/api/relatorios";
import {
  formatarData,
  formatarInteiro,
  formatarMoeda,
} from "@/lib/formatters";
import { queryDosFiltros } from "@/lib/periodo";
import { cn } from "@/lib/utils";
import type { StatusTitulo } from "@/types/api";
import type { FiltrosResumo } from "@/types/resumo";
import { Bloco } from "./bloco";
import { ErroPainel } from "./estados";
import {
  FOCO,
  LINK,
  NOME_DO_LADO,
  TITULO_BLOCO,
  TOQUE,
} from "./estilos";
import { Etiqueta } from "./etiqueta";
import { useConsulta } from "./use-consulta";

const LINHAS_VISIVEIS = 8;

const FILTROS: { id: FiltroSituacao; rotulo: string }[] = [
  { id: "todos", rotulo: "Todos" },
  { id: "aberto", rotulo: "Em aberto" },
  { id: "vencido", rotulo: "Vencidos" },
  { id: "pago", rotulo: "Pagos" },
];

const SITUACAO: Record<StatusTitulo, { nome: string; cor: string }> = {
  aberto: { nome: "Em aberto", cor: "var(--muted-foreground)" },
  vencido: { nome: "Vencido", cor: "var(--vencido)" },
  pago: { nome: "Pago", cor: "var(--rec)" },
};

const CABECA =
  "border-b border-border px-3 py-2.5 text-left font-medium text-muted-foreground";
const CELULA = "border-b border-white/5 px-3 py-3";

function Tabela({
  dados,
  situacao,
}: {
  dados: TitulosDoLado;
  situacao: FiltroSituacao;
}) {
  const { lado, filtros, situacoes } = dados;
  const { dados: linhas, paginacao } = situacoes[situacao];
  const parte = lado === "receber" ? "Cliente" : "Fornecedor";
  const query = queryDosFiltros(filtros);
  const status = situacao === "todos" ? "" : `&status=${situacao}`;

  if (paginacao.total === 0) {
    return (
      <p className="mt-5 text-muted-foreground">
        {situacao === "todos"
          ? "Nenhum título neste período. Mude o período ou a filial."
          : "Nenhum título nessa situação. Escolha outro filtro."}
      </p>
    );
  }

  return (
    <>
      {/* Em tela estreita a tabela rola; o foco permite rolar pelo teclado. */}
      <div
        role="region"
        aria-label={`Títulos ${NOME_DO_LADO[lado].toLowerCase()}`}
        tabIndex={0}
        className={cn("mt-4 overflow-x-auto rounded-xl", FOCO)}
      >
        <table className="w-full min-w-[640px] border-collapse text-sm tabular-nums">
          <thead>
            <tr>
              <th scope="col" className={CABECA}>
                Título
              </th>
              <th scope="col" className={CABECA}>
                {parte}
              </th>
              <th scope="col" className={CABECA}>
                Vencimento
              </th>
              <th scope="col" className={cn(CABECA, "text-right")}>
                Saldo
              </th>
              <th scope="col" className={CABECA}>
                Situação
              </th>
            </tr>
          </thead>
          <tbody>
            {linhas.slice(0, LINHAS_VISIVEIS).map((linha) => (
              <tr key={linha.chave}>
                <th scope="row" className={cn(CELULA, "text-left font-semibold whitespace-nowrap")}>
                  {linha.titulo}
                </th>
                <td className={CELULA}>{linha.nome}</td>
                <td className={cn(CELULA, "text-muted-foreground")}>
                  {formatarData(linha.vencimento)}
                </td>
                <td className={cn(CELULA, "text-right font-semibold")}>
                  {formatarMoeda(linha.saldo)}
                </td>
                <td className={CELULA}>
                  <Etiqueta cor={SITUACAO[linha.status].cor}>
                    {SITUACAO[linha.status].nome}
                  </Etiqueta>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 text-sm text-muted-foreground">
        <span>
          Mostrando {Math.min(LINHAS_VISIVEIS, linhas.length)} de{" "}
          {formatarInteiro(paginacao.total)}
        </span>
        <Link href={`/contas-${lado}?${query}${status}`} className={LINK}>
          Ver todos na tela de contas {NOME_DO_LADO[lado].toLowerCase()}
        </Link>
      </p>
    </>
  );
}

export function Titulos({
  filtros,
  versao,
  erroGeral,
}: {
  filtros: FiltrosResumo;
  versao: number;
  erroGeral: string | null;
}) {
  const [lado, setLado] = useState<Lado>("receber");
  const [situacao, setSituacao] = useState<FiltroSituacao>("todos");
  const [exportando, setExportando] = useState(false);
  const [aviso, setAviso] = useState<{ chave: string; texto: string } | null>(
    null,
  );
  const [consulta, repetir] = useConsulta(
    buscarTitulosPorSituacao,
    { ...filtros, lado },
    versao,
  );

  if (consulta.estado === "erro" && consulta.codigo === erroGeral) return null;

  // Ao trocar de aba, os dados antigos são da outra lista: não servem.
  const dados =
    consulta.estado === "sucesso" && consulta.dados.lado === lado
      ? consulta.dados
      : null;
  const buscando = consulta.estado === "sucesso" && consulta.atualizando;
  const podeExportar =
    dados !== null && !buscando && dados.situacoes[situacao].paginacao.total > 0;
  // O aviso vale só para a consulta em que a planilha foi pedida.
  const chave = JSON.stringify([filtros, lado, situacao]);

  /** Seção 6: exporta com os mesmos filtros do que está na tela. */
  async function exportar() {
    if (!dados || !podeExportar) return;
    setExportando(true);
    setAviso(null);
    try {
      const texto = await exportarExcel({
        tipo: lado === "receber" ? "contas_receber" : "contas_pagar",
        filtros: {
          ...dados.filtros,
          status: situacao === "todos" ? undefined : situacao,
        },
      });
      setAviso({ chave, texto: texto ?? "Planilha baixada." });
    } catch (erro) {
      setAviso({
        chave,
        texto:
          erro instanceof ApiError
            ? erro.message
            : "Não foi possível gerar a planilha.",
      });
    } finally {
      setExportando(false);
    }
  }

  return (
    <Bloco
      aria-labelledby="titulo-lista"
      aria-busy={consulta.estado === "carregando" || buscando}
      className="p-6 sm:p-8"
    >
      <Tabs.Root value={lado} onValueChange={(valor) => setLado(valor as Lado)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="titulo-lista" className={TITULO_BLOCO}>
            Títulos
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <Tabs.List
              aria-label="Tipo de título"
              activateOnFocus
              className="flex gap-1 rounded-full border border-border bg-afundado p-1"
            >
              {(["receber", "pagar"] as const).map((valor) => (
                <Tabs.Tab
                  key={valor}
                  value={valor}
                  className={cn(
                    "h-11 rounded-full px-4 text-sm font-medium text-muted-foreground hover:text-foreground data-active:bg-foreground data-active:font-bold data-active:text-background",
                    TOQUE,
                    FOCO,
                  )}
                >
                  {NOME_DO_LADO[valor]}
                </Tabs.Tab>
              ))}
            </Tabs.List>
            <button
              type="button"
              onClick={exportar}
              disabled={!podeExportar || exportando}
              className={cn(
                "reflexo h-11 rounded-full px-4.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50",
                TOQUE,
                FOCO,
              )}
            >
              {exportando ? "Gerando..." : "Exportar Excel"}
            </button>
          </div>
        </div>

        <p role="status" className="text-sm text-(--acc-hi)">
          {aviso?.chave === chave && (
            <span className="mt-3 block">{aviso.texto}</span>
          )}
        </p>

        <Tabs.Panel value={lado} tabIndex={-1} className="outline-none">
          <div
            role="group"
            aria-label="Filtrar por situação"
            className="mt-4 flex flex-wrap gap-2"
          >
            {FILTROS.map(({ id, rotulo }) => (
              <button
                key={id}
                type="button"
                aria-pressed={situacao === id}
                onClick={() => setSituacao(id)}
                className={cn(
                  "group inline-flex h-11 items-center gap-2 rounded-full border border-border bg-popover pr-2 pl-4 text-sm hover:bg-accent aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
                  TOQUE,
                  FOCO,
                )}
              >
                {rotulo}
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-muted-foreground tabular-nums group-aria-pressed:bg-background group-aria-pressed:text-foreground">
                  {dados
                    ? formatarInteiro(dados.situacoes[id].paginacao.total)
                    : "…"}
                </span>
              </button>
            ))}
          </div>

          {consulta.estado === "erro" ? (
            <ErroPainel
              codigo={consulta.codigo}
              onTentar={repetir}
              className="mt-4"
            />
          ) : dados ? (
            <Tabela dados={dados} situacao={situacao} />
          ) : (
            <p role="status" className="mt-5 text-muted-foreground">
              Consultando títulos...
            </p>
          )}
        </Tabs.Panel>
      </Tabs.Root>
    </Bloco>
  );
}
