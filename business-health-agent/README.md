# business-health-agent

A business-health agent that gives founders a weekly plain-English briefing with memory of past decisions, accessible via CLI or dashboard.

## Why this exists

Most founders track metrics, support tickets, and marketing in separate tools — and repeat the same mistakes because nothing remembers what was already tried. This project demonstrates that a business's data and decision history can live in one place and be reasoned over consistently, regardless of whether the founder is using a terminal or a browser.

## Architecture

One shared backend (`packages/server/src/logic.ts`) holds all business logic — database queries, AI briefing generation, and Q&A. That logic is exposed two ways:

| Layer | Package | Role |
|-------|---------|------|
| **Logic** | `packages/server` | SQLite database, `logic.ts`, seed data |
| **MCP server** | `packages/server` | Stdio transport for agent/tool use (`npm run mcp`) |
| **HTTP API** | `packages/server` | REST API for web clients (`npm run http`) |
| **CLI** | `packages/cli` | Terminal client — `result status`, `result ask`, etc. |
| **Dashboard** | `packages/dashboard` | Next.js web UI |

Both the CLI and dashboard are thin clients that call the same HTTP API. The MCP server calls `logic.ts` directly (no HTTP hop). Every interface sees the same data and the same decision memory.

```
                    ┌─────────────┐
                    │  logic.ts   │
                    │  + SQLite   │
                    └──────┬──────┘
           ┌───────────────┼───────────────┐
           │               │               │
    ┌──────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
    │ MCP server  │ │  HTTP API   │ │  (direct)   │
    │  (stdio)    │ │  :4000      │ │             │
    └─────────────┘ └──────┬──────┘ └─────────────┘
                           │
                  ┌────────┴────────┐
                  │                 │
           ┌──────▼──────┐  ┌──────▼──────┐
           │     CLI     │  │  Dashboard  │
           │   `result`  │  │  :3000      │
           └─────────────┘  └─────────────┘
```

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Add your OpenAI API key to .env

cp packages/dashboard/.env.example packages/dashboard/.env.local
```

### 3. Seed sample data

Creates **PrepPath**, an SAT-prep app with realistic metrics, support tickets, marketing posts, and decision history:

```bash
npm run seed
```

### 4. Start the HTTP API

```bash
npm run http
```

Runs on `http://localhost:4000` (configurable via `PORT`).

### 5. Start the dashboard

In a second terminal:

```bash
npm run dev
```

Open **http://localhost:3000**.

### 6. Install the CLI

In a third terminal (one-time):

```bash
cd packages/cli && npm link
```

Then use it anywhere:

```bash
result status
result ask "why did signups drop this week?"
result log "Try another student success reel on Instagram"
result history
```

## Demo walkthrough

The seeded PrepPath data tells a coherent story:

- MRR is $1,240, up 8% week-over-week
- Signups dipped from 52 to 47 — because a viral Instagram post two weeks ago wasn't repeated
- Support tickets include a request for annual pricing
- A past decision to cut prices by 20% was evaluated as ineffective

Try the same question in both places:

```bash
result ask "why did signups drop this week?"
```

…and in the dashboard Ask box. Both reason over the same data and reference the Instagram marketing post pattern.

## All commands

| Command | Description |
|---------|-------------|
| `npm run seed` | Populate SQLite with PrepPath sample data |
| `npm run http` | Start HTTP API on port 4000 |
| `npm run dev` | Start Next.js dashboard on port 3000 |
| `npm run mcp` | Start MCP server (stdio) |
| `npm run test` | Run server logic smoke test |
| `result status` | CLI: summary + weekly briefing |
| `result ask "<q>"` | CLI: ask a question |
| `result log "<desc>"` | CLI: log a new decision |
| `result history` | CLI: show decision log |

## Configuration

| Variable | Package | Default | Description |
|----------|---------|---------|-------------|
| `OPENAI_API_KEY` | server | — | Required for briefing and ask |
| `OPENAI_MODEL` | server | `gpt-4o` | OpenAI model name |
| `PORT` | server | `4000` | HTTP API port |
| `CORS_ORIGIN` | server | `http://localhost:3000` | Allowed dashboard origin |
| `DATABASE_PATH` | server | `packages/server/data/...` | SQLite file path |
| `API_BASE_URL` | cli | `http://localhost:4000` | HTTP API URL |
| `BUSINESS_NAME` | cli | `PrepPath` | Demo business name |
| `NEXT_PUBLIC_API_BASE_URL` | dashboard | `http://localhost:4000` | HTTP API URL |
| `NEXT_PUBLIC_BUSINESS_NAME` | dashboard | `PrepPath` | Demo business name |

See `.env.example` in the repo root and in each package for details.

## Packages

| Package | Description |
|---------|-------------|
| `packages/server` | Database, business logic, MCP server, HTTP API |
| `packages/cli` | `result` CLI tool |
| `packages/dashboard` | Next.js dashboard app |
