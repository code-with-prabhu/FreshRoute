import * as donationService from "../services/donation.service.js";

export const createDonation = async (req, res, next) => {
  try {
    const data = await donationService.createDonation(req.user.id, req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const listDonations = async (req, res, next) => {
  try {
    const { location, category, deadlineBefore } = req.query;
    const data = await donationService.listAvailableDonations({
      location,
      category,
      deadlineBefore,
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const getMyDonations = async (req, res, next) => {
  try {
    const data = await donationService.getDonationsByDonor(req.user.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const getDonationById = async (req, res, next) => {
  try {
    const data = await donationService.getDonationById(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};
