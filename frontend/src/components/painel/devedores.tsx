import { useState } from "react";
import Link from "next/link";
import { contarTitulos, formatarMoeda, iniciais } from "@/lib/formatters";
import type { ClienteEmAtraso } from "@/types/resumo";
import { Bloco } from "./bloco";
import { LINK, TITULO_BLOCO } from "./estilos";

const VISIVEIS = 5;

export function Devedores({
  clientes,
  query,
}: {
  clientes: ClienteEmAtraso[];
  query: string;
}) {
  const [todos, setTodos] = useState(false);
  const mostrados = todos ? clientes : clientes.slice(0, VISIVEIS);

  return (
    <Bloco
      aria-labelledby="titulo-devedores"
      className="flex-[1_1_300px] p-6 sm:p-7"
    >
      <h2 id="titulo-devedores" className={TITULO_BLOCO}>
        Quem mais deve
      </h2>
      {clientes.length === 0 ? (
        <p className="mt-3 text-muted-foreground">Nenhum cliente em atraso.</p>
      ) : (
        <ol id="lista-devedores" className="mt-3">
          {mostrados.map((cliente) => (
            <li
              key={cliente.cliente_codigo}
              className="flex items-center gap-3.5 py-2.5"
            >
              <span
                aria-hidden
                className="flex size-[42px] flex-none items-center justify-center rounded-full bg-accent text-sm font-bold"
              >
                {iniciais(cliente.cliente_nome)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex justify-between gap-2.5 text-[15px] font-semibold">
                  <span className="truncate" title={cliente.cliente_nome}>
                    {cliente.cliente_nome}
                  </span>
                  <span className="flex-none tabular-nums">
                    {formatarMoeda(cliente.valor)}
                  </span>
                </span>
                <span className="mt-0.5 block text-[13px] text-muted-foreground">
                  {contarTitulos(cliente.quantidade)}{" "}
                  {cliente.quantidade === 1 ? "vencido" : "vencidos"}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-1 flex flex-wrap gap-x-5 text-[15px]">
        {clientes.length > VISIVEIS && (
          <button
            type="button"
            aria-expanded={todos}
            aria-controls="lista-devedores"
            onClick={() => setTodos((v) => !v)}
            className={LINK}
          >
            {todos ? "Ver menos" : `Ver os ${clientes.length} maiores`}
          </button>
        )}
        <Link href={`/contas-receber?${query}`} className={LINK}>
          Ver todos os títulos a receber
        </Link>
      </div>
    </Bloco>
  );
}
