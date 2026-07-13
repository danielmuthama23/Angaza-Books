import { Router } from "express";
import { checkout, myOrders, allOrders, confirmOrder } from "../controllers/orders.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/checkout", requireAuth, checkout);
router.get("/mine", requireAuth, myOrders);
router.get("/", requireAuth, requireRole("team"), allOrders);
router.patch("/:id/confirm", requireAuth, requireRole("team"), confirmOrder);

export default router;
