import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';

const VALID_ROLES = ['DONOR', 'NGO', 'VOLUNTEER'];

function sanitizeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    is_verified: Boolean(row.is_verified),
    ngo_id: row.ngo_id ?? null,
  };
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export async function registerUser({ name, email, password, role, ngo_id }) {
  const cleanName = name?.trim();
  const cleanEmail = email?.trim().toLowerCase();
  const cleanRole = role?.toUpperCase();

  if (!cleanName || !cleanEmail || !password || !cleanRole) {
    throw new ApiError(400, 'name, email, password, and role are required');
  }
  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters');
  }
  if (!VALID_ROLES.includes(cleanRole)) {
    throw new ApiError(400, 'Invalid role. Use DONOR, NGO, or VOLUNTEER');
  }

  let parsedNgoId = null;
  if (cleanRole === 'VOLUNTEER' && ngo_id !== '' && ngo_id !== null && ngo_id !== undefined) {
    parsedNgoId = Number(ngo_id);
    if (!Number.isInteger(parsedNgoId) || parsedNgoId <= 0) {
      throw new ApiError(400, 'ngo_id must be a positive integer');
    }

    const [ngoRows] = await pool.execute(
      "SELECT id FROM users WHERE id = ? AND role = 'NGO'",
      [parsedNgoId]
    );
    if (ngoRows.length === 0) {
      throw new ApiError(400, 'Referenced NGO does not exist');
    }
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const isVerified = cleanRole !== 'NGO';

  try {
    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password_hash, role, is_verified, ngo_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [cleanName, cleanEmail, passwordHash, cleanRole, isVerified, parsedNgoId]
    );

    const user = {
      id: result.insertId,
      name: cleanName,
      email: cleanEmail,
      role: cleanRole,
      is_verified: isVerified,
      ngo_id: parsedNgoId,
    };

    return { user, token: signToken(user) };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new ApiError(409, 'Email is already registered');
    }
    throw err;
  }
}

export async function loginUser({ email, password }) {
  const cleanEmail = email?.trim().toLowerCase();

  if (!cleanEmail || !password) {
    throw new ApiError(400, 'email and password are required');
  }

  const [rows] = await pool.execute(
    'SELECT id, name, email, password_hash, role, is_verified, ngo_id FROM users WHERE email = ?',
    [cleanEmail]
  );

  if (rows.length === 0) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const row = rows[0];
  const isMatch = await bcrypt.compare(password, row.password_hash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const user = sanitizeUser(row);
  return { user, token: signToken(user) };
}
