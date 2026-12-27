import { ApiError } from '../utils/ApiError.js';

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission for this action'));
    }
    next();
  };
}

export function requireVerifiedNgo(req, res, next) {
  if (!req.user || req.user.role !== 'NGO') {
    return next(new ApiError(403, 'NGO access required'));
  }
  if (!req.user.is_verified) {
    return next(new ApiError(403, 'NGO account is pending verification'));
  }
  next();
}
