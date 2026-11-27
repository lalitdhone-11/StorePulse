import { Router } from "express";
import { getDashboard } from "../controllers/ownerController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/dashboard", authenticate, authorize("OWNER"), getDashboard);

export default router;
