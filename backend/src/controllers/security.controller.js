import crypto from "node:crypto";
import { db } from "../config/db.js";
import { recordEvent } from "../services/hederaService.js";
import { notifyOwner } from "../services/notificationService.js";
import { getIO } from "../sockets/index.js";

export async function listCameras(req, res) {
  await db.read();
  res.json(db.data.cameras);
}

/**
 * Called by cv-service/detector/alert_dispatcher.py whenever YOLO flags a
 * person inside a restricted zone. Writes an immutable ledger entry, raises
 * a dashboard alert, and pushes a real-time websocket event so the CCTV
 * page and owner notifications update with no perceptible delay.
 */
export async function reportIntrusion(req, res) {
  const { cameraId, confidence, bbox, snapshotUrl, note } = req.body;
  await db.read();
  const camera = db.data.cameras.find((c) => c.id === cameraId);
  if (!camera) return res.status(404).json({ error: `Unknown camera ${cameraId}` });

  const ledgerEntry = await recordEvent({
    type: "security",
    title: `Unrecognized entry — ${cameraId} (${camera.label})`,
    meta: { cameraId, confidence, bbox, snapshotUrl },
  });

  const alert = {
    id: crypto.randomUUID(),
    sev: "critical",
    kind: "security",
    title: `Intrusion detected — ${camera.label}`,
    body: note || `YOLO object detection flagged an unrecognized person (confidence ${(confidence * 100).toFixed(0)}%) in a restricted zone.`,
    time: new Date().toISOString(),
    cameraId,
    snapshotUrl: snapshotUrl || null,
  };
  db.data.alerts.unshift(alert);
  await db.write();

  await notifyOwner({
    subject: `[Angaza Books] Intrusion detected — ${camera.label}`,
    message: alert.body,
  });

  const io = getIO();
  io?.emit("security:intrusion", { alert, ledgerEntry, camera });
  io?.emit("ledger:new", ledgerEntry);
  io?.emit("alerts:new", alert);

  res.status(201).json({ alert, ledgerEntry });
}
