import { Router } from "express";
import * as controller from "../controllers/teams.js";

const router = Router();

// GET /api/teams?year=2025-26
router.get("/", controller.list);

// PUT /api/teams/:id
router.put("/:id", controller.update);

export default router;
