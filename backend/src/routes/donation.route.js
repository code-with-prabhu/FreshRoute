import {Router} from "express";
import { createDonation, listDonations, getMyDonations, getDonationById } from "../controllers/donation.controllers.js";
import { createRequest } from "../controllers/request.controllers.js";
const router = Router();

router.post("/", createDonation);
router.get("/", listDonations);
router.get("/my", getMyDonations);
router.get("/:id", getDonationById);

router.post("/:id/request", createRequest);

export default router;