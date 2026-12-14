import { useLayoutEffect, useRef, useState } from "react";
import { PERIODOS, type PeriodoPronto } from "@/lib/periodo";
import { cn } from "@/lib/utils";
import { FOCO } from "./estilos";

/** Botões de período com uma pílula que desliza até o escolhido. */
export function SeletorPeriodo({
  atual,
  onEscolher,
}: {
  atual: PeriodoPronto | null;
  onEscolher: (periodo: PeriodoPronto) => void;
}) {
  const grupo = useRef<HTMLDivElement>(null);
  const [pilula, setPilula] = useState<{ left: number; width: number } | null>(
    null,
  );

  useLayoutEffect(() => {
    const elemento = grupo.current;
    if (!elemento) return;
    // O observador chama uma vez ao começar e de novo se o tamanho mudar.
    const observador = new ResizeObserver(() => {
      const botao = elemento.querySelector<HTMLElement>('[aria-pressed="true"]');
      setPilula(
        botao ? { left: botao.offsetLeft, width: botao.offsetWidth } : null,
      );
    });
    observador.observe(elemento);
    for (const botao of elemento.querySelectorAll("button")) {
      observador.observe(botao);
    }
    return () => observador.disconnect();
  }, [atual]);

  return (
    <div
      ref={grupo}
      role="group"
      aria-label="Período"
      className="relative flex gap-1 rounded-full border border-border bg-afundado p-1 shadow-[inset_0_2px_6px_rgb(0_0_0/45%)] max-sm:w-full"
    >
      {atual && pilula && (
        <span
          aria-hidden
          className="absolute top-1 h-11 rounded-full bg-linear-to-b from-(--acc-hi) to-(--acc-lo) shadow-[inset_0_1px_0_rgb(255_255_255/70%),0_6px_20px_-4px_color-mix(in_srgb,var(--acc)_55%,transparent)] transition-[left,width] duration-[450ms] ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none"
          style={pilula}
        />
      )}
      {PERIODOS.map(({ id, rotulo }) => (
        <button
          key={id}
          type="button"
          aria-pressed={atual === id}
          onClick={() => onEscolher(id)}
          className={cn(
            "relative z-10 h-11 flex-auto rounded-full px-2.5 text-[13px] font-medium whitespace-nowrap text-muted-foreground transition-[color,scale] duration-200 ease-out hover:text-foreground active:scale-[0.97] motion-reduce:transition-none sm:px-4 sm:text-[15px]",
            FOCO,
            atual === id &&
              "font-bold text-primary-foreground hover:text-primary-foreground",
            atual === id && !pilula && "bg-(--acc)",
          )}
        >
          {rotulo}
        </button>
      ))}
    </div>
  );
}
