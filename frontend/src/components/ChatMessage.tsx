import type { ChatMessage as ChatMessageType } from "../types/chat";

interface ChatMessageProps {
  message: ChatMessageType;
}

const roleLabel: Record<ChatMessageType["role"], string> = {
  user: "You",
  assistant: "Assistant",
  system: "System",
};

export function ChatMessage({ message }: ChatMessageProps) {
  const bubbleClasses =
    message.role === "user"
      ? "ml-auto bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white shadow-lg"
      : "mr-auto border border-white/10 bg-white/10 text-white/90 backdrop-blur";

  return (
    <div className="flex w-full flex-col gap-1">
      <span className="text-[10px] uppercase tracking-[0.3em] text-white/40">
        {roleLabel[message.role]}
      </span>
      <div
        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${bubbleClasses}`}
      >
        {message.content ||
          (message.status === "loading" ? (
            <span className="inline-flex items-center gap-2 text-white/70">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white/60" />
              Thinking…
            </span>
          ) : (
            ""
          ))}
      </div>
    </div>
  );
}

