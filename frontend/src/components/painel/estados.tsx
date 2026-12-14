import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BOTAO } from "./estilos";

const PULSO = "motion-reduce:animate-none";

export function CarregandoFiltros() {
  return (
    <Skeleton
      className={`h-30 w-full sm:h-[3.375rem] sm:w-[34rem] ${PULSO}`}
    />
  );
}

export function CarregandoResumo() {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">Carregando o resumo do período...</span>
      <Skeleton className={`h-5 w-40 ${PULSO}`} />
      <Skeleton className={`h-48 ${PULSO}`} />
    </div>
  );
}

export function CarregandoInadimplencia() {
  return (
    <div
      role="status"
      className="grid gap-10 border-t pt-6 lg:grid-cols-[24rem_1fr]"
    >
      <span className="sr-only">Carregando os atrasos...</span>
      <Skeleton className={`h-64 ${PULSO}`} />
      <Skeleton className={`h-64 ${PULSO}`} />
    </div>
  );
}

const ERROS: Record<string, { titulo: string; orientacao: string }> = {
  ERP_INDISPONIVEL: {
    titulo: "O ERP não respondeu",
    orientacao:
      "Espere um minuto e tente de novo. Se continuar, avise quem cuida do Protheus na sua empresa.",
  },
  PARAMETRO_INVALIDO: {
    titulo: "Período ou filial não aceitos",
    orientacao: "Confira as datas e o código da filial e aplique de novo.",
  },
  SEM_PERMISSAO: {
    titulo: "Você não tem acesso a estes dados",
    orientacao:
      "Escolha outra filial ou peça o acesso a quem administra o sistema.",
  },
  LIMITE_EXCEDIDO: {
    titulo: "Muitas consultas em pouco tempo",
    orientacao: "Espere um minuto e tente de novo.",
  },
};

const ERRO_PADRAO = {
  titulo: "Não deu para carregar os números",
  orientacao: "Tente de novo em um minuto. Se continuar, avise o suporte.",
};

export function ErroPainel({
  codigo,
  onTentar,
}: {
  codigo: string;
  onTentar: () => void;
}) {
  const { titulo, orientacao } = ERROS[codigo] ?? ERRO_PADRAO;
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border px-4 py-6"
    >
      <div>
        <p className="font-medium">{titulo}</p>
        <p className="text-sm text-muted-foreground">{orientacao}</p>
      </div>
      <Button variant="outline" className={BOTAO} onClick={onTentar}>
        Tentar de novo
      </Button>
    </div>
  );
}

export function Vazio({
  titulo,
  children,
}: {
  titulo: string;
  children?: React.ReactNode;
}) {
  return (
    <div role="status" className="rounded-xl border border-dashed px-4 py-10 text-center">
      <p className="font-medium">{titulo}</p>
      {children && (
        <p className="text-sm text-muted-foreground">{children}</p>
      )}
    </div>
  );
}
