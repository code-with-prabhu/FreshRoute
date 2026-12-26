import { Router } from "express";
import { listNotifications, markAsRead } from "../controllers/notification.controllers.js";

const router = Router();

router.get("/", listNotifications);
router.patch("/:id/read", markAsRead);

export default router;