import { useCallback, useRef, useState } from "react";

interface Props {
  onSend: (text: string) => void;
  isLoading: boolean;
}

const MAX_LENGTH = 2000;

export function MessageInput({ onSend, isLoading }: Props) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }, [value, isLoading, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (e.target.value.length > MAX_LENGTH) return;
    setValue(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
  };

  const canSend = value.trim().length > 0 && !isLoading;
  const charsLeft = MAX_LENGTH - value.length;

  return (
    <div
      className="shrink-0 px-5 pt-3.5 pb-3 border-t"
      style={{ borderColor: "var(--color-border-light)", backgroundColor: "var(--color-bg-input)" }}
    >
      {/* Input row */}
      <div
        className="flex items-center gap-2.5 rounded-3xl px-4 py-2 border-[1.5px] transition-all duration-150"
        style={{ backgroundColor: "var(--color-bg-panel)", borderColor: "var(--color-border)" }}
        onFocusCapture={(e) =>
          ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--color-accent)")
        }
        onBlurCapture={(e) =>
          ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--color-border)")
        }
      >
        <textarea
          ref={textareaRef}
          className="flex-1 bg-transparent border-none outline-none resize-none text-sm leading-relaxed max-h-35 overflow-y-auto py-2"
          style={{ fontFamily: "var(--font-body)", color: "var(--color-text-primary)" }}
          placeholder="Ask us anything…"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          rows={1}
          aria-label="Message input"
        />
        <button
          onClick={handleSend}
          disabled={!canSend}
          className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition-all duration-150 cursor-pointer disabled:cursor-not-allowed"
          style={
            canSend
              ? { backgroundColor: "var(--color-accent)", color: "#fff" }
              : { backgroundColor: "var(--color-surface)", color: "var(--color-text-muted)" }
          }
          aria-label="Send message"
        >
          {isLoading ? (
            <span className="block w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin-smooth" />
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M22 2L11 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22 2L15 22L11 13L2 9L22 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Footer hints */}
      <div className="flex justify-between mt-2">
        <p
          className="text-[11px]"
          style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}
        >
          Enter to send · Shift+Enter for new line
        </p>
        {charsLeft < 100 && (
          <p
            className="text-[11px]"
            style={{ color: "var(--color-accent)", fontFamily: "var(--font-mono)" }}
          >
            {charsLeft} left
          </p>
        )}
      </div>
    </div>
  );
}
