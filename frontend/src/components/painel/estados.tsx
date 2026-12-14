import { cn } from "@/lib/utils";
import { Bloco } from "./bloco";
import { PILULA_ESCURA } from "./estilos";

/** Lugar reservado enquanto os dados não chegam. */
export function Carregando({
  texto,
  className,
}: {
  texto: string;
  className?: string;
}) {
  return (
    <Bloco
      as="div"
      role="status"
      className={cn("flex min-h-52 flex-col gap-4 p-7", className)}
    >
      <span className="sr-only">{texto}</span>
      <span className="h-5 w-40 rounded-full bg-accent motion-safe:animate-pulse" />
      <span className="min-h-20 flex-1 rounded-3xl bg-accent/60 motion-safe:animate-pulse" />
    </Bloco>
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
    orientacao: "Escolha outro período ou confira o código da filial.",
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
  className,
}: {
  codigo: string;
  onTentar: () => void;
  className?: string;
}) {
  const { titulo, orientacao } = ERROS[codigo] ?? ERRO_PADRAO;
  return (
    <Bloco
      as="div"
      role="alert"
      className={cn("flex flex-col items-start gap-3 p-7", className)}
    >
      <div>
        <p className="text-lg font-bold">{titulo}</p>
        <p className="text-muted-foreground">{orientacao}</p>
      </div>
      <button type="button" className={PILULA_ESCURA} onClick={onTentar}>
        Tentar de novo
      </button>
    </Bloco>
  );
}
