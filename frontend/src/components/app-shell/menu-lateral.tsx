"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
} from "lucide-react";
import { Bloco } from "@/components/painel/bloco";

const ITENS = [
  { href: "/", rotulo: "Painel", Icone: LayoutDashboardIcon },
  { href: "/contas-pagar", rotulo: "Contas a pagar", Icone: ArrowUpRightIcon },
  {
    href: "/contas-receber",
    rotulo: "Contas a receber",
    Icone: ArrowDownLeftIcon,
  },
  { href: "/chat", rotulo: "Chat com IA", Icone: MessageSquareIcon },
];

/** Só ícones: coluna à esquerda, ou barra no topo em tela estreita. */
export function MenuLateral() {
  const pathname = usePathname();

  return (
    <Bloco
      as="aside"
      className="flex shrink-0 items-center justify-between gap-2 rounded-[28px] p-2.5 md:sticky md:top-4 md:h-[calc(100svh-2rem)] md:w-[76px] md:flex-col md:justify-start md:py-3.5"
    >
      <span
        aria-hidden
        className="flex size-11 items-center justify-center rounded-[14px] bg-linear-to-b from-(--acc-hi) to-(--acc-lo) text-[15px] font-extrabold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/70%),0_0_22px_color-mix(in_srgb,var(--acc)_35%,transparent)] md:mb-2.5"
      >
        EC
      </span>
      <nav aria-label="Menu principal" className="flex gap-1.5 md:flex-col">
        {ITENS.map(({ href, rotulo, Icone }) => {
          const ativo = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-label={rotulo}
              title={rotulo}
              aria-current={ativo ? "page" : undefined}
              className="flex size-13 items-center justify-center rounded-[18px] text-muted-foreground outline-none transition-[color,background-color,scale] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.97] aria-[current=page]:bg-foreground aria-[current=page]:text-background aria-[current=page]:shadow-[0_8px_24px_-8px_rgb(242_243_245/45%)] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <Icone aria-hidden className="size-5" />
            </Link>
          );
        })}
      </nav>
      {/* Equilibra o logo para o menu ficar no centro da barra. */}
      <span aria-hidden className="size-11 md:hidden" />
    </Bloco>
  );
}
