import { Router } from "express";
import { signup, login, socialLogin, me } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/social", socialLogin);
router.get("/me", requireAuth, me);

export default router;
