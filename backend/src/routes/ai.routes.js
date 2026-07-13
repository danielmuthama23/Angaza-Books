import { Router } from "express";
import { ask } from "../controllers/ai.controller.js";

const router = Router();

router.post("/ask", ask);

export default router;
