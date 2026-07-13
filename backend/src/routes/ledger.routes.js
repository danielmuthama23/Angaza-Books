import { Router } from "express";
import { listLedger, verify } from "../controllers/ledger.controller.js";

const router = Router();

router.get("/", listLedger);
router.get("/verify", verify);

export default router;
