// Use relative path in Docker (proxy handles it) or fallback to localhost for local dev
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export interface UploadSummary {
  processed_files: Record<string, number>;
}

export async function uploadDocuments(files: File[]): Promise<UploadSummary> {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Failed to upload documents");
  }

  return response.json();
}

export async function streamQuery(
  question: string,
  {
    signal,
    onChunk,
  }: {
    signal?: AbortSignal;
    onChunk: (chunk: string) => void;
  },
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    signal,
    body: JSON.stringify({ question }),
  });

  if (!response.ok || !response.body) {
    const message = await response.text();
    throw new Error(message || "Failed to fetch answer");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let done = false;

  while (!done) {
    const result = await reader.read();
    done = result.done ?? false;
    const text = decoder.decode(result.value || new Uint8Array(), { stream: !done });
    if (text) {
      onChunk(text);
    }
  }
}

export { API_BASE_URL };

