import { Router } from "express";
import { listStores } from "../controllers/storeController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, authorize("USER"), listStores);

export default router;
