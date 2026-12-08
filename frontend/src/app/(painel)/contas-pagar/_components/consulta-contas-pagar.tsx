"use client";

import { ConsultaTitulos } from "@/components/consulta-titulos/consulta-titulos";
import { listarContasPagar } from "@/lib/api/contas-pagar";

// Fica em um componente de cliente porque funções não passam de um Server
// Component (page.tsx) para o cliente.
export function ConsultaContasPagar() {
  return (
    <ConsultaTitulos
      campoParte="fornecedor"
      rotuloParte="Fornecedor"
      tipoExportacao="contas_pagar"
      buscarTitulos={listarContasPagar}
      obterParte={(conta) => ({
        codigo: conta.fornecedor_codigo,
        nome: conta.fornecedor_nome,
      })}
    />
  );
}
