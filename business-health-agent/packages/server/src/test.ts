import "./env.js";
import { openDatabase } from "./db/index.js";
import {
  askQuestion,
  generateWeeklyBriefing,
  getBusinessSummary,
  getDecisionLog,
  getMarketingPerformance,
  getSupportTickets,
} from "./logic.js";

const db = openDatabase();
const { id: businessId } = db
  .prepare("SELECT id FROM businesses ORDER BY id DESC LIMIT 1")
  .get() as { id: number };
db.close();

console.log("\n── Data layer smoke test ─────────────────────────────\n");

const summary = getBusinessSummary(businessId);
console.log(`Business: ${summary.name} — MRR $${summary.mrr}, signups ${summary.signups_this_week}/${summary.signups_last_week}`);

const tickets = getSupportTickets(businessId);
console.log(`Support tickets: ${tickets.length}`);

const marketing = getMarketingPerformance(businessId);
console.log(
  `Marketing: ${marketing.posts.length} posts, top post drove ${marketing.top_post?.signups_attributed ?? 0} signups`
);

const decisions = getDecisionLog(businessId);
console.log(`Decisions: ${decisions.length} (${decisions.filter((d) => d.status === "pending").length} pending)`);

console.log("\n── Weekly Briefing ───────────────────────────────────\n");

const briefing = await generateWeeklyBriefing(businessId);
console.log(briefing);

console.log("\n── Ask Question ──────────────────────────────────────\n");
console.log('Q: "why did signups drop this week?"\n');

const answer = await askQuestion(businessId, "why did signups drop this week?");
console.log(answer);
console.log("");
