import "./env.js";
import cors from "cors";
import express from "express";
import { config } from "./config.js";
import {
  askQuestion,
  generateWeeklyBriefing,
  getBusinessSummary,
  getDecisionLog,
  getMarketingPerformance,
  getSupportTickets,
  listBusinesses,
  logDecision,
} from "./logic.js";

const app = express();

app.use(
  cors({
    origin: config.corsOrigin,
  })
);
app.use(express.json());

function parseBusinessId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Invalid business id");
  }
  return id;
}

function asyncHandler(
  handler: (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => Promise<void>
) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    handler(req, res, next).catch(next);
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get(
  "/api/businesses",
  asyncHandler(async (_req, res) => {
    res.json(listBusinesses());
  })
);

app.get(
  "/api/businesses/:id/summary",
  asyncHandler(async (req, res) => {
    const businessId = parseBusinessId(req.params.id);
    res.json(getBusinessSummary(businessId));
  })
);

app.get(
  "/api/businesses/:id/tickets",
  asyncHandler(async (req, res) => {
    const businessId = parseBusinessId(req.params.id);
    res.json(getSupportTickets(businessId));
  })
);

app.get(
  "/api/businesses/:id/marketing",
  asyncHandler(async (req, res) => {
    const businessId = parseBusinessId(req.params.id);
    res.json(getMarketingPerformance(businessId));
  })
);

app.get(
  "/api/businesses/:id/decisions",
  asyncHandler(async (req, res) => {
    const businessId = parseBusinessId(req.params.id);
    res.json(getDecisionLog(businessId));
  })
);

app.post(
  "/api/businesses/:id/decisions",
  asyncHandler(async (req, res) => {
    const businessId = parseBusinessId(req.params.id);
    const { description } = req.body as { description?: string };

    if (!description || typeof description !== "string" || !description.trim()) {
      res.status(400).json({ error: "description is required" });
      return;
    }

    res.status(201).json(logDecision(businessId, description.trim()));
  })
);

app.get(
  "/api/businesses/:id/briefing",
  asyncHandler(async (req, res) => {
    const businessId = parseBusinessId(req.params.id);
    const briefing = await generateWeeklyBriefing(businessId);
    res.json({ briefing });
  })
);

app.post(
  "/api/businesses/:id/ask",
  asyncHandler(async (req, res) => {
    const businessId = parseBusinessId(req.params.id);
    const { question } = req.body as { question?: string };

    if (!question || typeof question !== "string" || !question.trim()) {
      res.status(400).json({ error: "question is required" });
      return;
    }

    const answer = await askQuestion(businessId, question.trim());
    res.json({ answer });
  })
);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err.message === "Invalid business id") {
      res.status(400).json({ error: err.message });
      return;
    }

    if (err.message.startsWith("Business not found")) {
      res.status(404).json({ error: err.message });
      return;
    }

    if (err.message.includes("OPENAI_API_KEY")) {
      res.status(503).json({ error: err.message });
      return;
    }

    console.error(err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
);

app.listen(config.port, () => {
  console.error(`HTTP API listening on http://localhost:${config.port}`);
});
