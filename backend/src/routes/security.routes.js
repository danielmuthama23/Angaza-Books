import { Router } from "express";
import { listCameras, reportIntrusion } from "../controllers/security.controller.js";
import { requireAuth, requireServiceSecret } from "../middleware/auth.js";

const router = Router();

router.get("/cameras", requireAuth, listCameras);
// Called by the Python cv-service, not the browser — authenticated with a shared secret instead of a user JWT.
router.post("/intrusion", requireServiceSecret, reportIntrusion);

export default router;
