"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { filtrosDoPainel, queryDosFiltros } from "@/lib/periodo";
import type { FiltrosResumo } from "@/types/resumo";
import { BOTAO } from "./estilos";

export function FiltrosPainel() {
  const filtros = filtrosDoPainel(useSearchParams());
  // A chave refaz os campos quando a URL muda (ex.: botão voltar).
  return <Formulario key={queryDosFiltros(filtros)} filtros={filtros} />;
}

function Formulario({ filtros }: { filtros: FiltrosResumo }) {
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);

  function aplicar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const de = String(dados.get("vencimento_de"));
    const ate = String(dados.get("vencimento_ate"));

    if (!de || !ate) {
      setErro("Preencha as duas datas.");
      return;
    }
    if (de > ate) {
      setErro("A data inicial não pode ser depois da final.");
      return;
    }
    setErro(null);
    const query = queryDosFiltros({
      vencimento_de: de,
      vencimento_ate: ate,
      filial: String(dados.get("filial")).trim(),
    });
    router.push(`/?${query}`, { scroll: false });
  }

  const erroPeriodo = {
    "aria-invalid": Boolean(erro),
    "aria-describedby": erro ? "painel-erro-periodo" : undefined,
  };

  return (
    <form
      noValidate
      onSubmit={aplicar}
      className="flex flex-col gap-2 max-sm:w-full"
    >
      <div className="grid grid-cols-2 items-end gap-2 sm:flex">
        <div className="flex flex-col gap-2">
          <Label htmlFor="painel-de">Vencimento de</Label>
          <Input
            id="painel-de"
            name="vencimento_de"
            type="date"
            required
            defaultValue={filtros.vencimento_de}
            {...erroPeriodo}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="painel-ate">até</Label>
          <Input
            id="painel-ate"
            name="vencimento_ate"
            type="date"
            required
            defaultValue={filtros.vencimento_ate}
            {...erroPeriodo}
          />
        </div>
        <div className="flex flex-col gap-2 sm:w-36">
          <Label htmlFor="painel-filial">Filial</Label>
          <Input
            id="painel-filial"
            name="filial"
            placeholder="Todas (ex.: 01)"
            autoComplete="off"
            defaultValue={filtros.filial}
          />
        </div>
        <Button type="submit" variant="outline" className={BOTAO}>
          Aplicar
        </Button>
      </div>
      {erro && (
        <p
          id="painel-erro-periodo"
          role="alert"
          className="text-sm text-destructive"
        >
          {erro}
        </p>
      )}
    </form>
  );
}
