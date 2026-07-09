import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  askQuestion,
  generateWeeklyBriefing,
  getBusinessSummary,
  getDecisionLog,
  getMarketingPerformance,
  getSupportTickets,
  listBusinesses,
  logDecision,
  resolveBusinessId,
} from "./logic.js";

const server = new McpServer({
  name: "business-health-agent",
  version: "0.1.0",
});

const businessIdSchema = {
  business_id: z.coerce
    .number()
    .int()
    .min(0)
    .optional()
    .describe(
      "Business ID. Use 0 or omit to target the latest seeded business. Call list_businesses to see IDs."
    ),
};

function jsonResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

function textResult(text: string) {
  return {
    content: [{ type: "text" as const, text }],
  };
}

server.registerTool(
  "list_businesses",
  {
    description: "List all businesses and their IDs",
    inputSchema: {},
  },
  async () => jsonResult(listBusinesses())
);

server.registerTool(
  "get_business_summary",
  {
    description: "Get key metrics and summary for a business",
    inputSchema: businessIdSchema,
  },
  async ({ business_id }) =>
    jsonResult(getBusinessSummary(resolveBusinessId(business_id)))
);

server.registerTool(
  "get_support_tickets",
  {
    description: "Get support tickets for a business",
    inputSchema: businessIdSchema,
  },
  async ({ business_id }) =>
    jsonResult(getSupportTickets(resolveBusinessId(business_id)))
);

server.registerTool(
  "get_marketing_performance",
  {
    description: "Get marketing posts and performance metrics for a business",
    inputSchema: businessIdSchema,
  },
  async ({ business_id }) =>
    jsonResult(getMarketingPerformance(resolveBusinessId(business_id)))
);

server.registerTool(
  "get_decision_log",
  {
    description: "Get the decision log for a business",
    inputSchema: businessIdSchema,
  },
  async ({ business_id }) =>
    jsonResult(getDecisionLog(resolveBusinessId(business_id)))
);

server.registerTool(
  "log_decision",
  {
    description: "Log a new pending decision for a business",
    inputSchema: {
      ...businessIdSchema,
      description: z.string().min(1).describe("Description of the decision"),
    },
  },
  async ({ business_id, description }) =>
    jsonResult(logDecision(resolveBusinessId(business_id), description))
);

server.registerTool(
  "generate_weekly_briefing",
  {
    description: "Generate a plain-English weekly briefing for a business",
    inputSchema: businessIdSchema,
  },
  async ({ business_id }) =>
    textResult(await generateWeeklyBriefing(resolveBusinessId(business_id)))
);

server.registerTool(
  "ask_question",
  {
    description: "Ask a free-text question about a business using its data",
    inputSchema: {
      ...businessIdSchema,
      question: z.string().min(1).describe("Question to answer"),
    },
  },
  async ({ business_id, question }) =>
    textResult(await askQuestion(resolveBusinessId(business_id), question))
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Business Health Agent MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in MCP server:", error);
  process.exit(1);
});
