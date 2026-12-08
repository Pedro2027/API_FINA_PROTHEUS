import { useId, type FormEvent, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { StatusTitulo } from "@/types/api";

export interface CamposFiltro {
  de: string;
  ate: string;
  filial: string;
  status: StatusTitulo | "todos";
  /** Fornecedor ou cliente, conforme a tela. */
  parte: string;
}

export const FILTROS_VAZIOS: CamposFiltro = {
  de: "",
  ate: "",
  filial: "",
  status: "todos",
  parte: "",
};

const OPCOES_STATUS: { value: CamposFiltro["status"]; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "aberto", label: "Aberto" },
  { value: "vencido", label: "Vencido" },
  { value: "pago", label: "Pago" },
];

interface Props {
  campos: CamposFiltro;
  erro: string | null;
  rotuloParte: string;
  onChange: (campos: CamposFiltro) => void;
  onSubmit: (evento: FormEvent<HTMLFormElement>) => void;
  /** Botões de ação do formulário. */
  children: ReactNode;
}

export function FiltrosForm({
  campos,
  erro,
  rotuloParte,
  onChange,
  onSubmit,
  children,
}: Props) {
  const id = useId();

  function alterar<C extends keyof CamposFiltro>(
    campo: C,
    valor: CamposFiltro[C],
  ) {
    onChange({ ...campos, [campo]: valor });
  }

  const erroPeriodo = {
    "aria-invalid": Boolean(erro),
    "aria-describedby": erro ? `${id}-erro-periodo` : undefined,
  };

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-4 rounded-xl border p-4"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-vencimento-de`}>Vencimento de *</Label>
          <Input
            id={`${id}-vencimento-de`}
            type="date"
            required
            value={campos.de}
            onChange={(e) => alterar("de", e.target.value)}
            {...erroPeriodo}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-vencimento-ate`}>Vencimento até *</Label>
          <Input
            id={`${id}-vencimento-ate`}
            type="date"
            required
            value={campos.ate}
            onChange={(e) => alterar("ate", e.target.value)}
            {...erroPeriodo}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-filial`}>Filial</Label>
          <Input
            id={`${id}-filial`}
            placeholder="Todas (ex.: 01)"
            value={campos.filial}
            onChange={(e) => alterar("filial", e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-status`}>Status</Label>
          <Select
            items={OPCOES_STATUS}
            value={campos.status}
            onValueChange={(valor) => alterar("status", valor ?? "todos")}
          >
            <SelectTrigger id={`${id}-status`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {OPCOES_STATUS.map((opcao) => (
                <SelectItem key={opcao.value} value={opcao.value}>
                  {opcao.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-parte`}>{rotuloParte}</Label>
          <Input
            id={`${id}-parte`}
            placeholder="Código ou nome"
            value={campos.parte}
            onChange={(e) => alterar("parte", e.target.value)}
          />
        </div>
      </div>

      {erro && (
        <p id={`${id}-erro-periodo`} role="alert" className="text-sm text-destructive">
          {erro}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2">{children}</div>
    </form>
  );
}
