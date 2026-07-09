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

export interface MarketingPerformance {
  posts: MarketingPost[];
  total_clicks: number;
  total_signups_attributed: number;
  top_post: MarketingPost | null;
}

export interface Decision {
  id: number;
  business_id: number;
  date: string;
  description: string;
  outcome: string | null;
  status: "pending" | "evaluated";
}

export interface DashboardData {
  summary: BusinessSummary;
  briefing: string;
  tickets: SupportTicket[];
  marketing: MarketingPerformance;
  decisions: Decision[];
}
