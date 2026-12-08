import type { Metadata } from "next";
import { ConsultaContasPagar } from "./_components/consulta-contas-pagar";

export const metadata: Metadata = {
  title: "Contas a pagar | ERP Copilot",
};

export default function ContasPagarPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Contas a pagar</h1>
        <p className="text-sm text-muted-foreground">
          Consulte os títulos por período de vencimento e exporte o resultado.
        </p>
      </header>
      <ConsultaContasPagar />
    </main>
  );
}
