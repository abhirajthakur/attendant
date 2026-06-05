import { useChat } from "../hooks/useChat";
import { EmptyState } from "./EmptyState";
import { MessageBubble } from "./MessageBubble";
import { MessageInput } from "./MessageInput";
import { TypingIndicator } from "./TypingIndicator";

export function ChatWindow() {
  const { messages, isLoading, send, historyLoaded, clearSession, bottomRef } = useChat();
  const isEmpty = historyLoaded && messages.length === 0;

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{ backgroundColor: "var(--color-bg-panel)" }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-5 py-4 border-b shrink-0"
        style={{
          backgroundColor: "var(--color-bg-input)",
          borderColor: "var(--color-border-light)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: "var(--color-online)",
              boxShadow: "0 0 0 3px rgba(61,190,120,0.2)",
            }}
            aria-hidden="true"
          />
          <div>
            <h1
              className="text-xl leading-tight"
              style={{ fontFamily: "var(--font-display)", color: "var(--color-text-primary)" }}
            >
              Spark & Co.
            </h1>
            <p
              className="text-[11px] mt-0.5"
              style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}
            >
              Support · Usually replies instantly
            </p>
          </div>
        </div>
        <button
          onClick={clearSession}
          className="text-xs px-3 py-1.5 rounded-full border transition-colors duration-150 cursor-pointer"
          style={{
            color: "var(--color-text-muted)",
            borderColor: "var(--color-border)",
            fontFamily: "var(--font-body)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = "var(--color-accent)";
            (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--color-accent)";
            (e.currentTarget as HTMLButtonElement).style.backgroundColor =
              "var(--color-accent-light)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = "var(--color-text-muted)";
            (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--color-border)";
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
          }}
          aria-label="Start new conversation"
        >
          New chat
        </button>
      </header>

      {/* Messages */}
      <main
        className="flex-1 overflow-y-auto flex flex-col"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {!historyLoaded ? (
          <div
            className="flex-1 flex items-center justify-center text-xs animate-fade-slide-in"
            style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}
          >
            Loading history…
          </div>
        ) : isEmpty ? (
          <EmptyState onSuggestion={send} />
        ) : (
          <div className="flex flex-col gap-4 p-5 min-h-full">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>
        )}
      </main>

      {/* Input */}
      <MessageInput onSend={send} isLoading={isLoading} />
    </div>
  );
}
