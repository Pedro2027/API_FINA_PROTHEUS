import Form from "next/form";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Bloco } from "./bloco";
import { FOCO, PILULA_ESCURA, TOQUE } from "./estilos";

const SUGESTOES = [
  "Quais contas vencem esta semana?",
  "Quem está há mais de 90 dias sem pagar?",
  "Exportar contas a pagar do mês",
];

/** Abre o chat com a pergunta preenchida (/chat?pergunta=...), sem enviar. */
export function Assistente() {
  return (
    <Bloco aria-labelledby="titulo-assistente" className="p-4 sm:p-6">
      <h2 id="titulo-assistente" className="sr-only">
        Pergunte ao assistente
      </h2>
      <Form
        action="/chat"
        className="flex items-center gap-2.5 rounded-[30px] border border-border bg-background py-1.5 pr-1.5 pl-5 shadow-[inset_0_2px_6px_rgb(0_0_0/50%)] focus-within:border-(--acc)/60"
      >
        <label htmlFor="pergunta-painel" className="sr-only">
          Sua pergunta
        </label>
        <input
          id="pergunta-painel"
          name="pergunta"
          required
          maxLength={500}
          autoComplete="off"
          placeholder="Pergunte sobre suas contas"
          className="h-12 w-0 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          className={cn(
            "reflexo h-12 shrink-0 rounded-full px-4 font-bold sm:px-5.5",
            TOQUE,
            FOCO,
          )}
        >
          Perguntar
        </button>
      </Form>
      <ul className="mt-3 flex flex-wrap gap-2">
        {SUGESTOES.map((sugestao) => (
          <li key={sugestao}>
            <Link
              href={`/chat?pergunta=${encodeURIComponent(sugestao)}`}
              className={cn(PILULA_ESCURA, "h-auto min-h-11 py-2")}
            >
              {sugestao}
            </Link>
          </li>
        ))}
      </ul>
    </Bloco>
  );
}
