import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

// Aspekta, licença OFL: src/fonts/aspekta/LICENSE.txt
const aspekta = localFont({
  src: "../fonts/aspekta/AspektaVF.woff2",
  variable: "--font-sans",
  weight: "50 1000",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ERP Copilot",
  description: "Consultas financeiras do TOTVS Protheus",
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#0e0f11",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Paleta violeta: troque para data-paleta="violeta" (app/globals.css).
    <html
      lang="pt-BR"
      data-paleta="lima"
      className={`dark ${aspekta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
