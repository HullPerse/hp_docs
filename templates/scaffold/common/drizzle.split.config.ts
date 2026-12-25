import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./apps/server/src/db/schema.db.ts",
  out: "./apps/server/src/db/migrations",
  dialect: "sqlite",
  dbCredentials: {
    url: "./apps/server/data/app.sqlite",
  },
});
