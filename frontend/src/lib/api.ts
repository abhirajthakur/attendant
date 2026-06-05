const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export interface MessageRecord {
  id: string;
  conversationId: string;
  sender: "user" | "ai";
  text: string;
  createdAt: string;
}

export interface SendMessageResponse {
  reply: string;
  sessionId: string;
}

export interface HistoryResponse {
  messages: MessageRecord[];
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const body = await res.json();
      if (typeof body?.error === "string") message = body.error;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export async function sendMessage(
  message: string,
  sessionId?: string,
): Promise<SendMessageResponse> {
  const res = await fetch(`${BASE}/api/chat/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, sessionId }),
    signal: AbortSignal.timeout(30_000),
  });
  return handleResponse<SendMessageResponse>(res);
}

export async function fetchHistory(sessionId: string): Promise<HistoryResponse> {
  const res = await fetch(`${BASE}/api/chat/history/${sessionId}`, {
    signal: AbortSignal.timeout(10_000),
  });
  return handleResponse<HistoryResponse>(res);
}
