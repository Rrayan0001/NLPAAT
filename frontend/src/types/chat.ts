export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  status?: "loading" | "complete" | "error";
  createdAt: number;
}

