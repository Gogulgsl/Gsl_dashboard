import { Router } from "express";
import * as controller from "../controllers/comparison.js";

const router = Router();

// GET /api/comparison?year1=2024-25&year2=2025-26
router.get("/", controller.get);

export default router;
