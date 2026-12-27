import {Router} from "express";
import { listRequests, approveRequest, rejectRequest, assignVolunteer, markCollected, confirmReceipt } from "../controllers/request.controllers.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize, requireVerifiedNgo } from "../middlewares/role.middleware.js";

const router = Router();

router.get('/', authenticate, listRequests);
router.patch('/:id/approve', authenticate, authorize('DONOR'), approveRequest);
router.patch('/:id/reject', authenticate, authorize('DONOR'), rejectRequest);
router.patch('/:id/assign-volunteer', authenticate, requireVerifiedNgo, assignVolunteer);
router.patch('/:id/collect', authenticate, authorize('VOLUNTEER'), markCollected);
router.patch('/:id/confirm-receipt', authenticate, requireVerifiedNgo, confirmReceipt);

export default router;