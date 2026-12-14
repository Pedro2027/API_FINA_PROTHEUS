import Form from "next/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BOTAO } from "./estilos";

/** Abre o chat com a pergunta preenchida (/chat?pergunta=...). */
export function CampoPergunta() {
  return (
    <Form action="/chat" className="flex flex-col gap-2">
      <Label htmlFor="pergunta-painel">Pergunte ao assistente</Label>
      <div className="flex gap-2">
        <Input
          id="pergunta-painel"
          name="pergunta"
          required
          maxLength={500}
          autoComplete="off"
          placeholder="Ex.: quais títulos estão vencidos?"
          className="h-9"
        />
        <Button type="submit" size="lg" className={BOTAO}>
          Perguntar
        </Button>
      </div>
    </Form>
  );
}
