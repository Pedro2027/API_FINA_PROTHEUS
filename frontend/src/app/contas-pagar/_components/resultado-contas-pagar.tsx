import { Loader2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatarData, formatarMoeda } from "@/lib/formatters";
import type { StatusTitulo } from "@/types/api";
import type { Consulta } from "./consulta-contas-pagar";

const STATUS: Record<StatusTitulo, { label: string; className: string }> = {
  aberto: { label: "Aberto", className: "bg-blue-100 text-blue-800" },
  vencido: { label: "Vencido", className: "bg-red-100 text-red-800" },
  pago: { label: "Pago", className: "bg-emerald-100 text-emerald-800" },
};

interface Props {
  consulta: Consulta;
  onPagina: (page: number) => void;
}

function Mensagem({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

export function ResultadoContasPagar({ consulta, onPagina }: Props) {
  if (consulta.estado === "inicial") {
    return (
      <Mensagem>
        Informe o período de vencimento e clique em Consultar.
      </Mensagem>
    );
  }

  if (consulta.estado === "carregando") {
    return (
      <div role="status">
        <Mensagem>
          <Loader2Icon className="size-4 animate-spin" aria-hidden />
          Consultando títulos...
        </Mensagem>
      </div>
    );
  }

  if (consulta.estado === "erro") {
    return (
      <div
        role="alert"
        className="rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-12 text-center text-sm text-destructive"
      >
        {consulta.mensagem}
      </div>
    );
  }

  const { dados, paginacao } = consulta.resposta;

  if (paginacao.total === 0) {
    return <Mensagem>Nenhum título encontrado para esses filtros.</Mensagem>;
  }

  const { filtros } = consulta;
  const paginas = Math.ceil(paginacao.total / paginacao.page_size);

  return (
    <section aria-label="Resultado" className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {paginacao.total} {paginacao.total === 1 ? "título" : "títulos"} com
        vencimento de {formatarData(filtros.vencimento_de)} a{" "}
        {formatarData(filtros.vencimento_ate)}
        {filtros.filial && ` · filial ${filtros.filial}`}
        {filtros.status && ` · ${STATUS[filtros.status].label.toLowerCase()}`}
        {filtros.fornecedor && ` · fornecedor "${filtros.fornecedor}"`}
      </p>

      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Filial</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Parcela</TableHead>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Emissão</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="text-right">Saldo</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dados.map((conta) => (
              <TableRow
                key={`${conta.filial}-${conta.titulo}-${conta.parcela}-${conta.fornecedor_codigo}`}
              >
                <TableCell>{conta.filial}</TableCell>
                <TableCell>{conta.titulo}</TableCell>
                <TableCell>{conta.parcela || "-"}</TableCell>
                <TableCell>
                  <span className="text-muted-foreground">
                    {conta.fornecedor_codigo}
                  </span>{" "}
                  {conta.fornecedor_nome}
                </TableCell>
                <TableCell>{formatarData(conta.emissao)}</TableCell>
                <TableCell>{formatarData(conta.vencimento)}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatarMoeda(conta.valor)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatarMoeda(conta.saldo)}
                </TableCell>
                <TableCell>
                  <Badge className={STATUS[conta.status].className}>
                    {STATUS[conta.status].label}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <nav
        aria-label="Paginação"
        className="flex items-center justify-end gap-3 text-sm"
      >
        <span className="text-muted-foreground">
          Página {paginacao.page} de {paginas}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={paginacao.page <= 1}
          onClick={() => onPagina(paginacao.page - 1)}
        >
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={paginacao.page >= paginas}
          onClick={() => onPagina(paginacao.page + 1)}
        >
          Próxima
        </Button>
      </nav>
    </section>
  );
}
