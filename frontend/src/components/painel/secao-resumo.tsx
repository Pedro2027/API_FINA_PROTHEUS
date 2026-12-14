import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  contarTitulos,
  formatarData,
  formatarInteiro,
  formatarMoeda,
  formatarPercentual,
} from "@/lib/formatters";
import { queryDosFiltros } from "@/lib/periodo";
import type {
  FiltrosResumo,
  ResumoFinanceiro,
  TotaisTitulos,
} from "@/types/resumo";
import { Vazio } from "./estados";
import { LINK } from "./estilos";

const LINHA = "hover:bg-transparent";
const NUMERO = "px-3 py-3 text-right tabular-nums";

function LinhaTotais({
  rotulo,
  cor,
  totais,
}: {
  rotulo: string;
  cor: string;
  totais: TotaisTitulos;
}) {
  const parteVencida = totais.total > 0 ? totais.vencido / totais.total : 0;
  return (
    <TableRow className={LINHA}>
      <TableHead scope="row" className="py-3 pr-3 pl-0">
        <span className="flex items-center gap-2">
          <span aria-hidden className={`size-2.5 rounded-[2px] ${cor}`} />
          {rotulo}
        </span>
      </TableHead>
      <TableCell className={`${NUMERO} font-semibold`}>
        {formatarMoeda(totais.total)}
      </TableCell>
      <TableCell className={NUMERO}>{formatarMoeda(totais.vencido)}</TableCell>
      <TableCell className={NUMERO}>
        {formatarMoeda(totais.total - totais.vencido)}
      </TableCell>
      <TableCell className={NUMERO}>
        {formatarInteiro(totais.quantidade)}
      </TableCell>
      <TableCell className="py-3 pr-0 pl-3 tabular-nums">
        <span className="flex items-center gap-3">
          <span aria-hidden className="h-2 w-24 shrink-0 bg-muted">
            <span
              className="block h-2 rounded-r-[4px] bg-vencido"
              style={{ width: `${Math.min(parteVencida, 1) * 100}%` }}
            />
          </span>
          {formatarPercentual(parteVencida)} vencido
        </span>
      </TableCell>
    </TableRow>
  );
}

export function SecaoResumo({
  resumo,
  filtros,
}: {
  resumo: ResumoFinanceiro;
  filtros: FiltrosResumo;
}) {
  const { a_receber, a_pagar, saldo_previsto, periodo } = resumo;

  if (a_receber.quantidade === 0 && a_pagar.quantidade === 0) {
    return (
      <Vazio titulo="Nenhum título neste período">
        Mude as datas de vencimento
        {filtros.filial ? " ou a filial" : ""} e aplique de novo.
      </Vazio>
    );
  }

  const query = queryDosFiltros(filtros);
  return (
    <section aria-labelledby="titulo-resumo" className="flex flex-col gap-3">
      <div>
        <h2 id="titulo-resumo" className="font-semibold">
          Resumo do período
        </h2>
        <p className="text-sm text-muted-foreground">
          Vencimento de {formatarData(periodo.de)} a{" "}
          {formatarData(periodo.ate)}
          {filtros.filial && `, filial ${filtros.filial}`}
        </p>
      </div>

      <Table aria-labelledby="titulo-resumo">
        <TableHeader className="[&_th]:font-normal [&_th]:text-muted-foreground">
          <TableRow className={LINHA}>
            <TableHead scope="col" className="pl-0">
              <span className="sr-only">Tipo</span>
            </TableHead>
            <TableHead scope="col" className="px-3 text-right">
              Total
            </TableHead>
            <TableHead scope="col" className="px-3 text-right">
              Vencido
            </TableHead>
            <TableHead scope="col" className="px-3 text-right">
              Em dia
            </TableHead>
            <TableHead scope="col" className="px-3 text-right">
              Títulos
            </TableHead>
            <TableHead scope="col" className="pr-0 pl-3">
              Parte vencida
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <LinhaTotais rotulo="A receber" cor="bg-receber" totais={a_receber} />
          <LinhaTotais rotulo="A pagar" cor="bg-pagar" totais={a_pagar} />
        </TableBody>
      </Table>

      <p className="flex flex-wrap items-baseline gap-x-3 border-t pt-3">
        <span className="text-sm font-medium">Saldo previsto</span>
        <span className="text-lg font-semibold tabular-nums">
          {formatarMoeda(saldo_previsto)}
        </span>
        <span className="text-sm text-muted-foreground">
          a receber menos a pagar
        </span>
      </p>

      <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
        {a_receber.quantidade > 0 && (
          <Link href={`/contas-receber?${query}`} className={LINK}>
            Ver {a_receber.quantidade > 1 && "os "}
            {contarTitulos(a_receber.quantidade)} a receber
          </Link>
        )}
        {a_pagar.quantidade > 0 && (
          <Link href={`/contas-pagar?${query}`} className={LINK}>
            Ver {a_pagar.quantidade > 1 && "os "}
            {contarTitulos(a_pagar.quantidade)} a pagar
          </Link>
        )}
      </div>
    </section>
  );
}
