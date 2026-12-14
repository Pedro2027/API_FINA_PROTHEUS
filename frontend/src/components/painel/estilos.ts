export const FOCO = "outline-none focus-visible:ring-3 focus-visible:ring-ring";

/** Toque em botões: troca de cor e um leve encolher ao pressionar. */
export const TOQUE =
  "transition-[color,background-color,border-color,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";

/** Link em linha com o texto. A altura mínima dá o alvo de 44px. */
export const LINK = `inline-flex min-h-11 items-center rounded-md font-semibold text-foreground underline decoration-muted-foreground/60 underline-offset-4 hover:decoration-foreground ${FOCO}`;

export const PILULA_ESCURA = `inline-flex h-11 items-center justify-center rounded-full border border-border bg-popover px-4 text-sm text-foreground hover:bg-accent ${TOQUE} ${FOCO}`;

export const TITULO_BLOCO = "text-[22px] font-bold tracking-tight text-balance";

/** Etiqueta sobre um gráfico, com o valor do trecho apontado. */
export const BALAO =
  "pointer-events-none absolute z-20 w-max max-w-[15rem] rounded-2xl bg-foreground px-3 py-2 text-[13px] font-bold text-background tabular-nums shadow-[0_10px_30px_-8px_rgb(0_0_0/70%)]";

export const NOME_DO_LADO = { receber: "A receber", pagar: "A pagar" } as const;

export const COR_DO_LADO = {
  receber: "var(--rec)",
  pagar: "var(--pag)",
} as const;
