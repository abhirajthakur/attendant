import { ChatWindow } from "./components/ChatWindow";

export default function App() {
  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      {/* Decorative sidebar */}
      <aside
        className="hidden md:flex w-52 shrink-0 flex-col p-8 border-r"
        style={{ borderColor: "var(--color-border)" }}
        aria-hidden="true"
      >
        <div className="flex flex-col h-full">
          <div
            className="text-3xl mb-3"
            style={{ fontFamily: "var(--font-display)", color: "var(--color-accent)" }}
          >
            S&amp;C
          </div>
          <p
            className="text-xs leading-relaxed max-w-35"
            style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}
          >
            Artisanal goods, crafted with care.
          </p>
          <div className="w-8 h-px my-6" style={{ backgroundColor: "var(--color-border)" }} />
          <ul className="flex flex-col gap-4">
            {["Shop", "About", "Journal", "Contact"].map((item) => (
              <li
                key={item}
                className="text-sm font-medium cursor-pointer transition-colors duration-150 hover:text-[--color-accent]"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-1">
            <p
              className="text-[10px] leading-relaxed"
              style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}
            >
              © 2025 Spark & Co.
            </p>
            <p
              className="text-[10px]"
              style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}
            >
              Made with care in the US
            </p>
          </div>
        </div>
      </aside>

      {/* Chat panel, fills all remaining space */}
      <main className="flex flex-col flex-1 min-w-0">
        <ChatWindow />
      </main>
    </div>
  );
}
