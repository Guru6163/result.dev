"use client";

interface WeeklyBriefingProps {
  briefing: string;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function WeeklyBriefingCard({ briefing, loading, error, onRefresh }: WeeklyBriefingProps) {
  return (
    <section className="rounded-3xl bg-brand-light p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-ink">Weekly Briefing</h2>
            <p className="text-sm text-muted">AI-generated memo from your business data</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-medium text-white transition-transform hover:bg-brand-muted active:scale-[0.98] disabled:opacity-60"
        >
          <svg
            className={`h-4 w-4 ${loading ? "animate-spin-slow" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <div className="mt-5 rounded-2xl bg-white/70 p-5">
        {error && (
          <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>
        )}
        {loading && !briefing ? (
          <div className="space-y-3">
            <div className="h-3 w-full animate-pulse rounded bg-black/5" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-black/5" />
            <div className="h-3 w-4/6 animate-pulse rounded bg-black/5" />
          </div>
        ) : (
          <p className="animate-fade-in text-[15px] leading-relaxed text-ink/90">
            {briefing}
          </p>
        )}
      </div>
    </section>
  );
}
