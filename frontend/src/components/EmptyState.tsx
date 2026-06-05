const SUGGESTIONS = [
  "What's your return policy?",
  "Do you ship to Canada?",
  "How long does shipping take?",
  "Can I make a custom order?",
];

interface Props {
  onSuggestion: (text: string) => void;
}

export function EmptyState({ onSuggestion }: Props) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 py-10 animate-fade-slide-in">
      <div className="text-3xl mb-1" style={{ color: "var(--color-accent)" }} aria-hidden="true">
        ✦
      </div>
      <h2
        className="text-2xl font-normal"
        style={{ fontFamily: "var(--font-display)", color: "var(--color-text-primary)" }}
      >
        How can we help?
      </h2>
      <p
        className="text-sm text-center max-w-65 leading-relaxed"
        style={{ color: "var(--color-text-secondary)" }}
      >
        Ask about shipping, returns, products, or anything else.
      </p>
      <div className="flex flex-wrap gap-2 justify-center mt-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onSuggestion(s)}
            className="px-3.5 py-2 rounded-full border text-sm transition-colors duration-150 cursor-pointer"
            style={{
              backgroundColor: "var(--color-bg-input)",
              borderColor: "var(--color-border)",
              color: "var(--color-text-secondary)",
              fontFamily: "var(--font-body)",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.backgroundColor = "var(--color-accent-light)";
              el.style.borderColor = "var(--color-accent)";
              el.style.color = "var(--color-accent)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.backgroundColor = "var(--color-bg-input)";
              el.style.borderColor = "var(--color-border)";
              el.style.color = "var(--color-text-secondary)";
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
