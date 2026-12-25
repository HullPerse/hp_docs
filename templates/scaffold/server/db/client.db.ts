import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { DATABASE_PATH } from "{{DB_CONFIG_IMPORT}}";

export const createDatabase = (path = DATABASE_PATH) => {
  mkdirSync(dirname(path), { recursive: true });

  const sqlite = new Database(path);
  sqlite.exec("PRAGMA journal_mode = WAL;");
  const database = drizzle(sqlite);

  return Object.assign(database, { close: () => sqlite.close() });
};

export type DatabaseClient = ReturnType<typeof createDatabase>;
