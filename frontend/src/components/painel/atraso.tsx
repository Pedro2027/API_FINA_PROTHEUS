import { useState } from "react";
import {
  contarTitulos,
  formatarMoeda,
  formatarMoedaCurta,
  formatarPercentual,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { FaixaAtraso, Inadimplencia } from "@/types/resumo";
import { Bloco } from "./bloco";
import { BALAO, FOCO, TITULO_BLOCO } from "./estilos";

/** Vermelho mais escuro = mais tempo de atraso. */
const FAIXAS: { faixa: FaixaAtraso; rotulo: string; cor: string }[] = [
  { faixa: "1-30", rotulo: "1 a 30 dias", cor: "#ffb0b0" },
  { faixa: "31-60", rotulo: "31 a 60 dias", cor: "#ff8080" },
  { faixa: "61-90", rotulo: "61 a 90 dias", cor: "#f25555" },
  { faixa: "+90", rotulo: "Mais de 90 dias", cor: "#c93636" },
];

/** A rota não recebe período: os atrasos são os de hoje, de todas as datas. */
export function Atraso({ inadimplencia }: { inadimplencia: Inadimplencia }) {
  const [escolhida, setSelecionada] = useState<FaixaAtraso | null>(null);
  const { total } = inadimplencia;
  const faixas = FAIXAS.map((faixa) => {
    const dados = inadimplencia.faixas.find((f) => f.faixa === faixa.faixa);
    return {
      ...faixa,
      valor: dados?.valor ?? 0,
      quantidade: dados?.quantidade ?? 0,
    };
  });
  const soma = faixas.reduce((s, f) => s + f.valor, 0);
  // Sem escolha, abre na primeira faixa que tem valor.
  const selecionada =
    escolhida ?? faixas.find((f) => f.valor > 0)?.faixa ?? "1-30";
  const indice = faixas.findIndex((f) => f.faixa === selecionada);
  const atual = faixas[indice];
  // Meio do trecho selecionado, para o balão não sair pelas bordas.
  const antes = faixas.slice(0, indice).reduce((s, f) => s + f.valor, 0);
  const meio = soma > 0 ? ((antes + atual.valor / 2) / soma) * 100 : 50;

  return (
    <Bloco
      aria-labelledby="titulo-atraso"
      className="flex-[2_1_520px] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titulo-atraso" className={TITULO_BLOCO}>
          Quanto tempo está atrasado
        </h2>
        <span className="text-[15px] text-muted-foreground tabular-nums">
          A receber vencido: {formatarMoeda(total)}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Tudo o que está vencido hoje, sem depender do período escolhido.
      </p>

      {total > 0 ? (
        <>
          <div className="relative mt-14 flex h-16 gap-1">
            <span
              aria-hidden
              className={`${BALAO} bottom-[calc(100%+8px)]`}
              style={{ left: `${meio}%`, transform: `translateX(-${meio}%)` }}
            >
              {formatarMoeda(atual.valor)}, {contarTitulos(atual.quantidade)}
            </span>
            {faixas.map((f) => (
              <button
                key={f.faixa}
                type="button"
                aria-pressed={f.faixa === selecionada}
                aria-label={`${f.rotulo}: ${formatarMoeda(f.valor)}, ${contarTitulos(f.quantidade)}`}
                onClick={() => setSelecionada(f.faixa)}
                onFocus={() => setSelecionada(f.faixa)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setSelecionada(f.faixa);
                }}
                className={cn(
                  "cresce h-full min-w-11 basis-0 rounded-[18px] opacity-45 shadow-[inset_0_1px_0_rgb(255_255_255/35%)] transition-[opacity,scale] duration-200 ease-out active:scale-[0.97] aria-pressed:opacity-100 motion-reduce:transition-none",
                  FOCO,
                )}
                style={{ flexGrow: f.valor, background: f.cor }}
              />
            ))}
          </div>

          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {faixas.map((f) => (
              <li key={f.faixa}>
                <span className="flex items-center gap-2 text-[15px] font-bold tabular-nums">
                  <span
                    aria-hidden
                    className="size-2.5 flex-none rounded-full"
                    style={{ background: f.cor }}
                  />
                  {formatarMoedaCurta(f.valor)}
                </span>
                <span className="block text-[13px] text-muted-foreground">
                  {f.rotulo}
                </span>
              </li>
            ))}
          </ul>

          <p
            aria-live="polite"
            className="mt-5 rounded-[18px] border border-border bg-black/25 px-4.5 py-3.5 text-[15px]"
          >
            {atual.rotulo}: {formatarMoeda(atual.valor)} em{" "}
            {contarTitulos(atual.quantidade)},{" "}
            {formatarPercentual(atual.valor / total)} de tudo que está vencido.
          </p>
        </>
      ) : (
        <p className="mt-6 text-muted-foreground">
          Nenhum título a receber está vencido.
        </p>
      )}
    </Bloco>
  );
}
