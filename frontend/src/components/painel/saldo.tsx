import { useState } from "react";
import {
  contarTitulos,
  formatarData,
  formatarDecimal,
  formatarMoeda,
  formatarMoedaCurta,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { ResumoFinanceiro, TotaisTitulos } from "@/types/resumo";
import { Bloco } from "./bloco";
import { BALAO, FOCO } from "./estilos";
import { useContagem } from "./use-contagem";

type Coluna = "entra" | "sai";

/** Duas colunas (entra e sai); o que falta na menor é o saldo. */
function Balanca({
  entra,
  sai,
}: {
  entra: TotaisTitulos;
  sai: TotaisTitulos;
}) {
  const [apontada, setApontada] = useState<Coluna | null>(null);
  const maior = Math.max(entra.total, sai.total);
  const saldo = entra.total - sai.total;
  const corDoSaldo = saldo >= 0 ? "var(--acc)" : "var(--vencido)";

  const colunas = [
    { id: "entra", nome: "Entra", cor: "var(--rec)", totais: entra },
    { id: "sai", nome: "Sai", cor: "var(--pag)", totais: sai },
  ] as const;

  return (
    <figure className="flex w-full max-w-[260px] flex-col gap-2.5 max-sm:mx-auto">
      <figcaption className="sr-only">
        Entra {formatarMoeda(entra.total)}, sai {formatarMoeda(sai.total)}
      </figcaption>
      <div className="flex h-[220px] items-end gap-3.5">
        {colunas.map(({ id, nome, cor, totais }) => {
          const parte = maior > 0 ? totais.total / maior : 0;
          const balao = `${nome} ${formatarMoeda(totais.total)}, ${contarTitulos(totais.quantidade)}`;
          return (
            <button
              key={id}
              type="button"
              aria-label={balao}
              onPointerEnter={() => setApontada(id)}
              onPointerLeave={() => setApontada(null)}
              onFocus={() => setApontada(id)}
              onBlur={() => setApontada(null)}
              onClick={() => setApontada(id)}
              onKeyDown={(e) => e.key === "Escape" && setApontada(null)}
              className={cn(
                "relative flex h-full min-w-0 flex-1 cursor-default flex-col justify-end rounded-[22px]",
                FOCO,
              )}
            >
              {apontada === id && (
                <span
                  aria-hidden
                  className={cn(
                    BALAO,
                    "bottom-[calc(100%+8px)] text-left",
                    id === "entra" ? "left-0" : "right-0",
                  )}
                >
                  {balao}
                </span>
              )}
              {parte < 1 && maior > 0 && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 flex items-center justify-center overflow-hidden rounded-[22px] border-2 border-dashed p-1 text-center text-[13px] font-bold transition-[height] duration-500 motion-reduce:transition-none"
                  style={{
                    height: `calc(${(1 - parte) * 100}% - 6px)`,
                    color: saldo >= 0 ? "var(--acc)" : "#ffb0b0",
                    borderColor: `color-mix(in srgb, ${corDoSaldo} 80%, transparent)`,
                    backgroundColor: `color-mix(in srgb, ${corDoSaldo} 6%, transparent)`,
                  }}
                >
                  {1 - parte >= 0.22 &&
                    `${saldo >= 0 ? "saldo" : "falta"} ${formatarMoedaCurta(Math.abs(saldo))}`}
                </span>
              )}
              <span
                aria-hidden
                className="sobe block w-full rounded-[22px] shadow-[inset_0_1px_0_rgb(255_255_255/35%),inset_0_-12px_24px_rgb(0_0_0/18%)] transition-[height] duration-500 motion-reduce:transition-none"
                style={{
                  height: `max(4px, ${parte * 100}%)`,
                  background: `linear-gradient(180deg, color-mix(in srgb, ${cor} 72%, white), ${cor} 45%, color-mix(in srgb, ${cor} 78%, black))`,
                }}
              />
            </button>
          );
        })}
      </div>
      <div aria-hidden className="flex gap-3.5 text-sm">
        {colunas.map(({ id, nome, cor }) => (
          <span key={id} className="flex flex-1 items-center gap-2">
            <span
              className="size-2.5 flex-none rounded-full"
              style={{ background: cor }}
            />
            {nome}
          </span>
        ))}
      </div>
    </figure>
  );
}

export function Saldo({
  resumo,
  quando,
}: {
  resumo: ResumoFinanceiro;
  quando: number;
}) {
  const { periodo, a_receber, a_pagar, saldo_previsto } = resumo;
  const contado = useContagem(saldo_previsto, quando);
  const exato = formatarDecimal(saldo_previsto);
  const situacao =
    saldo_previsto > 0
      ? "Sobra dinheiro"
      : saldo_previsto < 0
        ? "Falta dinheiro"
        : "Fica no zero";

  return (
    <Bloco
      aria-labelledby="titulo-saldo"
      className="flex flex-[2_1_520px] flex-wrap items-center justify-between gap-x-8 gap-y-12 p-6 sm:p-8"
    >
      <div className="@container min-w-0 flex-[1_1_300px]">
        <div className="flex flex-wrap items-center gap-3">
          <h2
            id="titulo-saldo"
            className="text-[17px] font-semibold text-muted-foreground"
          >
            Saldo previsto
          </h2>
          <span
            className={cn(
              "inline-flex h-[30px] items-center rounded-full px-3.5 text-sm font-bold text-primary-foreground",
              saldo_previsto >= 0
                ? "bg-linear-to-b from-(--acc-hi) to-(--acc-lo)"
                : "bg-[#ffb0b0]",
            )}
          >
            {situacao}
          </span>
        </div>
        <p className="mt-3.5 flex items-start gap-2 leading-[0.95] font-[750] tracking-[-0.045em] tabular-nums [text-shadow:0_0_48px_color-mix(in_srgb,var(--acc)_16%,transparent)]">
          <span className="pt-1 text-2xl font-medium tracking-normal text-muted-foreground">
            R$
          </span>
          {/* O tamanho encolhe conforme o número de caracteres. */}
          <span
            aria-hidden
            className="whitespace-nowrap"
            style={{
              fontSize: `min(5.25rem, calc((100cqi - 2.75rem) * ${(1.75 / exato.length).toFixed(3)}))`,
            }}
          >
            {formatarDecimal(Math.round(contado * 100) / 100)}
          </span>
          <span className="sr-only">{exato}</span>
        </p>
        <p className="mt-4 max-w-md text-muted-foreground">
          Vencimento de {formatarData(periodo.de)} a{" "}
          {formatarData(periodo.ate)}. É o que entra menos o que sai, contando
          o que já venceu.
        </p>
      </div>
      <Balanca entra={a_receber} sai={a_pagar} />
    </Bloco>
  );
}
