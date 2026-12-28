import { registerUser, loginUser } from "../services/auth.services.js";
export const login = async (req, res, next) => {
  try {
    const data = await loginUser(req.body);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const register = async (req, res, next) => {
  // registration logic
  try {
    const data = await registerUser(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  // get user info logic
  res.status(200).json({
    success: true,
    data: req.user,
  });
};
