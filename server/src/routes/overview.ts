import { Router } from "express";
import * as controller from "../controllers/overview.js";

const router = Router();

// GET /api/overview?year=2025-26
router.get("/", controller.get);

export default router;
