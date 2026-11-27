import { Router } from "express";
import { rateStore } from "../controllers/ratingController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { idParamRule, ratingValueRule } from "../utils/validators.js";

const router = Router();

router.put("/:storeId", authenticate, authorize("USER"), [idParamRule("storeId"), ratingValueRule, validate], rateStore);

export default router;
