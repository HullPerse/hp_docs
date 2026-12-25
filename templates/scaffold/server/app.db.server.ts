import { Elysia } from "elysia";
import { healthSchema } from "{{HEALTH_IMPORT}}";
import type { DatabaseClient } from "./db/client.db.ts";
import { notes } from "./db/schema.db.ts";

export const createApp = (database: DatabaseClient) =>
  new Elysia({ prefix: "/api" })
    .get("/health", () => healthSchema.parse({ status: "ok" }))
    .get("/notes", () => database.select().from(notes));

export type App = ReturnType<typeof createApp>;
