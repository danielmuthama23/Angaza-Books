import { Router } from "express";
import { listAlerts, sendAlert } from "../controllers/alerts.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, listAlerts);
router.post("/", requireAuth, requireRole("team"), sendAlert);

export default router;
