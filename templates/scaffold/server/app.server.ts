import { Elysia } from "elysia";
import { healthSchema } from "{{HEALTH_IMPORT}}";

export const createApp = () =>
  new Elysia({ prefix: "/api" }).get("/health", () => healthSchema.parse({ status: "ok" }));

export type App = ReturnType<typeof createApp>;
