import { Router } from "express";
import { body } from "express-validator";
import {
  createStore,
  createUser,
  getDashboard,
  getUser,
  listAvailableOwners,
  listStores,
  listUsers,
} from "../controllers/adminController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { addressRule, emailRule, idParamRule, nameRule, passwordRule } from "../utils/validators.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/dashboard", getDashboard);

router.get("/users", listUsers);
router.get("/users/:id", [idParamRule("id"), validate], getUser);
router.post(
  "/users",
  [
    nameRule,
    emailRule,
    addressRule,
    passwordRule("password"),
    body("role").isIn(["ADMIN", "USER", "OWNER"]).withMessage("Role must be Admin, User or Owner"),
    validate,
  ],
  createUser
);

router.get("/stores", listStores);
router.get("/owners/available", listAvailableOwners);
router.post(
  "/stores",
  [nameRule, emailRule, addressRule, body("ownerId").isInt({ min: 1 }).withMessage("Choose a store owner"), validate],
  createStore
);

export default router;
