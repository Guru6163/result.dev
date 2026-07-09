import { openDatabase } from "./db/index.js";

const db = openDatabase();

// Clear existing data for idempotent re-runs
db.exec(`
  DELETE FROM decisions;
  DELETE FROM marketing_posts;
  DELETE FROM support_tickets;
  DELETE FROM businesses;
`);

const insertBusiness = db.prepare(`
  INSERT INTO businesses (name, description, mrr, mrr_change_pct, active_users, signups_this_week, signups_last_week)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const insertTicket = db.prepare(`
  INSERT INTO support_tickets (business_id, created_at, subject, sentiment, theme)
  VALUES (?, ?, ?, ?, ?)
`);

const insertPost = db.prepare(`
  INSERT INTO marketing_posts (business_id, posted_at, channel, content_summary, clicks, signups_attributed)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const insertDecision = db.prepare(`
  INSERT INTO decisions (business_id, date, description, outcome, status)
  VALUES (?, ?, ?, ?, ?)
`);

const seed = db.transaction(() => {
  const { lastInsertRowid: businessId } = insertBusiness.run(
    "PrepPath",
    "SAT prep app with adaptive practice tests, score tracking, and study plans for high-school students.",
    1240,
    8.0,
    94,
    47,
    52
  );

  const bid = Number(businessId);

  // Support tickets — includes annual pricing request
  insertTicket.run(
    bid,
    "2026-07-07T14:22:00Z",
    "Do you offer an annual plan? Monthly is adding up.",
    "neutral",
    "pricing"
  );
  insertTicket.run(
    bid,
    "2026-07-05T09:10:00Z",
    "Practice test timer froze on question 18",
    "negative",
    "bug"
  );
  insertTicket.run(
    bid,
    "2026-07-03T16:45:00Z",
    "Would love a vocabulary flashcard mode",
    "positive",
    "feature_request"
  );
  insertTicket.run(
    bid,
    "2026-07-01T11:30:00Z",
    "My daughter's score went up 120 points — thank you!",
    "positive",
    "testimonial"
  );

  // Marketing posts — Instagram spike two weeks ago explains signup dip this week
  insertPost.run(
    bid,
    "2026-06-19T18:00:00Z",
    "instagram",
    "Student reaction reel: 'I went from 1180 to 1390 in 6 weeks' — before/after score screenshot",
    4820,
    23
  );
  insertPost.run(
    bid,
    "2026-06-26T12:00:00Z",
    "twitter",
    "Thread: 5 SAT math traps that cost you 80+ points (with examples)",
    890,
    6
  );
  insertPost.run(
    bid,
    "2026-06-30T08:00:00Z",
    "email",
    "July study sprint — free diagnostic test + 14-day challenge signup",
    1240,
    11
  );
  insertPost.run(
    bid,
    "2026-07-02T17:30:00Z",
    "instagram",
    "Static carousel: '3 habits of 1500+ scorers' — no student story, generic tips",
    620,
    3
  );
  insertPost.run(
    bid,
    "2026-07-08T10:00:00Z",
    "twitter",
    "Quick tip: underline transition words in reading passages",
    210,
    1
  );

  // Decisions
  insertDecision.run(
    bid,
    "2026-03-03",
    "Lowered price 20%",
    "No measurable change in signups after 2 weeks — don't repeat this lever",
    "evaluated"
  );
  insertDecision.run(
    bid,
    "2026-07-01",
    "Launch annual pricing tier at $99/year (vs $14.99/mo)",
    null,
    "pending"
  );

  return bid;
});

const businessId = seed();

// Print summary
const business = db
  .prepare("SELECT * FROM businesses WHERE id = ?")
  .get(businessId) as {
  id: number;
  name: string;
  description: string;
  mrr: number;
  mrr_change_pct: number;
  active_users: number;
  signups_this_week: number;
  signups_last_week: number;
};

const tickets = db
  .prepare("SELECT * FROM support_tickets WHERE business_id = ? ORDER BY created_at")
  .all(businessId);

const posts = db
  .prepare("SELECT * FROM marketing_posts WHERE business_id = ? ORDER BY posted_at")
  .all(businessId);

const decisions = db
  .prepare("SELECT * FROM decisions WHERE business_id = ? ORDER BY date")
  .all(businessId);

console.log("\n✓ Seed complete\n");
console.log("── Business ──────────────────────────────────────────");
console.log(`  ${business.name} (id: ${business.id})`);
console.log(`  ${business.description}`);
console.log(`  MRR: $${business.mrr.toLocaleString()} (+${business.mrr_change_pct}% WoW)`);
console.log(`  Active users: ${business.active_users}`);
console.log(
  `  Signups: ${business.signups_this_week} this week, ${business.signups_last_week} last week`
);

console.log("\n── Support Tickets ───────────────────────────────────");
for (const t of tickets) {
  const ticket = t as { subject: string; sentiment: string; theme: string; created_at: string };
  console.log(`  [${ticket.sentiment}/${ticket.theme}] ${ticket.subject}`);
  console.log(`    ${ticket.created_at}`);
}

console.log("\n── Marketing Posts ───────────────────────────────────");
for (const p of posts) {
  const post = p as {
    channel: string;
    content_summary: string;
    clicks: number;
    signups_attributed: number;
    posted_at: string;
  };
  console.log(`  [${post.channel}] ${post.content_summary}`);
  console.log(
    `    ${post.posted_at} — ${post.clicks.toLocaleString()} clicks, ${post.signups_attributed} signups`
  );
}

console.log("\n── Decisions ─────────────────────────────────────────");
for (const d of decisions) {
  const decision = d as {
    date: string;
    description: string;
    outcome: string | null;
    status: string;
  };
  console.log(`  [${decision.status}] ${decision.date}: ${decision.description}`);
  if (decision.outcome) {
    console.log(`    → ${decision.outcome}`);
  }
}

console.log("\n── Story check ───────────────────────────────────────");
const instagramSpike = posts.find(
  (p) =>
    (p as { channel: string; posted_at: string }).channel === "instagram" &&
    (p as { signups_attributed: number }).signups_attributed >= 20
);
const recentInstagram = posts.filter(
  (p) =>
    (p as { channel: string; posted_at: string }).channel === "instagram" &&
    new Date((p as { posted_at: string }).posted_at) > new Date("2026-06-25")
);
console.log(
  `  Instagram spike post (${(instagramSpike as { signups_attributed: number })?.signups_attributed ?? 0} signups) was NOT repeated this week.`
);
console.log(
  `  Recent Instagram posts drove only ${recentInstagram.reduce((sum, p) => sum + (p as { signups_attributed: number }).signups_attributed, 0)} signups vs ${(instagramSpike as { signups_attributed: number })?.signups_attributed ?? 0} from the spike — explains the dip (${business.signups_this_week} vs ${business.signups_last_week}).`
);
console.log("");

db.close();
