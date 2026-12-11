import type { Metadata } from "next";
import { Chat } from "@/components/chat/chat";

export const metadata: Metadata = {
  title: "Chat com IA | ERP Copilot",
};

export default function ChatPage() {
  return <Chat />;
}
