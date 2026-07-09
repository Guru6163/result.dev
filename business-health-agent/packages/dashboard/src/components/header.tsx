import type { BusinessSummary } from "@/lib/types";

function TrendBadge({ value, suffix = "" }: { value: number; suffix?: string }) {
  const up = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-sm font-semibold ${
        up ? "text-success" : "text-danger"
      }`}
    >
      {up ? "▲" : "▼"} {up ? "+" : ""}
      {value}
      {suffix}
    </span>
  );
}

export function Header({ summary }: { summary: BusinessSummary }) {
  const signupDelta = summary.signups_this_week - summary.signups_last_week;

  return (
    <header className="relative mb-8">
      <div className="absolute -left-6 -top-6 -z-10 h-40 w-40 rounded-full bg-peach/70 blur-2xl" />
      <p className="text-sm font-medium text-muted">Good morning</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">
        {summary.name}
      </h1>
      <p className="mt-1 max-w-xl text-sm text-muted">{summary.description}</p>

      <div className="mt-5 flex flex-wrap items-center gap-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">MRR</p>
          <p className="mt-0.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-ink">
              ${summary.mrr.toLocaleString()}
            </span>
            <TrendBadge value={summary.mrr_change_pct} suffix="%" />
          </p>
        </div>
        <div className="h-10 w-px bg-black/10" />
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Signups</p>
          <p className="mt-0.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-ink">
              {summary.signups_this_week}
            </span>
            <span className="text-sm text-muted">vs {summary.signups_last_week} last week</span>
            <TrendBadge value={signupDelta} />
          </p>
        </div>
      </div>
    </header>
  );
}
