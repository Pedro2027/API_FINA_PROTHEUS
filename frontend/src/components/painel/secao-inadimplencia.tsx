import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  contarTitulos,
  formatarInteiro,
  formatarMoeda,
  formatarMoedaCurta,
} from "@/lib/formatters";
import type {
  ClienteEmAtraso,
  FaixaAtraso,
  Inadimplencia,
  TotalFaixa,
} from "@/types/resumo";
import { Vazio } from "./estados";

const FAIXAS: { faixa: FaixaAtraso; rotulo: string }[] = [
  { faixa: "1-30", rotulo: "1 a 30 dias" },
  { faixa: "31-60", rotulo: "31 a 60 dias" },
  { faixa: "61-90", rotulo: "61 a 90 dias" },
  { faixa: "+90", rotulo: "+90 dias" },
];

const ALTURA_MAXIMA = 140;

function Faixas({ faixas }: { faixas: TotalFaixa[] }) {
  const linhas = FAIXAS.map(({ faixa, rotulo }) => {
    const total = faixas.find((item) => item.faixa === faixa);
    return {
      rotulo,
      valor: total?.valor ?? 0,
      quantidade: total?.quantidade ?? 0,
    };
  });
  const maior = Math.max(...linhas.map(({ valor }) => valor));

  return (
    <>
      {/* Em tela estreita as colunas viram lista. */}
      <ul className="divide-y text-sm sm:hidden">
        {linhas.map(({ rotulo, valor, quantidade }) => (
          <li key={rotulo} className="flex items-baseline gap-3 py-2.5">
            <span className="flex-1">{rotulo}</span>
            <span className="text-muted-foreground tabular-nums">
              {contarTitulos(quantidade)}
            </span>
            <span className="min-w-24 text-right font-medium tabular-nums">
              {formatarMoeda(valor)}
            </span>
          </li>
        ))}
      </ul>

      <ul className="grid grid-cols-4 text-center text-sm max-sm:hidden">
        {linhas.map(({ rotulo, valor, quantidade }) => (
          <li key={rotulo}>
            <Tooltip>
              <TooltipTrigger
                aria-label={`${rotulo}: ${formatarMoeda(valor)} vencido, ${contarTitulos(quantidade)}`}
                className="w-full cursor-default rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span
                  className="flex flex-col items-center justify-end gap-1.5 border-b"
                  style={{ height: ALTURA_MAXIMA + 28 }}
                >
                  <span className="font-medium tabular-nums">
                    {formatarMoedaCurta(valor)}
                  </span>
                  {valor > 0 && (
                    <span
                      className="w-6 shrink-0 rounded-t-[4px] bg-vencido"
                      style={{
                        height: Math.max((valor / maior) * ALTURA_MAXIMA, 2),
                      }}
                    />
                  )}
                </span>
                <span className="block pt-2">{rotulo}</span>
                <span className="block pb-1 text-muted-foreground tabular-nums">
                  {contarTitulos(quantidade)}
                </span>
              </TooltipTrigger>
              <TooltipContent className="animate-none! tabular-nums">
                {formatarMoeda(valor)} vencido, {contarTitulos(quantidade)}
              </TooltipContent>
            </Tooltip>
          </li>
        ))}
      </ul>
    </>
  );
}

function Clientes({ clientes }: { clientes: ClienteEmAtraso[] }) {
  return (
    <Table aria-labelledby="titulo-clientes">
      <TableHeader className="[&_th]:font-normal [&_th]:text-muted-foreground">
        <TableRow className="hover:bg-transparent">
          <TableHead scope="col" className="pl-0">
            Cliente
          </TableHead>
          <TableHead scope="col" className="px-3 text-right">
            Valor vencido
          </TableHead>
          <TableHead scope="col" className="pr-0 pl-3 text-right">
            Títulos
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {clientes.map((cliente) => (
          <TableRow
            key={cliente.cliente_codigo}
            className="hover:bg-transparent"
          >
            <TableHead
              scope="row"
              className="h-auto min-w-40 py-2 pr-3 pl-0 font-normal whitespace-normal"
            >
              {cliente.cliente_nome}
            </TableHead>
            <TableCell className="px-3 text-right font-medium tabular-nums">
              {formatarMoeda(cliente.valor)}
            </TableCell>
            <TableCell className="pr-0 pl-3 text-right tabular-nums">
              {formatarInteiro(cliente.quantidade)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** A rota não recebe período: os atrasos são os de hoje, de todas as datas. */
export function SecaoInadimplencia({
  inadimplencia,
}: {
  inadimplencia: Inadimplencia;
}) {
  const { total, faixas, maiores_clientes } = inadimplencia;

  return (
    <div className="grid gap-x-12 gap-y-8 border-t pt-6 lg:grid-cols-[24rem_1fr]">
      <section
        aria-labelledby="titulo-faixas"
        className="flex min-w-0 flex-col gap-4"
      >
        <div>
          <h2 id="titulo-faixas" className="font-semibold">
            Vencido a receber, por atraso
          </h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            {formatarMoeda(total)} vencidos até hoje. O período acima não muda
            este quadro.
          </p>
        </div>
        {total > 0 ? (
          <Faixas faixas={faixas} />
        ) : (
          <Vazio titulo="Nenhum título vencido a receber" />
        )}
      </section>

      {maiores_clientes.length > 0 && (
        <section
          aria-labelledby="titulo-clientes"
          className="flex min-w-0 flex-col gap-2"
        >
          <h2 id="titulo-clientes" className="font-semibold">
            Maiores clientes em atraso
          </h2>
          <Clientes clientes={maiores_clientes} />
        </section>
      )}
    </div>
  );
}
