import { config } from "./config";
import type {
  BusinessSummary,
  DashboardData,
  Decision,
  MarketingPerformance,
  SupportTicket,
} from "./types";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${config.apiBaseUrl}${path}`, init);

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function getPrepPathId(): Promise<number> {
  const businesses = await apiFetch<{ id: number; name: string }[]>("/api/businesses");
  const business = businesses.find((b) => b.name === config.businessName);

  if (!business) {
    throw new Error(`${config.businessName} not found. Run npm run seed and npm run http.`);
  }

  return business.id;
}

export async function fetchDashboardData(businessId: number): Promise<DashboardData> {
  const [summary, briefingRes, tickets, marketing, decisions] = await Promise.all([
    apiFetch<BusinessSummary>(`/api/businesses/${businessId}/summary`),
    apiFetch<{ briefing: string }>(`/api/businesses/${businessId}/briefing`),
    apiFetch<SupportTicket[]>(`/api/businesses/${businessId}/tickets`),
    apiFetch<MarketingPerformance>(`/api/businesses/${businessId}/marketing`),
    apiFetch<Decision[]>(`/api/businesses/${businessId}/decisions`),
  ]);

  return {
    summary,
    briefing: briefingRes.briefing,
    tickets,
    marketing,
    decisions,
  };
}

export async function fetchBriefing(businessId: number): Promise<string> {
  const { briefing } = await apiFetch<{ briefing: string }>(
    `/api/businesses/${businessId}/briefing`
  );
  return briefing;
}

export async function askQuestion(businessId: number, question: string): Promise<string> {
  const { answer } = await apiFetch<{ answer: string }>(
    `/api/businesses/${businessId}/ask`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }
  );
  return answer;
}
