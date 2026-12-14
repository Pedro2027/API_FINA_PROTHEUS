import type { Metadata } from "next";
import { Suspense } from "react";
import { Chat } from "@/components/chat/chat";

export const metadata: Metadata = {
  title: "Chat com IA | ERP Copilot",
};

export default function ChatPage() {
  // O Chat lê a query string, que só existe na hora do acesso.
  return (
    <Suspense>
      <Chat />
    </Suspense>
  );
}
