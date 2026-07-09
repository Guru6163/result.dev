import OpenAI from "openai";
import "./env.js";
import { config } from "./config.js";
import { openDatabase } from "./db/index.js";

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

export interface MarketingPost {
  id: number;
  business_id: number;
  posted_at: string;
  channel: "instagram" | "twitter" | "email";
  content_summary: string;
  clicks: number;
  signups_attributed: number;
}

export interface Decision {
  id: number;
  business_id: number;
  date: string;
  description: string;
  outcome: string | null;
  status: "pending" | "evaluated";
}

export interface MarketingPerformance {
  posts: MarketingPost[];
  total_clicks: number;
  total_signups_attributed: number;
  top_post: MarketingPost | null;
}

export interface BusinessContext {
  summary: BusinessSummary;
  supportTickets: SupportTicket[];
  marketingPerformance: MarketingPerformance;
  decisionLog: Decision[];
}

function getClient(): OpenAI {
  if (!config.openaiApiKey) {
    throw new Error("OPENAI_API_KEY environment variable is required");
  }
  return new OpenAI({ apiKey: config.openaiApiKey });
}

export function getBusinessSummary(businessId: number): BusinessSummary {
  const db = openDatabase();
  try {
    const row = db
      .prepare("SELECT * FROM businesses WHERE id = ?")
      .get(businessId) as BusinessSummary | undefined;
    if (!row) {
      throw new Error(`Business not found: ${businessId}`);
    }
    return row;
  } finally {
    db.close();
  }
}

export function getSupportTickets(businessId: number): SupportTicket[] {
  const db = openDatabase();
  try {
    return db
      .prepare(
        "SELECT * FROM support_tickets WHERE business_id = ? ORDER BY created_at DESC"
      )
      .all(businessId) as SupportTicket[];
  } finally {
    db.close();
  }
}

export function getMarketingPerformance(businessId: number): MarketingPerformance {
  const db = openDatabase();
  try {
    const posts = db
      .prepare(
        "SELECT * FROM marketing_posts WHERE business_id = ? ORDER BY posted_at DESC"
      )
      .all(businessId) as MarketingPost[];

    const total_clicks = posts.reduce((sum, p) => sum + p.clicks, 0);
    const total_signups_attributed = posts.reduce(
      (sum, p) => sum + p.signups_attributed,
      0
    );
    const top_post =
      posts.length > 0
        ? posts.reduce((best, p) =>
            p.signups_attributed > best.signups_attributed ? p : best
          )
        : null;

    return { posts, total_clicks, total_signups_attributed, top_post };
  } finally {
    db.close();
  }
}

export function getDecisionLog(businessId: number): Decision[] {
  const db = openDatabase();
  try {
    return db
      .prepare("SELECT * FROM decisions WHERE business_id = ? ORDER BY date DESC")
      .all(businessId) as Decision[];
  } finally {
    db.close();
  }
}

export function logDecision(businessId: number, description: string): Decision {
  getBusinessSummary(businessId);

  const db = openDatabase();
  try {
    const date = new Date().toISOString().slice(0, 10);
    const { lastInsertRowid } = db
      .prepare(
        "INSERT INTO decisions (business_id, date, description, outcome, status) VALUES (?, ?, ?, NULL, 'pending')"
      )
      .run(businessId, date, description);

    return db
      .prepare("SELECT * FROM decisions WHERE id = ?")
      .get(lastInsertRowid) as Decision;
  } finally {
    db.close();
  }
}

export function listBusinesses(): Pick<BusinessSummary, "id" | "name">[] {
  const db = openDatabase();
  try {
    return db
      .prepare("SELECT id, name FROM businesses ORDER BY id")
      .all() as Pick<BusinessSummary, "id" | "name">[];
  } finally {
    db.close();
  }
}

export function resolveBusinessId(businessId?: number): number {
  if (businessId !== undefined && businessId > 0) {
    return getBusinessSummary(businessId).id;
  }

  const businesses = listBusinesses();
  if (businesses.length === 0) {
    throw new Error("No businesses found. Run npm run seed first.");
  }

  return businesses[businesses.length - 1].id;
}

function gatherContext(businessId: number): BusinessContext {
  return {
    summary: getBusinessSummary(businessId),
    supportTickets: getSupportTickets(businessId),
    marketingPerformance: getMarketingPerformance(businessId),
    decisionLog: getDecisionLog(businessId),
  };
}

function formatContext(context: BusinessContext): string {
  return JSON.stringify(context, null, 2);
}

export async function generateWeeklyBriefing(businessId: number): Promise<string> {
  const context = gatherContext(businessId);
  const client = getClient();

  const response = await client.chat.completions.create({
    model: config.openaiModel,
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `You are a business health analyst. Using ONLY the data below, write a 3-5 sentence plain-English weekly briefing for the founder.

Requirements:
- State what happened this week (metrics, support themes, marketing results).
- Explain WHY things happened if inferable from the data (e.g. connect signup changes to specific marketing posts).
- Mention one thing to watch going forward.
- You MUST reference relevant past decisions from the decision log. Never suggest repeating a lever that already failed — for example, if a price drop was tried and had no effect, do not suggest cutting price again.
- Be specific: cite actual numbers, channels, and post content from the data.
- Write in direct, founder-friendly prose. No bullet points.

Business data:
${formatContext(context)}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content;
  if (!text) {
    throw new Error("Unexpected response from OpenAI API");
  }
  return text.trim();
}

export async function askQuestion(
  businessId: number,
  question: string
): Promise<string> {
  const context = gatherContext(businessId);
  const client = getClient();

  const response = await client.chat.completions.create({
    model: config.openaiModel,
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `You are a business health analyst. Answer the founder's question using ONLY the data below. Reason over the actual numbers, tickets, marketing posts, and decision log — do not guess or use generic advice.

If relevant, reference past decisions and their outcomes. Never recommend repeating a lever that already failed.

Question: ${question}

Business data:
${formatContext(context)}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content;
  if (!text) {
    throw new Error("Unexpected response from OpenAI API");
  }
  return text.trim();
}
