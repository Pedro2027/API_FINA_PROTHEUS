import { MenuLateral } from "@/components/app-shell/menu-lateral";

export default function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // --moldura: altura ocupada pela casca, para telas que usam a altura toda.
    <div className="fundo flex min-h-svh flex-col gap-4 p-3 [--moldura:7.5rem] md:flex-row md:p-4 md:[--moldura:2rem]">
      <MenuLateral />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
