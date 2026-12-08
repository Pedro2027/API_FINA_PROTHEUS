import type { ReactNode } from "react";

export function PaginaConsulta({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{titulo}</h1>
        <p className="text-sm text-muted-foreground">
          Consulte os títulos por período de vencimento e exporte o resultado.
        </p>
      </header>
      {children}
    </main>
  );
}
