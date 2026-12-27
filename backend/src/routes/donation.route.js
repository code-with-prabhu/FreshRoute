import { Router } from 'express';
import {
  createDonation,
  listDonations,
  getMyDonations,
  getDonationById,
} from '../controllers/donation.controllers.js';
import { createRequest } from '../controllers/request.controllers.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import {
  authorize,
  requireVerifiedNgo,
} from '../middlewares/role.middleware.js';

const router = Router();

// Step 1: Donor publishes food
router.post('/', authenticate, authorize('DONOR'), createDonation);

// Step 2: Verified NGO discovers available food
router.get('/', authenticate, requireVerifiedNgo, listDonations);

// Donor's own listings (must stay above '/:id')
router.get('/my', authenticate, authorize('DONOR'), getMyDonations);

// Single donation details
router.get('/:id', authenticate, getDonationById);

// Step 3: NGO requests a specific donation (still mock until Requests module)
router.post('/:id/requests', authenticate, requireVerifiedNgo, createRequest);

export default router;
