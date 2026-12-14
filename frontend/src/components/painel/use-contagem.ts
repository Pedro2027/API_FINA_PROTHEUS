import { useEffect, useRef, useState } from "react";

const DURACAO_MS = 900;

/**
 * Conta até `alvo`, desacelerando no fim. Quando o valor muda, parte do que
 * está na tela; quando só `quando` muda (botão Atualizar), parte do zero.
 */
export function useContagem(alvo: number, quando: number): number {
  const [valor, setValor] = useState(0);
  const atual = useRef(0);
  const alvoAnterior = useRef<number | null>(null);

  useEffect(() => {
    const semMovimento = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const de = alvoAnterior.current === alvo ? 0 : atual.current;
    let quadro = 0;
    let inicio: number | null = null;

    const passo = (agora: number) => {
      inicio ??= agora;
      const k = semMovimento ? 1 : Math.min(1, (agora - inicio) / DURACAO_MS);
      const suave = 1 - (1 - k) ** 4;
      atual.current = k === 1 ? alvo : de + (alvo - de) * suave;
      setValor(atual.current);
      if (k < 1) quadro = requestAnimationFrame(passo);
      else alvoAnterior.current = alvo;
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [alvo, quando]);

  return valor;
}
