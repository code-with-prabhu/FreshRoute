import { Router } from "express";
import authRoutes from "./auth.routes.js";
import donationRoutes from "./donation.route.js";
import notificationRoutes from "./notification.route.js";
import requestRoutes from "./request.route.js";

const router = Router();
router.use("/auth", authRoutes);
router.use("/donations", donationRoutes);
router.use("/notifications", notificationRoutes);
router.use("/requests", requestRoutes);  

export default router;  