const API_BASE = "http://localhost:4000";
export const BUSINESS_NAME = "PrepPath";

export interface BusinessSummary {
  id: number;
  name: string;
  description: string;
  mrr: number;
  mrr_change_pct: number;
  active_users: number;
  signups_this_week: number;
  signups_last_week: number;
}

export interface SupportTicket {
  id: number;
  business_id: number;
  created_at: string;
  subject: string;
  sentiment: "positive" | "neutral" | "negative";
  theme: string;
}

export interface Decision {
  id: number;
  business_id: number;
  date: string;
  description: string;
  outcome: string | null;
  status: "pending" | "evaluated";
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, init);

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

let cachedBusinessId: number | null = null;

export async function getPrepPathId(): Promise<number> {
  if (cachedBusinessId !== null) {
    return cachedBusinessId;
  }

  const businesses = await apiFetch<{ id: number; name: string }[]>("/api/businesses");
  const business = businesses.find((b) => b.name === BUSINESS_NAME);

  if (!business) {
    throw new Error(
      `${BUSINESS_NAME} not found. Run "npm run seed" and ensure the HTTP server is running.`
    );
  }

  cachedBusinessId = business.id;
  return business.id;
}

export async function fetchSummary(businessId: number): Promise<BusinessSummary> {
  return apiFetch(`/api/businesses/${businessId}/summary`);
}

export async function fetchBriefing(businessId: number): Promise<string> {
  const { briefing } = await apiFetch<{ briefing: string }>(
    `/api/businesses/${businessId}/briefing`
  );
  return briefing;
}

export async function fetchTickets(businessId: number): Promise<SupportTicket[]> {
  return apiFetch(`/api/businesses/${businessId}/tickets`);
}

export async function fetchDecisions(businessId: number): Promise<Decision[]> {
  return apiFetch(`/api/businesses/${businessId}/decisions`);
}

export async function postDecision(
  businessId: number,
  description: string
): Promise<Decision> {
  return apiFetch(`/api/businesses/${businessId}/decisions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description }),
  });
}

export async function postQuestion(
  businessId: number,
  question: string
): Promise<string> {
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
