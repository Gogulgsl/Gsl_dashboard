import { Router } from "express";
import * as controller from "../controllers/zones.js";

const router = Router();

// GET /api/zones/summary?year=2025-26
router.get("/summary", controller.summary);

export default router;
