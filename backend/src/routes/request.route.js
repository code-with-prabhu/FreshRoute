import {Router} from "express";
import { listRequest, approveRequest, rejectRequest, assignVolunteer, markCollected, confirmRecipt } from "../controllers/request.controllers.js";

const router = Router();

router.get("/", listRequest);
router.patch("/:id/approve", approveRequest);
router.patch("/:id/reject", rejectRequest);
router.patch("/:id/assign-volunteer", assignVolunteer);
router.patch("/:id/collect", markCollected);
router.patch("/:id/confirm-receipt", confirmRecipt);

export default router;