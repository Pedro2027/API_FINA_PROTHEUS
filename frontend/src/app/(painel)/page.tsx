import type { Metadata } from "next";
import { Suspense } from "react";
import { CampoPergunta } from "@/components/painel/campo-pergunta";
import { ConteudoPainel } from "@/components/painel/conteudo-painel";
import {
  CarregandoFiltros,
  CarregandoInadimplencia,
  CarregandoResumo,
} from "@/components/painel/estados";
import { FiltrosPainel } from "@/components/painel/filtros-painel";
import { dadosDeExemplo } from "@/lib/api/resumo";

export const metadata: Metadata = {
  title: "Painel | ERP Copilot",
};

// Filtros e conteúdo leem a query string, que só existe na hora do acesso:
// ficam em Suspense para o restante da página sair pronto do build.
export default function PainelPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Painel</h1>
          {dadosDeExemplo && (
            <p className="text-sm text-muted-foreground">
              Dados de exemplo, não são do seu ERP.
            </p>
          )}
        </div>
        <Suspense fallback={<CarregandoFiltros />}>
          <FiltrosPainel />
        </Suspense>
      </header>

      <CampoPergunta />

      <Suspense
        fallback={
          <>
            <CarregandoResumo />
            <CarregandoInadimplencia />
          </>
        }
      >
        <ConteudoPainel />
      </Suspense>
    </main>
  );
}
