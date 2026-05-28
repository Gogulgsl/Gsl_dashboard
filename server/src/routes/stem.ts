import { Router } from "express";
import * as controller from "../controllers/stem.js";

const router = Router();

router.get("/", controller.list);

export default router;
