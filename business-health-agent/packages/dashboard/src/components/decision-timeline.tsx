import type { Decision } from "@/lib/types";

export function DecisionTimeline({ decisions }: { decisions: Decision[] }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Decision Memory</h2>
          <p className="text-sm text-muted">Past levers tried — and what happened</p>
        </div>
        <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted">
          {decisions.length} total
        </span>
      </div>

      {decisions.length === 0 ? (
        <p className="text-sm text-muted">No decisions logged yet.</p>
      ) : (
        <ol className="relative space-y-0 border-l border-black/10 pl-6">
          {decisions.map((decision, index) => (
            <li key={decision.id} className={`relative pb-8 ${index === decisions.length - 1 ? "pb-0" : ""}`}>
              <span
                className={`absolute -left-[1.6rem] top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white ${
                  decision.status === "pending" ? "bg-warning" : "bg-success"
                }`}
              />
              <div className="flex flex-wrap items-center gap-2">
                <time className="text-xs font-medium text-muted">{decision.date}</time>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                    decision.status === "pending"
                      ? "bg-amber-50 text-warning"
                      : "bg-green-50 text-success"
                  }`}
                >
                  {decision.status}
                </span>
              </div>
              <p className="mt-1.5 font-medium text-ink">{decision.description}</p>
              {decision.outcome && (
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  → {decision.outcome}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
