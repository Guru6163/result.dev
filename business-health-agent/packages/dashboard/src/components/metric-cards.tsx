import type { MarketingPerformance, BusinessSummary, SupportTicket } from "@/lib/types";

interface MetricCardsProps {
  summary: BusinessSummary;
  marketing: MarketingPerformance;
  tickets: SupportTicket[];
}

const icons = {
  users: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  money: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  marketing: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
    </svg>
  ),
  support: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 10h8M8 14h5m-1 8l-4-3H5a3 3 0 01-3-3V7a3 3 0 013-3h14a3 3 0 013 3v9a3 3 0 01-3 3h-4l-4 3z" />
    </svg>
  ),
};

function MetricCard({
  title,
  value,
  insight,
  icon,
}: {
  title: string;
  value: string;
  insight: string;
  icon: keyof typeof icons;
}) {
  return (
    <article className="rounded-3xl bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-light text-brand">
        {icons[icon]}
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-muted">{title}</p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{insight}</p>
    </article>
  );
}

export function MetricCards({ summary, marketing, tickets }: MetricCardsProps) {
  const topPost = marketing.top_post;
  const negativeTickets = tickets.filter((t) => t.sentiment === "negative").length;
  const pricingTickets = tickets.filter((t) => t.theme === "pricing").length;

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        title="Product / Users"
        value={summary.active_users.toLocaleString()}
        insight={`${summary.signups_this_week} new signups this week, down from ${summary.signups_last_week} last week.`}
        icon="users"
      />
      <MetricCard
        title="Money"
        value={`$${summary.mrr.toLocaleString()}`}
        insight={`MRR up ${summary.mrr_change_pct}% week-over-week despite slower acquisition.`}
        icon="money"
      />
      <MetricCard
        title="Marketing"
        value={marketing.total_signups_attributed.toString()}
        insight={
          topPost
            ? `Top post: ${topPost.channel} drove ${topPost.signups_attributed} signups.`
            : "No marketing posts recorded yet."
        }
        icon="marketing"
      />
      <MetricCard
        title="Support"
        value={tickets.length.toString()}
        insight={
          pricingTickets > 0
            ? `${pricingTickets} pricing inquiry — users asking about annual plans.`
            : negativeTickets > 0
              ? `${negativeTickets} negative ticket${negativeTickets > 1 ? "s" : ""} need attention.`
              : "No urgent support themes flagged."
        }
        icon="support"
      />
    </section>
  );
}
