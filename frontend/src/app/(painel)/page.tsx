import type { Metadata } from "next";
import { Suspense } from "react";
import { Assistente } from "@/components/painel/assistente";
import { Carregando } from "@/components/painel/estados";
import { Painel } from "@/components/painel/painel";
import { dadosDeExemplo } from "@/lib/api/resumo";

export const metadata: Metadata = {
  title: "Painel | ERP Copilot",
};

// O painel lê a query string e a data de hoje, que só existem na hora do
// acesso: fica em Suspense para o restante da página sair pronto do build.
export default function PainelPage() {
  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-4">
      <Suspense
        fallback={
          <Carregando texto="Carregando o painel..." className="min-h-96" />
        }
      >
        <Painel />
      </Suspense>
      <Assistente />
      {dadosDeExemplo && (
        <p className="mx-2 text-[13px] text-muted-foreground">
          Dados de exemplo, não são do seu ERP.
        </p>
      )}
    </main>
  );
}
