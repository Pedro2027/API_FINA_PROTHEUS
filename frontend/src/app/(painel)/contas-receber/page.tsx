import type { Metadata } from "next";
import { PaginaConsulta } from "@/components/consulta-titulos/pagina-consulta";
import { ConsultaContasReceber } from "./_components/consulta-contas-receber";

export const metadata: Metadata = {
  title: "Contas a receber | ERP Copilot",
};

export default function ContasReceberPage() {
  return (
    <PaginaConsulta titulo="Contas a receber">
      <ConsultaContasReceber />
    </PaginaConsulta>
  );
}
