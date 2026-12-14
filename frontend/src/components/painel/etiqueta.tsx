/** Etiqueta colorida. O texto é a cor clareada, para passar no contraste. */
export function Etiqueta({
  cor,
  children,
}: {
  cor: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className="inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-bold whitespace-nowrap"
      style={{
        color: `color-mix(in srgb, ${cor} 80%, white)`,
        backgroundColor: `color-mix(in srgb, ${cor} 14%, transparent)`,
        borderColor: `color-mix(in srgb, ${cor} 35%, transparent)`,
      }}
    >
      {children}
    </span>
  );
}
