import Link from "next/link";
import {
  buscarAcoes,
  type ColunaAcoes,
  type ColunaId,
  type Lado,
  type LinhaTitulo,
} from "@/lib/api/painel";
import {
  contarTitulos,
  formatarDiaCurto,
  formatarDiaMes,
  formatarInteiro,
  formatarMoeda,
} from "@/lib/formatters";
import { diasEntre, queryDosFiltros } from "@/lib/periodo";
import { Bloco } from "./bloco";
import { Carregando, ErroPainel } from "./estados";
import { COR_DO_LADO, LINK, NOME_DO_LADO, TITULO_BLOCO } from "./estilos";
import { Etiqueta } from "./etiqueta";
import { useConsulta } from "./use-consulta";

const COLUNAS: Record<ColunaId, { cor: string; vazio: string }> = {
  hoje: { cor: "var(--acc)", vazio: "Nada vence hoje." },
  semana: { cor: "var(--muted-foreground)", vazio: "Nada mais até domingo." },
  vencido: { cor: "var(--vencido)", vazio: "Nada vencido." },
  pago: { cor: "var(--rec)", vazio: "Nada pago com vencimento neste mês." },
};

function prazo(coluna: ColunaId, item: LinhaTitulo, hoje: string): string {
  if (coluna === "hoje") return "hoje";
  if (coluna === "semana") return formatarDiaCurto(item.vencimento);
  // Título pago adiantado pode ter vencimento futuro.
  if (coluna === "pago") return `venc. ${formatarDiaMes(item.vencimento)}`;
  const dias = diasEntre(item.vencimento, hoje);
  return `há ${formatarInteiro(dias)} ${dias === 1 ? "dia" : "dias"}`;
}

function Coluna({ coluna, hoje }: { coluna: ColunaAcoes; hoje: string }) {
  const { cor, vazio } = COLUNAS[coluna.id];
  const total = coluna.totais.receber + coluna.totais.pagar;
  const query = queryDosFiltros(coluna.filtros);
  const lados: Lado[] = ["receber", "pagar"];

  return (
    <section
      aria-labelledby={`coluna-${coluna.id}`}
      className="flex min-w-0 flex-col gap-2 rounded-3xl border border-border bg-black/22 p-3.5"
    >
      <div className="flex items-center justify-between gap-2 px-1.5 pt-1 pb-1">
        <h3
          id={`coluna-${coluna.id}`}
          className="flex items-center gap-2 text-[15px] font-bold"
        >
          <span
            aria-hidden
            className="size-2.5 flex-none rounded-full"
            style={{ background: cor, boxShadow: `0 0 12px ${cor}` }}
          />
          {coluna.nome}
        </h3>
        <span className="text-[13px] text-muted-foreground tabular-nums">
          {contarTitulos(total)}
        </span>
      </div>

      {total === 0 && (
        <p className="px-1.5 pb-2 text-sm text-muted-foreground">{vazio}</p>
      )}
      <ul className="flex flex-col gap-2">
        {coluna.itens.map((item) => (
          <li
            key={item.chave}
            className="rounded-[18px] border border-border bg-linear-to-b from-[#25282e] to-[#1f2126] px-3.5 py-3 shadow-[inset_0_1px_0_rgb(255_255_255/5%)] transition-[translate,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-(--acc)/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Etiqueta cor={COR_DO_LADO[item.lado]}>
                {NOME_DO_LADO[item.lado]}
              </Etiqueta>
              <span className="text-xs text-muted-foreground">
                {prazo(coluna.id, item, hoje)}
              </span>
            </div>
            <p
              className="mt-2.5 truncate text-sm font-semibold"
              title={item.nome}
            >
              {item.nome}
            </p>
            {/* Título pago tem saldo zero: mostra o valor do título. */}
            <p className="text-lg font-bold tracking-tight tabular-nums">
              {formatarMoeda(coluna.id === "pago" ? item.valor : item.saldo)}
            </p>
          </li>
        ))}
      </ul>

      {total > 0 && (
        <div className="mt-auto flex flex-wrap gap-x-4 px-1.5 text-sm">
          {lados
            .filter((lado) => coluna.totais[lado] > 0)
            .map((lado) => (
              <Link
                key={lado}
                href={`/contas-${lado}?${query}`}
                aria-label={`${coluna.nome}: ver todos ${NOME_DO_LADO[lado].toLowerCase()} (${coluna.totais[lado]})`}
                className={LINK}
              >
                Ver {formatarInteiro(coluna.totais[lado])}{" "}
                {NOME_DO_LADO[lado].toLowerCase()}
              </Link>
            ))}
        </div>
      )}
    </section>
  );
}

/** Não segue o período do topo: é o que está na mesa hoje. */
export function Acoes({
  hoje,
  filial,
  versao,
  erroGeral,
}: {
  hoje: string;
  filial?: string;
  versao: number;
  erroGeral: string | null;
}) {
  const [consulta, repetir] = useConsulta(
    buscarAcoes,
    { hoje, filial },
    versao,
  );

  if (consulta.estado === "carregando") {
    return <Carregando texto="Carregando o que fazer agora..." />;
  }
  if (consulta.estado === "erro") {
    // O mesmo motivo já apareceu no topo: um aviso basta.
    if (consulta.codigo === erroGeral) return null;
    return <ErroPainel codigo={consulta.codigo} onTentar={repetir} />;
  }

  return (
    <Bloco
      aria-labelledby="titulo-acoes"
      aria-busy={consulta.atualizando}
      className="p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titulo-acoes" className={TITULO_BLOCO}>
          O que fazer agora
        </h2>
        <span className="text-[15px] text-muted-foreground">
          Contas a pagar e a receber, por prazo
        </span>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {consulta.dados.map((coluna) => (
          <Coluna key={coluna.id} coluna={coluna} hoje={hoje} />
        ))}
      </div>
    </Bloco>
  );
}
