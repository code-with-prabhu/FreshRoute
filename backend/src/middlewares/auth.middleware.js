import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Missing or invalid authorization token');
    }

    const token = authHeader.split(' ')[1];
    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new ApiError(401, 'Invalid or expired token');
    }

    const [rows] = await pool.execute(
      'SELECT id, name, email, role, is_verified, ngo_id FROM users WHERE id = ?',
      [payload.sub]
    );

    if (rows.length === 0) {
      throw new ApiError(401, 'User account no longer exists');
    }

    const user = rows[0];
    req.user = {
      ...user,
      is_verified: Boolean(user.is_verified),
    };
    next();
  } catch (err) {
    next(err);
  }
}
