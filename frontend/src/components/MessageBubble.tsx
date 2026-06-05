import type { ChatMessage } from "../hooks/useChat";

interface Props {
  message: ChatMessage;
}

export function MessageBubble({ message }: Props) {
  const isUser = message.sender === "user";

  return (
    <div
      className={`flex items-end gap-2.5 animate-fade-slide-in ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* AI avatar */}
      {!isUser && (
        <div
          className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center mb-0.5 text-[15px] text-white"
          style={{
            backgroundColor: "var(--color-accent)",
            boxShadow: "var(--shadow-sm)",
            fontFamily: "var(--font-display)",
          }}
          aria-hidden="true"
        >
          S
        </div>
      )}

      {/* Bubble */}
      <div
        className={`max-w-[72%] px-4 py-3 text-sm leading-relaxed ${
          isUser ? "rounded-chat rounded-br-sm" : "rounded-chat rounded-bl-sm border"
        } ${message.isError ? "border!" : ""}`}
        style={
          message.isError
            ? { backgroundColor: "#fef2f0", borderColor: "#f5c6bb", color: "#8b2a14" }
            : isUser
              ? {
                  backgroundColor: "var(--color-bubble-user-bg)",
                  color: "var(--color-bubble-user-text)",
                }
              : {
                  backgroundColor: "var(--color-bubble-ai-bg)",
                  color: "var(--color-text-primary)",
                  borderColor: "var(--color-border-light)",
                  boxShadow: "var(--shadow-sm)",
                }
        }
      >
        {message.isError && (
          <span className="mr-1.5 text-[13px]" aria-hidden="true">
            ⚠
          </span>
        )}
        <p className="whitespace-pre-wrap wrap-break-words" style={{ fontFamily: "var(--font-body)" }}>
          {message.text}
        </p>
      </div>
    </div>
  );
}
