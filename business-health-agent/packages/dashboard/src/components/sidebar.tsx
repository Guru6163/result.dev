import type { ReactNode } from "react";
import Image from "next/image";

const navItems = [
  { label: "Overview", active: true, icon: "grid" },
  { label: "Decisions", active: false, icon: "list" },
  { label: "Marketing", active: false, icon: "chart" },
  { label: "Support", active: false, icon: "chat" },
];

function NavIcon({ type }: { type: string }) {
  const paths: Record<string, ReactNode> = {
    grid: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M4 6h6v6H4V6zm10 0h6v6h-6V6zM4 16h6v6H4v-6zm10 0h6v6h-6v-6z"
      />
    ),
    list: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
      />
    ),
    chart: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M4 19V5m0 14h16M8 17V9m4 8V7m4 10v-4"
      />
    ),
    chat: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M8 10h8M8 14h5m-1 8l-4-3H5a3 3 0 01-3-3V7a3 3 0 013-3h14a3 3 0 013 3v9a3 3 0 01-3 3h-4l-4 3z"
      />
    ),
  };

  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      {paths[type]}
    </svg>
  );
}

export function Sidebar() {
  return (
    <aside className="flex h-full w-56 shrink-0 flex-col border-r border-black/5 bg-white px-4 py-6">
      <div className="mb-10 px-2">
        <div className="flex items-center gap-2.5">
          <Image
            src="/result-icon.png"
            alt="Result"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0"
            priority
          />
          <Image
            src="/result-wordmark-dark.svg"
            alt="result.dev"
            width={88}
            height={14}
            className="h-3.5 w-auto"
            priority
          />
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => (
          <button
            key={item.label}
            type="button"
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              item.active
                ? "bg-brand-light text-brand"
                : "text-muted hover:bg-surface hover:text-ink"
            }`}
          >
            <NavIcon type={item.icon} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto rounded-2xl bg-ink px-4 py-5 text-white">
        <p className="text-xs font-medium text-white/60">Business Health</p>
        <p className="mt-1 text-sm font-semibold">PrepPath</p>
      </div>
    </aside>
  );
}
