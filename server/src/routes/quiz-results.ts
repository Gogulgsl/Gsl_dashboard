import { Router } from "express";
import * as controller from "../controllers/quiz-results.js";

const router = Router();

// GET /api/quiz-results?year=2025-26
router.get("/", controller.list);

// GET /api/quiz-results/flat?year=2025-26
router.get("/flat", controller.listFlat);

// PUT /api/quiz-results/:id
router.put("/:id", controller.update);

export default router;
