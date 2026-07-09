# business-health-agent

Monorepo for the Business Health Agent — a tool that tracks business metrics, support signals, marketing performance, and decision outcomes.

## Packages

| Package | Description |
|---------|-------------|
| `packages/server` | Database, business logic, MCP server, HTTP API |
| `packages/cli` | CLI tool |
| `packages/dashboard` | Next.js dashboard app |

## Getting started

```bash
npm install
npm run seed
```

The seed script populates a SQLite database with sample data for **PrepPath**, an SAT-prep app.
