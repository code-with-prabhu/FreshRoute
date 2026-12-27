import pool from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';

function parsePositiveInt(value, fieldName) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new ApiError(400, `${fieldName} must be a positive integer`);
  }
  return num;
}

function toMysqlDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, 'Invalid date/time format');
  }
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

// Step 1: Donor publishes surplus food
export async function createDonation(donorId, payload) {
  const foodCategory = payload.food_category?.trim();
  const pickupLocation = payload.pickup_location?.trim();
  const imageUrl = payload.image_url?.trim() || null;

  if (!foodCategory || !pickupLocation || !payload.collection_deadline) {
    throw new ApiError(
      400,
      'food_category, total_qty, pickup_location, and collection_deadline are required'
    );
  }
  if (foodCategory.length > 80) {
    throw new ApiError(400, 'food_category must be 80 characters or fewer');
  }
  if (pickupLocation.length > 255) {
    throw new ApiError(400, 'pickup_location must be 255 characters or fewer');
  }
  if (imageUrl && imageUrl.length > 512) {
    throw new ApiError(400, 'image_url must be 512 characters or fewer');
  }

  const totalQty = parsePositiveInt(payload.total_qty, 'total_qty');

  const deadlineDate = new Date(payload.collection_deadline);
  if (Number.isNaN(deadlineDate.getTime())) {
    throw new ApiError(400, 'collection_deadline must be a valid date/time');
  }
  if (deadlineDate.getTime() <= Date.now()) {
    throw new ApiError(400, 'collection_deadline must be in the future');
  }

  const mysqlDeadline = toMysqlDateTime(deadlineDate);

  const [result] = await pool.execute(
    `INSERT INTO donations
       (donor_id, food_category, total_qty, available_qty, image_url, pickup_location, collection_deadline, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'AVAILABLE')`,
    [
      donorId,
      foodCategory,
      totalQty,
      totalQty,
      imageUrl,
      pickupLocation,
      mysqlDeadline,
    ]
  );

  const [rows] = await pool.execute(
    `SELECT d.id, d.donor_id, u.name AS donor_name, d.food_category,
            d.total_qty, d.available_qty, d.image_url, d.pickup_location,
            d.collection_deadline, d.status, d.created_at
     FROM donations d
     JOIN users u ON u.id = d.donor_id
     WHERE d.id = ?`,
    [result.insertId]
  );

  return rows[0];
}

// Step 2: Verified NGO discovers available donations with optional filters
export async function listAvailableDonations({
  location,
  category,
  deadlineBefore,
} = {}) {
  const conditions = [
    "d.status = 'AVAILABLE'",
    'd.available_qty > 0',
    'd.collection_deadline > UTC_TIMESTAMP()',
  ];
  const params = [];

  if (location?.trim()) {
    conditions.push('d.pickup_location LIKE ?');
    params.push(`%${location.trim()}%`);
  }

  if (category?.trim()) {
    conditions.push('d.food_category LIKE ?');
    params.push(`%${category.trim()}%`);
  }

  if (deadlineBefore?.trim()) {
    const mysqlDeadline = toMysqlDateTime(deadlineBefore.trim());
    conditions.push('d.collection_deadline <= ?');
    params.push(mysqlDeadline);
  }

  const [rows] = await pool.execute(
    `SELECT d.id, d.donor_id, u.name AS donor_name, d.food_category,
            d.total_qty, d.available_qty, d.image_url, d.pickup_location,
            d.collection_deadline, d.status, d.created_at
     FROM donations d
     JOIN users u ON u.id = d.donor_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY d.collection_deadline ASC`,
    params
  );

  return rows;
}

// Donor's own published donations
export async function getDonationsByDonor(donorId) {
  const [rows] = await pool.execute(
    `SELECT id, donor_id, food_category, total_qty, available_qty,
            image_url, pickup_location, collection_deadline, status, created_at
     FROM donations
     WHERE donor_id = ?
     ORDER BY created_at DESC`,
    [donorId]
  );

  return rows;
}

// Single donation lookup
export async function getDonationById(id) {
  const donationId = parsePositiveInt(id, 'donation id');

  const [rows] = await pool.execute(
    `SELECT d.id, d.donor_id, u.name AS donor_name, d.food_category,
            d.total_qty, d.available_qty, d.image_url, d.pickup_location,
            d.collection_deadline, d.status, d.created_at
     FROM donations d
     JOIN users u ON u.id = d.donor_id
     WHERE d.id = ?`,
    [donationId]
  );

  if (rows.length === 0) {
    throw new ApiError(404, 'Donation not found');
  }

  return rows[0];
}
