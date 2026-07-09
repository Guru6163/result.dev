import chalk from "chalk";
import {
  fetchBriefing,
  fetchDecisions,
  fetchSummary,
  fetchTickets,
  getPrepPathId,
  postDecision,
  postQuestion,
  type Decision,
  type SupportTicket,
} from "./api.js";

const NOTABLE_THEMES = new Set(["pricing", "bug", "feature_request"]);

function formatMrr(mrr: number, changePct: number): string {
  const arrow = changePct >= 0 ? chalk.green("▲") : chalk.red("▼");
  const changeColor = changePct >= 0 ? chalk.green : chalk.red;
  const sign = changePct >= 0 ? "+" : "";
  return `${chalk.bold("$" + mrr.toLocaleString())} ${arrow} ${changeColor(`${sign}${changePct}%`)}`;
}

function formatSignups(thisWeek: number, lastWeek: number): string {
  const delta = thisWeek - lastWeek;
  const deltaText =
    delta === 0
      ? chalk.gray("(flat)")
      : delta > 0
        ? chalk.green(`(+${delta} vs last week)`)
        : chalk.red(`(${delta} vs last week)`);

  return `${chalk.bold(String(thisWeek))} this week · ${lastWeek} last week ${deltaText}`;
}

function findNotableTicket(tickets: SupportTicket[]): SupportTicket | undefined {
  return tickets.find(
    (ticket) =>
      ticket.sentiment === "negative" || NOTABLE_THEMES.has(ticket.theme)
  );
}

export async function runStatus(): Promise<void> {
  const businessId = await getPrepPathId();
  const [summary, briefing, tickets] = await Promise.all([
    fetchSummary(businessId),
    fetchBriefing(businessId),
    fetchTickets(businessId),
  ]);

  const notable = findNotableTicket(tickets);

  console.log();
  console.log(chalk.bold.cyan(`  ${summary.name}`));
  console.log(chalk.gray(`  ${summary.description}`));
  console.log();

  console.log(chalk.bold("  MRR          ") + formatMrr(summary.mrr, summary.mrr_change_pct));
  console.log(
    chalk.bold("  Signups      ") + formatSignups(summary.signups_this_week, summary.signups_last_week)
  );
  console.log(chalk.bold("  Active users ") + chalk.white(String(summary.active_users)));

  if (notable) {
    const flagColor =
      notable.sentiment === "negative" ? chalk.red : chalk.yellow;
    console.log();
    console.log(
      flagColor.bold("  ⚑ Support flag  ") +
        flagColor(`[${notable.theme}] ${notable.subject}`)
    );
  }

  console.log();
  console.log(chalk.bold("  Weekly briefing"));
  console.log(chalk.gray("  " + "─".repeat(50)));
  console.log();
  console.log("  " + briefing.split("\n").join("\n  "));
  console.log();
}

export async function runAsk(question: string): Promise<void> {
  const businessId = await getPrepPathId();
  const ora = (await import("ora")).default;
  const spinner = ora("Thinking...").start();

  try {
    const answer = await postQuestion(businessId, question);
    spinner.stop();
    console.log();
    console.log(chalk.bold.cyan("  Answer"));
    console.log(chalk.gray("  " + "─".repeat(50)));
    console.log();
    console.log("  " + answer.split("\n").join("\n  "));
    console.log();
  } catch (error) {
    spinner.fail("Failed to get answer");
    throw error;
  }
}

export async function runLog(description: string): Promise<void> {
  const businessId = await getPrepPathId();
  const decision = await postDecision(businessId, description);

  console.log();
  console.log(chalk.green("  ✓ Decision logged"));
  console.log(chalk.gray(`  [${decision.status}] ${decision.date}: ${decision.description}`));
  console.log();
}

function formatDecision(decision: Decision): string {
  const status =
    decision.status === "pending"
      ? chalk.yellow("PENDING")
      : chalk.green("EVALUATED");

  const lines = [
    `  ${chalk.bold(decision.date)}  ${status}`,
    `  ${decision.description}`,
  ];

  if (decision.outcome) {
    lines.push(chalk.gray(`  → ${decision.outcome}`));
  }

  return lines.join("\n");
}

export async function runHistory(): Promise<void> {
  const businessId = await getPrepPathId();
  const decisions = await fetchDecisions(businessId);

  console.log();
  console.log(chalk.bold.cyan("  Decision history"));
  console.log(chalk.gray("  " + "─".repeat(50)));
  console.log();

  if (decisions.length === 0) {
    console.log(chalk.gray("  No decisions logged yet."));
    console.log();
    return;
  }

  for (const decision of decisions) {
    console.log(formatDecision(decision));
    console.log();
  }
}
