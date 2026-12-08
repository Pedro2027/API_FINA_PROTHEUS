"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowDownCircleIcon,
  ArrowUpCircleIcon,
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
  { href: "/contas-pagar", rotulo: "Contas a pagar", Icone: ArrowUpCircleIcon },
  {
    href: "/contas-receber",
    rotulo: "Contas a receber",
    Icone: ArrowDownCircleIcon,
  },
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
                <SidebarMenuItem>
                  {/* aria-disabled mantém o item alcançável pelo teclado. */}
                  <SidebarMenuButton type="button" aria-disabled="true">
                    <MessageSquareIcon aria-hidden />
                    <span className="flex-1">Chat com IA</span>
                    <span className="shrink-0 rounded-full border px-2 text-xs">
                      em breve
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}
