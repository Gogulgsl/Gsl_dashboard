import { Router } from "express";
import * as controller from "../controllers/academic-years.js";

const router = Router();

// GET /api/academic-years
router.get("/", controller.list);

export default router;
