import crypto from "node:crypto";
import { db } from "../config/db.js";
import { getIO } from "../sockets/index.js";

export async function listAlerts(req, res) {
  await db.read();
  res.json(db.data.alerts);
}

export async function sendAlert(req, res) {
  const { title, body, sev = "warning", kind = "security" } = req.body;
  await db.read();
  const alert = { id: crypto.randomUUID(), title, body, sev, kind, time: new Date().toISOString() };
  db.data.alerts.unshift(alert);
  await db.write();
  getIO()?.emit("alerts:new", alert);
  res.status(201).json(alert);
}
