import { SERVER_PORT } from "{{SERVER_CONFIG_IMPORT}}";
import { createApp } from "./app.server.ts";
import { createDatabase } from "./db/client.db.ts";

const database = createDatabase();
const app = createApp(database);

app.listen(SERVER_PORT);

console.log(`API listening on http://localhost:${SERVER_PORT}`);

const shutdown = async () => {
  await app.stop();
  database.close();
  process.exit(0);
};

const handleSignal = () => {
  void shutdown();
};

process.on("SIGINT", handleSignal);
process.on("SIGTERM", handleSignal);
