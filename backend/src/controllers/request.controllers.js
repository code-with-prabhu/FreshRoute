import * as requestService from '../services/request.service.js';

// Step 3: NGO requests donation
export const createRequest = async (req, res, next) => {
  try {
    const data = await requestService.createRequest(
      req.params.id,
      req.user,
      req.body.requested_qty
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// Role-scoped list of requests
export const listRequests = async (req, res, next) => {
  try {
    const data = await requestService.listRequests(req.user, {
      status: req.query.status,
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// Step 4a: Donor approves request (atomic)
export const approveRequest = async (req, res, next) => {
  try {
    const data = await requestService.approveRequest(req.params.id, req.user.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// Step 4b: Donor rejects request
export const rejectRequest = async (req, res, next) => {
  try {
    const data = await requestService.rejectRequest(req.params.id, req.user.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// Step 5: NGO assigns volunteer
export const assignVolunteer = async (req, res, next) => {
  try {
    const data = await requestService.assignVolunteer(
      req.params.id,
      req.user.id,
      req.body.volunteer_id
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// Step 6: Volunteer confirms collection
export const markCollected = async (req, res, next) => {
  try {
    const data = await requestService.markCollected(req.params.id, req.user.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// Step 7: NGO confirms receipt & completes donation
export const confirmReceipt = async (req, res, next) => {
  try {
    const data = await requestService.confirmReceipt(
      req.params.id,
      req.user.id,
      req.body.final_qty
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};
