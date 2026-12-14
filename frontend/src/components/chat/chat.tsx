"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileDownIcon, Loader2Icon, SendIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/erro";
import {
  enviarMensagem,
  modoDemonstracao,
  urlDoArquivo,
} from "@/lib/api/chat";
import type { ArquivoChat } from "@/types/chat";

const SUGESTOES = [
  "Quais contas tenho a pagar esta semana?",
  "Qual o total a pagar neste mês?",
  "Quais títulos estão vencidos?",
];

interface Mensagem {
  id: number;
  papel: "usuario" | "assistente";
  texto: string;
  arquivos?: ArquivoChat[];
}

interface FalhaEnvio {
  mensagem: string;
  /** Texto que não foi enviado, para tentar de novo sem duplicar a mensagem. */
  texto: string;
}

export function Chat() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [conversaId, setConversaId] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [falha, setFalha] = useState<FalhaEnvio | null>(null);

  // A pergunta que vem do painel (?pergunta=) preenche o campo, sem enviar.
  const pergunta = useSearchParams().get("pergunta")?.trim() ?? "";
  const [perguntaAplicada, setPerguntaAplicada] = useState(pergunta);
  const [rascunho, setRascunho] = useState(pergunta);
  if (pergunta !== perguntaAplicada) {
    setPerguntaAplicada(pergunta);
    if (pergunta) setRascunho(pergunta);
  }

  const campo = useRef<HTMLTextAreaElement>(null);
  const fim = useRef<HTMLDivElement>(null);
  const proximoId = useRef(1);

  useEffect(() => {
    campo.current?.focus();
  }, []);

  useEffect(() => {
    fim.current?.scrollIntoView({ block: "end" });
  }, [mensagens, enviando, falha]);

  async function enviar(texto: string, repetindo = false) {
    const limpo = texto.trim();
    if (!limpo || enviando) return;

    setFalha(null);
    if (!repetindo) {
      setMensagens((atuais) => [
        ...atuais,
        { id: proximoId.current++, papel: "usuario", texto: limpo },
      ]);
      setRascunho("");
      // Sem isso, recarregar a página traria de volta a pergunta já enviada.
      if (pergunta) window.history.replaceState(null, "", "/chat");
    }
    setEnviando(true);

    try {
      const resposta = await enviarMensagem({
        conversa_id: conversaId,
        mensagem: limpo,
      });
      setConversaId(resposta.conversa_id);
      setMensagens((atuais) => [
        ...atuais,
        {
          id: proximoId.current++,
          papel: "assistente",
          texto: resposta.resposta,
          arquivos: resposta.arquivos,
        },
      ]);
    } catch (erro) {
      setFalha({
        mensagem:
          erro instanceof ApiError
            ? erro.message
            : "Não foi possível enviar a mensagem.",
        texto: limpo,
      });
    } finally {
      setEnviando(false);
      campo.current?.focus();
    }
  }

  function aoTeclar(evento: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (
      evento.key === "Enter" &&
      !evento.shiftKey &&
      !evento.nativeEvent.isComposing
    ) {
      evento.preventDefault();
      void enviar(rascunho);
    }
  }

  const vazio = mensagens.length === 0 && !enviando && !falha;

  return (
    <div className="mx-auto flex h-[calc(100svh-var(--moldura))] w-full max-w-3xl flex-col px-4 py-4">
      <div className="mb-3">
        <h1 className="text-xl font-semibold">Chat com IA</h1>
        {modoDemonstracao && (
          <p className="text-sm text-muted-foreground">
            Modo de demonstração: as respostas são simuladas.
          </p>
        )}
      </div>

      <div
        role="log"
        aria-live="polite"
        aria-label="Conversa"
        className="flex-1 overflow-y-auto rounded-xl border p-4"
      >
        {vazio && (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <SparklesIcon
              className="size-8 text-muted-foreground"
              aria-hidden
            />
            <p className="text-sm text-muted-foreground">
              Pergunte sobre contas a pagar e a receber. Por exemplo:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGESTOES.map((sugestao) => (
                <Button
                  key={sugestao}
                  variant="outline"
                  size="sm"
                  onClick={() => void enviar(sugestao)}
                >
                  {sugestao}
                </Button>
              ))}
            </div>
          </div>
        )}

        <ul className="flex flex-col gap-4">
          {mensagens.map((mensagem) => (
            <li
              key={mensagem.id}
              className={`flex flex-col gap-1 ${
                mensagem.papel === "usuario" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
                  mensagem.papel === "usuario"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                <span className="sr-only">
                  {mensagem.papel === "usuario" ? "Você: " : "Assistente: "}
                </span>
                {mensagem.texto}
              </div>

              {mensagem.arquivos?.map((arquivo) => (
                <a
                  key={arquivo.url}
                  href={urlDoArquivo(arquivo.url)}
                  download
                  className="flex items-center gap-1 text-sm underline underline-offset-2"
                >
                  <FileDownIcon className="size-4" aria-hidden />
                  {arquivo.nome}
                </a>
              ))}

              {mensagem.papel === "assistente" && (
                <span className="text-xs text-muted-foreground">
                  Resposta gerada por IA
                </span>
              )}
            </li>
          ))}
        </ul>

        {enviando && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Loader2Icon className="size-4 animate-spin" aria-hidden />
            Assistente está respondendo...
          </div>
        )}

        {falha && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            <span className="flex-1">{falha.mensagem}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void enviar(falha.texto, true)}
            >
              Tentar de novo
            </Button>
          </div>
        )}

        <div ref={fim} />
      </div>

      <form
        className="mt-3 flex items-end gap-2"
        onSubmit={(evento) => {
          evento.preventDefault();
          void enviar(rascunho);
        }}
      >
        <label htmlFor="mensagem-chat" className="sr-only">
          Mensagem
        </label>
        <textarea
          id="mensagem-chat"
          ref={campo}
          value={rascunho}
          onChange={(evento) => setRascunho(evento.target.value)}
          onKeyDown={aoTeclar}
          rows={2}
          placeholder="Escreva sua pergunta. Enter envia, Shift+Enter quebra a linha."
          className="min-h-10 flex-1 resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <Button type="submit" disabled={enviando || !rascunho.trim()}>
          <SendIcon aria-hidden />
          Enviar
        </Button>
      </form>
    </div>
  );
}
