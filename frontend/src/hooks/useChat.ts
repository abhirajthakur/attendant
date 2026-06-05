import { useCallback, useEffect, useRef, useState } from "react";
import { sendMessage as apiSend, fetchHistory } from "../lib/api";

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  isError?: boolean;
}

const SESSION_KEY = "spur_session_id";

let idCounter = 0;
function localId() {
  return `local-${Date.now()}-${++idCounter}`;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [sessionId, setSessionId] = useState<string | null>(() =>
    localStorage.getItem(SESSION_KEY),
  );

  const [historyLoaded, setHistoryLoaded] = useState(() => !localStorage.getItem(SESSION_KEY));
  const bottomRef = useRef<HTMLDivElement>(null);

  // Fetch history on mount only if we have a stored session
  useEffect(() => {
    if (!sessionId) return;

    fetchHistory(sessionId)
      .then(({ messages: history }) => {
        if (history.length > 0) {
          setMessages(
            history.map((m) => ({
              id: m.id,
              sender: m.sender,
              text: m.text,
            })),
          );
        }
      })
      .catch(() => {
        // History fetch failed, start fresh silently
        localStorage.removeItem(SESSION_KEY);
        setSessionId(null);
      })
      .finally(() => setHistoryLoaded(true));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      // Optimistically append user message
      const userMsg: ChatMessage = { id: localId(), sender: "user", text: trimmed };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const { reply, sessionId: newSessionId } = await apiSend(trimmed, sessionId ?? undefined);

        // Persist session
        if (newSessionId !== sessionId) {
          setSessionId(newSessionId);
          localStorage.setItem(SESSION_KEY, newSessionId);
        }

        setMessages((prev) => [...prev, { id: localId(), sender: "ai", text: reply }]);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Something went wrong.";
        setMessages((prev) => [
          ...prev,
          { id: localId(), sender: "ai", text: message, isError: true },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, sessionId],
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSessionId(null);
    setMessages([]);
    setHistoryLoaded(true);
  }, []);

  return { messages, isLoading, send, historyLoaded, clearSession, bottomRef };
}
