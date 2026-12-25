#!/usr/bin/env bun
import { CliError } from "./args.ts";
import { PromptCancelledError } from "./menu.ts";
import { runCli } from "./run.ts";

try {
  const code = await runCli(process.argv.slice(2));
  process.exit(code);
} catch (error) {
  if (error instanceof PromptCancelledError) {
    process.exit(130);
  }
  if (error instanceof CliError) {
    console.error(`hp-docs: ${error.message}`);
    process.exit(1);
  }
  console.error(error);
  process.exit(1);
}
