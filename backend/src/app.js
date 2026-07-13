import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/auth.routes.js";
import booksRoutes from "./routes/books.routes.js";
import marketplaceRoutes from "./routes/marketplace.routes.js";
import ordersRoutes from "./routes/orders.routes.js";
import ledgerRoutes from "./routes/ledger.routes.js";
import alertsRoutes from "./routes/alerts.routes.js";
import securityRoutes from "./routes/security.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import wishlistRoutes from "./routes/wishlist.routes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: process.env.CORS_ORIGIN || "*", credentials: true }));
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

  app.get("/api/health", (req, res) => res.json({ ok: true, service: "angaza-books-backend", time: new Date().toISOString() }));

  app.use("/api/auth", authRoutes);
  app.use("/api/books", booksRoutes);
  app.use("/api/marketplace", marketplaceRoutes);
  app.use("/api/orders", ordersRoutes);
  app.use("/api/ledger", ledgerRoutes);
  app.use("/api/alerts", alertsRoutes);
  app.use("/api/security", securityRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/wishlist", wishlistRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
