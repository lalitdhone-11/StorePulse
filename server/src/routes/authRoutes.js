import { Router } from "express";
import { body } from "express-validator";
import { changePassword, login, me, signup } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { addressRule, emailRule, nameRule, passwordRule } from "../utils/validators.js";

const router = Router();

router.post("/signup", [nameRule, emailRule, addressRule, passwordRule("password"), validate], signup);

router.post("/login", [emailRule, body("password").notEmpty().withMessage("Password is required"), validate], login);

router.get("/me", authenticate, me);
router.put(
  "/password",
  authenticate,
  [body("currentPassword").notEmpty().withMessage("Current password is required"), passwordRule("newPassword"), validate],
  changePassword
);

export default router;
