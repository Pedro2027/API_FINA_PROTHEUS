"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowDownCircleIcon,
  ArrowUpCircleIcon,
  LayoutGridIcon,
  MessageSquareIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const ITENS = [
  { href: "/", rotulo: "Painel", Icone: LayoutGridIcon },
  { href: "/contas-pagar", rotulo: "Contas a pagar", Icone: ArrowUpCircleIcon },
  {
    href: "/contas-receber",
    rotulo: "Contas a receber",
    Icone: ArrowDownCircleIcon,
  },
  { href: "/chat", rotulo: "Chat com IA", Icone: MessageSquareIcon },
];

export function MenuLateral() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar>
      {/* O espaço no topo, em tela estreita, é do botão de fechar. */}
      <SidebarContent className="max-md:pt-10">
        <nav aria-label="Menu principal">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {ITENS.map(({ href, rotulo, Icone }) => {
                  const ativo =
                    pathname === href || pathname.startsWith(`${href}/`);
                  return (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton
                        isActive={ativo}
                        className="data-active:bg-sidebar-primary data-active:text-sidebar-primary-foreground"
                        render={
                          <Link
                            href={href}
                            aria-current={ativo ? "page" : undefined}
                            // Em telas pequenas o menu fecha ao escolher.
                            onClick={() => setOpenMobile(false)}
                          />
                        }
                      >
                        <Icone aria-hidden />
                        <span>{rotulo}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}
