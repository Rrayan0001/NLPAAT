import { useCallback, useMemo, useRef, useState } from "react";

import { ChatInput } from "@/components/ChatInput";
import { ChatWindow } from "@/components/ChatWindow";
import { FileUploader } from "@/components/FileUploader";
import { Vortex } from "@/components/ui/vortex";
import { streamQuery, uploadDocuments } from "@/lib/api";
import type { ChatMessage } from "@/types/chat";

function createMessage(role: ChatMessage["role"], content: string, status?: ChatMessage["status"]): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    status,
    createdAt: Date.now(),
  };
}

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasKnowledgeBase, setHasKnowledgeBase] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const canSubmit = useMemo(() => hasKnowledgeBase && !isStreaming, [hasKnowledgeBase, isStreaming]);

  const handleUpload = useCallback(async (files: File[]) => {
    const summary = await uploadDocuments(files);
    const processedTotal = Object.values(summary.processed_files ?? {}).reduce((acc, count) => acc + count, 0);
    const sources = Object.entries(summary.processed_files ?? {})
      .map(([name, count]) => `${name}: ${count} chunks`)
      .join(", ");

    const message =
      processedTotal > 0
        ? `Processed ${processedTotal} chunks from ${Object.keys(summary.processed_files).length} file(s). ${sources}`
        : "No readable text found in the uploaded PDFs.";

    setHasKnowledgeBase(processedTotal > 0);
    return message;
  }, []);

  const handleSend = useCallback(
    async (question: string) => {
      const userMessage = createMessage("user", question);
      const assistantMessage = createMessage("assistant", "", "loading");

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setIsStreaming(true);

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        await streamQuery(question, {
          signal: controller.signal,
          onChunk: (chunk) => {
            setMessages((prev) =>
              prev.map((message) =>
                message.id === assistantMessage.id
                  ? { ...message, content: message.content + chunk, status: "loading" }
                  : message,
              ),
            );
          },
        });

        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantMessage.id ? { ...message, status: "complete" } : message,
          ),
        );
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Something went wrong.";

        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantMessage.id
              ? { ...message, content: errorMessage, status: "error" }
              : message,
          ),
        );
      } finally {
        setIsStreaming(false);
      }
    },
    [setMessages],
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      <Vortex
        backgroundColor="black"
        particleCount={500}
        rangeY={800}
        baseHue={130}
        containerClassName="pointer-events-none absolute inset-0 -z-20"
        className="h-full w-full"
      />
      <div className="pointer-events-none absolute inset-0 -z-30 bg-gradient-to-br from-[#020617] via-black to-[#030712]" />

      <div className="relative flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-6 py-5 md:px-10">
          <div className="flex items-center gap-3 text-sm uppercase tracking-[0.35em] text-white/70">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 font-semibold">
              Q
            </span>
            Interactive Document Q&A
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 pb-16">
          <div className="relative w-full max-w-4xl rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_40px_120px_-45px_rgba(15,118,110,0.75)] backdrop-blur-xl md:p-10">
            <div className="pointer-events-none absolute inset-x-12 top-0 h-24 rounded-b-[6rem] bg-gradient-to-b from-white/20 to-transparent blur-[80px]" />

            <div className="relative flex flex-col gap-6">
              <FileUploader onUpload={handleUpload} />
              <ChatWindow messages={messages} />
              <ChatInput onSend={handleSend} isStreaming={isStreaming} canSubmit={canSubmit} />
              {!hasKnowledgeBase && (
                <p className="text-center text-xs font-medium uppercase tracking-[0.3em] text-white/50">
                  Upload at least one PDF to enable question answering
                </p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
