import type { Metadata } from "next";
import { PaginaConsulta } from "@/components/consulta-titulos/pagina-consulta";
import { ConsultaContasPagar } from "./_components/consulta-contas-pagar";

export const metadata: Metadata = {
  title: "Contas a pagar | ERP Copilot",
};

export default function ContasPagarPage() {
  return (
    <PaginaConsulta titulo="Contas a pagar">
      <ConsultaContasPagar />
    </PaginaConsulta>
  );
}
