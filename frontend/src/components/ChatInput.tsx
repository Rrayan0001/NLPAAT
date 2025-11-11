import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

interface ChatInputProps {
  onSend: (question: string) => Promise<void>;
  isStreaming: boolean;
  canSubmit: boolean;
}

export function ChatInput({ onSend, isStreaming, canSubmit }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const submitQuestion = async () => {
    const question = value.trim();
    if (!question || isStreaming || !canSubmit) return;
    setValue("");
    await onSend(question);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitQuestion();
  };

  const handleKeyDown = async (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      await submitQuestion();
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [value]);

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full items-end gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 shadow-lg backdrop-blur"
    >
      <textarea
        value={value}
        ref={textareaRef}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask a question about the uploaded documents…"
        rows={1}
        className="flex-1 resize-none bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
      />
      <button
        type="submit"
        className="inline-flex min-w-[96px] items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/30 transition hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-black disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
        disabled={!canSubmit || isStreaming}
      >
        {isStreaming ? "Streaming…" : "Send"}
      </button>
    </form>
  );
}

