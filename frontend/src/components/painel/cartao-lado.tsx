import Link from "next/link";
import { contarTitulos, formatarMoeda } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { TotaisTitulos } from "@/types/resumo";
import { Bloco } from "./bloco";
import { COR_DO_LADO, LINK, NOME_DO_LADO } from "./estilos";

export function CartaoLado({
  lado,
  totais,
  query,
}: {
  lado: "receber" | "pagar";
  totais: TotaisTitulos;
  /** Período e filial, para o link abrir a mesma consulta. */
  query: string;
}) {
  const { total, vencido, quantidade } = totais;
  const cor = COR_DO_LADO[lado];
  const emDia = total - vencido;
  const parteEmDia = total > 0 ? (emDia / total) * 100 : 0;

  return (
    <Bloco className="flex-1 px-6 py-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 font-semibold">
          <span
            aria-hidden
            className="size-2.5 rounded-full"
            style={{ background: cor }}
          />
          {NOME_DO_LADO[lado]}
        </h2>
        <Link
          href={`/contas-${lado}?${query}`}
          aria-label={`${contarTitulos(quantidade)} ${NOME_DO_LADO[lado].toLowerCase()}: ver na tela de contas`}
          className={cn(LINK, "text-sm font-normal text-muted-foreground")}
        >
          {contarTitulos(quantidade)}
        </Link>
      </div>
      <p className="mb-3 text-[34px] font-bold tracking-[-0.03em] break-words tabular-nums">
        {formatarMoeda(total)}
      </p>
      <div aria-hidden className="cresce flex h-3 gap-[3px]">
        {total === 0 && <span className="h-3 flex-1 rounded-full bg-accent" />}
        {emDia > 0 && (
          <span
            className="h-3 rounded-full transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${parteEmDia}%`, background: cor }}
          />
        )}
        {vencido > 0 && (
          <span className="listrado h-3 min-w-2 flex-1 rounded-full" />
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm text-muted-foreground tabular-nums">
        <span>Em dia {formatarMoeda(emDia)}</span>
        <span className="text-(--vencido)">
          Vencido {formatarMoeda(vencido)}
        </span>
      </div>
    </Bloco>
  );
}
