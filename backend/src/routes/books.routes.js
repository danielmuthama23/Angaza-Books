import { Router } from "express";
import { listBooks, addStock, lowStock } from "../controllers/books.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", listBooks);
router.get("/low-stock", lowStock);
router.post("/:id/stock", requireAuth, requireRole("team"), addStock);

export default router;
