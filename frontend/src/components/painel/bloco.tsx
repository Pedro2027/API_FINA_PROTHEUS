"use client";

import type { ComponentProps, PointerEvent } from "react";
import { cn } from "@/lib/utils";

/** Move a luz do bloco. Só com mouse: no toque ela ficaria presa. */
function acender(evento: PointerEvent<HTMLElement>) {
  if (evento.pointerType !== "mouse") return;
  const elemento = evento.currentTarget;
  const area = elemento.getBoundingClientRect();
  elemento.style.setProperty("--mx", `${evento.clientX - area.left}px`);
  elemento.style.setProperty("--my", `${evento.clientY - area.top}px`);
}

function apagar(evento: PointerEvent<HTMLElement>) {
  evento.currentTarget.style.removeProperty("--mx");
  evento.currentTarget.style.removeProperty("--my");
}

export function Bloco({
  as = "section",
  className,
  ...props
}: ComponentProps<"section"> & { as?: "section" | "aside" | "div" }) {
  // As três aceitam os mesmos atributos usados aqui.
  const Elemento = as as "section";
  return (
    <Elemento
      className={cn("bloco", className)}
      onPointerMove={acender}
      onPointerLeave={apagar}
      {...props}
    />
  );
}
