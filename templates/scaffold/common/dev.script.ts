import { resolve } from "node:path";

const entries = {{DEV_ENTRIES}};

const children = entries.map((entry) =>
  Bun.spawn([process.execPath, "run", entry.script], {
    cwd: resolve(import.meta.dir, entry.cwd),
    stdin: "inherit",
    stdout: "inherit",
    stderr: "inherit",
  }),
);

const shutdownRequested = new Promise<number>((resolveExit) => {
  process.on("SIGINT", () => resolveExit(0));
  process.on("SIGTERM", () => resolveExit(0));
});

process.exitCode = await Promise.race([shutdownRequested, ...children.map((child) => child.exited)]);

for (const child of children) {
  if (child.exitCode === null) child.kill();
}

await Promise.all(children.map((child) => child.exited));
process.exit(process.exitCode ?? 0);
