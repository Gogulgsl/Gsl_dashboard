import { Router } from "express";
import * as controller from "../controllers/schools.js";

const router = Router();

// GET /api/schools?year=2025-26&zone=South&executive=1
router.get("/", controller.list);

// PUT /api/schools/:id
router.put("/:id", controller.update);

// GET /api/schools/state-distribution?year=2025-26
router.get("/state-distribution", controller.stateDistribution);

export default router;
