#!/usr/bin/env node
import { Command } from "commander";
import { runAsk, runHistory, runLog, runStatus } from "./commands.js";

const program = new Command();

program
  .name("result")
  .description("Business health CLI for PrepPath")
  .version("0.1.0");

program
  .command("status")
  .description("Show business summary and weekly briefing")
  .action(async () => {
    try {
      await runStatus();
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command("ask")
  .description("Ask a question about the business")
  .argument("<question>", "Question to ask")
  .action(async (question: string) => {
    try {
      await runAsk(question);
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command("log")
  .description("Log a new decision")
  .argument("<description>", "Decision description")
  .action(async (description: string) => {
    try {
      await runLog(description);
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program
  .command("history")
  .description("Show decision history")
  .action(async () => {
    try {
      await runHistory();
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program.parse();
