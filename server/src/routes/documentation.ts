import { Router } from "express";
import * as controller from "../controllers/documentation.js";

const router = Router();

// GET /api/documentation?year=2025-26
router.get("/", controller.list);

// PUT /api/documentation/:id
router.put("/:id", controller.update);

// GET /api/documentation/coverage?year=2025-26
router.get("/coverage", controller.coverage);

export default router;
