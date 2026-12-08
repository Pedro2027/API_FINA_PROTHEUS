import { MenuLateral } from "@/components/app-shell/menu-lateral";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <MenuLateral />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4">
          <SidebarTrigger />
          <span className="font-semibold">ERP Copilot</span>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
