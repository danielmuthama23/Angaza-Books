import "dotenv/config";
import http from "node:http";
import { createApp } from "./app.js";
import { initDb } from "./config/db.js";
import { initSockets } from "./sockets/index.js";
import { logger } from "./utils/logger.js";

const PORT = process.env.PORT || 4000;

async function main() {
  await initDb();

  const app = createApp();
  const server = http.createServer(app);
  initSockets(server, process.env.CORS_ORIGIN || "*");

  server.listen(PORT, () => {
    logger.info(`Angaza Books backend listening on :${PORT}`);
    logger.info(`Hedera mode: ${String(process.env.HEDERA_ENABLED).toLowerCase() === "true" ? "LIVE (testnet/mainnet)" : "simulated (local hash-chain)"}`);
  });
}

main().catch((err) => {
  logger.error("Fatal startup error", err);
  process.exit(1);
});
