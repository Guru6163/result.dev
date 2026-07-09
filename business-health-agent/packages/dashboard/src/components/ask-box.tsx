"use client";

import { useState } from "react";

interface AskBoxProps {
  onAsk: (question: string) => Promise<string>;
}

export function AskBox({ onAsk }: AskBoxProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const result = await onAsk(question.trim());
      setAnswer(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#e8f4fd] to-[#eeecfd] p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">Ask about your business</h2>
      <p className="mt-1 text-sm text-muted">
        Get answers grounded in your actual metrics, tickets, and decisions.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder='e.g. "Why did signups drop this week?"'
          className="flex-1 rounded-2xl border border-white/80 bg-white px-4 py-3 text-sm text-ink placeholder:text-muted/70 shadow-sm outline-none focus:border-brand/40 focus:ring-2 focus:ring-brand/20"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="inline-flex items-center justify-center rounded-2xl bg-brand px-6 py-3 text-sm font-semibold text-white transition-transform hover:bg-brand-muted active:scale-[0.98] disabled:opacity-60"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/30 border-t-white" />
              Thinking…
            </span>
          ) : (
            "Ask"
          )}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">{error}</p>
      )}

      {answer && (
        <div className="mt-5 animate-fade-in rounded-2xl bg-white/80 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">Answer</p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/90 whitespace-pre-wrap">
            {answer}
          </p>
        </div>
      )}
    </section>
  );
}
