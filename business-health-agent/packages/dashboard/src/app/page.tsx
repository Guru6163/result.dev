"use client";

import { useCallback, useEffect, useState } from "react";
import { AskBox } from "@/components/ask-box";
import { DashboardShell } from "@/components/dashboard-shell";
import { DecisionTimeline } from "@/components/decision-timeline";
import { Header } from "@/components/header";
import { MetricCards } from "@/components/metric-cards";
import { WeeklyBriefingCard } from "@/components/weekly-briefing";
import {
  askQuestion,
  fetchBriefing,
  fetchDashboardData,
  getPrepPathId,
} from "@/lib/api";
import type { DashboardData } from "@/lib/types";

export default function DashboardPage() {
  const [businessId, setBusinessId] = useState<number | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [briefing, setBriefing] = useState("");
  const [loading, setLoading] = useState(true);
  const [briefingLoading, setBriefingLoading] = useState(false);
  const [briefingError, setBriefingError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const id = await getPrepPathId();
      setBusinessId(id);
      const dashboard = await fetchDashboardData(id);
      setData(dashboard);
      setBriefing(dashboard.briefing);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleRefreshBriefing() {
    if (!businessId) return;
    setBriefingLoading(true);
    setBriefingError(null);
    try {
      const updated = await fetchBriefing(businessId);
      setBriefing(updated);
    } catch (err) {
      setBriefingError(err instanceof Error ? err.message : "Failed to refresh briefing");
    } finally {
      setBriefingLoading(false);
    }
  }

  async function handleAsk(question: string) {
    if (!businessId) throw new Error("Business not loaded");
    return askQuestion(businessId, question);
  }

  if (loading) {
    return (
      <DashboardShell>
        <div className="flex h-full items-center justify-center px-8 py-8">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin-slow rounded-full border-2 border-brand/20 border-t-brand" />
            <p className="mt-4 text-sm text-muted">Loading dashboard…</p>
          </div>
        </div>
      </DashboardShell>
    );
  }

  if (error || !data) {
    return (
      <DashboardShell>
        <div className="flex h-full items-center justify-center p-8">
          <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-ink">Could not connect</p>
            <p className="mt-2 text-sm text-muted">
              {error ?? "Unknown error"}. Make sure the HTTP API is running:
            </p>
            <code className="mt-4 block rounded-xl bg-surface px-4 py-2 text-sm text-brand">
              npm run http
            </code>
            <button
              type="button"
              onClick={loadDashboard}
              className="mt-4 rounded-full bg-brand px-5 py-2 text-sm font-medium text-white"
            >
              Retry
            </button>
          </div>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="px-8 py-8 lg:px-12">
        <Header summary={data.summary} />

        <div className="space-y-6">
          <WeeklyBriefingCard
            briefing={briefing}
            loading={briefingLoading}
            error={briefingError}
            onRefresh={handleRefreshBriefing}
          />

          <MetricCards
            summary={data.summary}
            marketing={data.marketing}
            tickets={data.tickets}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <DecisionTimeline decisions={data.decisions} />
            <AskBox onAsk={handleAsk} />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
