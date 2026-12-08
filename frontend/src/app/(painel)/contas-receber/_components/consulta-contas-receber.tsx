"use client";

import { ConsultaTitulos } from "@/components/consulta-titulos/consulta-titulos";
import { listarContasReceber } from "@/lib/api/contas-receber";

// Fica em um componente de cliente porque funções não passam de um Server
// Component (page.tsx) para o cliente.
export function ConsultaContasReceber() {
  return (
    <ConsultaTitulos
      campoParte="cliente"
      rotuloParte="Cliente"
      tipoExportacao="contas_receber"
      buscarTitulos={listarContasReceber}
      obterParte={(conta) => ({
        codigo: conta.cliente_codigo,
        nome: conta.cliente_nome,
      })}
    />
  );
}
