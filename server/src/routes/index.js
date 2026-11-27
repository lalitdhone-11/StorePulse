import { Router } from "express";
import adminRoutes from "./adminRoutes.js";
import authRoutes from "./authRoutes.js";
import ownerRoutes from "./ownerRoutes.js";
import ratingRoutes from "./ratingRoutes.js";
import storeRoutes from "./storeRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/stores", storeRoutes);
router.use("/ratings", ratingRoutes);
router.use("/owner", ownerRoutes);

export default router;
