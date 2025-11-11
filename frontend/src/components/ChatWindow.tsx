import { useEffect, useRef } from "react";

import type { ChatMessage as ChatMessageType } from "../types/chat";
import { ChatMessage } from "./ChatMessage";

interface ChatWindowProps {
  messages: ChatMessageType[];
}

export function ChatWindow({ messages }: ChatWindowProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.scrollTop = containerRef.current.scrollHeight;
  }, [messages]);

  return (
    <div className="relative flex h-[420px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] shadow-xl backdrop-blur">
      <div className="pointer-events-none absolute inset-x-4 top-0 h-20 rounded-b-full bg-white/10 blur-[80px]" />
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-white/60">
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.25em]">
              Waiting
            </span>
            Ask a question about your documents to start the conversation.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

