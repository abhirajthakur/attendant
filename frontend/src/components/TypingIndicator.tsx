export function TypingIndicator() {
  return (
    <div className="flex items-center gap-2.5 animate-fade-slide-in">
      <div
        className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-[15px] text-white"
        style={{ backgroundColor: "var(--color-accent)", fontFamily: "var(--font-display)" }}
        aria-hidden="true"
      >
        S
      </div>
      <div
        className="flex items-center gap-1.5 px-4 py-3 rounded-chat rounded-bl-sm border"
        style={{
          backgroundColor: "var(--color-bubble-ai-bg)",
          borderColor: "var(--color-border-light)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        {[0, 160, 320].map((delay) => (
          <span
            key={delay}
            className="block w-1.5 h-1.5 rounded-full animate-dot-pulse"
            style={{ backgroundColor: "var(--color-text-muted)", animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
      <span
        className="text-[11px]"
        style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}
      >
        Spark & Co. is typing
      </span>
    </div>
  );
}
