import pool from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { createNotification } from './notification.service.js';

const VALID_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'COLLECTED',
  'COMPLETED',
];

function parsePositiveInt(value, fieldName) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new ApiError(400, `${fieldName} must be a positive integer`);
  }
  return num;
}

function parseNonNegativeInt(value, fieldName) {
  if (value === undefined || value === null || value === '') {
    throw new ApiError(400, `${fieldName} is required`);
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0) {
    throw new ApiError(400, `${fieldName} must be a non-negative integer`);
  }
  return num;
}

async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    try {
      await conn.rollback();
    } catch {
      // Preserve the original error if the connection already dropped
    }
    throw err;
  } finally {
    conn.release();
  }
}

// Step 3: Verified NGO requests a specific quantity from an available donation
export async function createRequest(donationIdParam, ngoUser, requestedQtyParam) {
  const donationId = parsePositiveInt(donationIdParam, 'donation id');
  const requestedQty = parsePositiveInt(requestedQtyParam, 'requested_qty');

  return withTransaction(async (conn) => {
    const [donRows] = await conn.execute(
      `SELECT id, donor_id, food_category, available_qty, status,
              (collection_deadline > UTC_TIMESTAMP()) AS is_before_deadline
       FROM donations
       WHERE id = ?`,
      [donationId]
    );

    if (donRows.length === 0) {
      throw new ApiError(404, 'Donation not found');
    }

    const donation = donRows[0];
    if (donation.status !== 'AVAILABLE') {
      throw new ApiError(409, 'Donation is no longer available');
    }
    if (!Boolean(donation.is_before_deadline)) {
      throw new ApiError(409, 'Collection deadline has passed');
    }
    if (requestedQty > donation.available_qty) {
      throw new ApiError(
        400,
        `Requested quantity exceeds available quantity (${donation.available_qty})`
      );
    }

    const [result] = await conn.execute(
      `INSERT INTO donation_requests (donation_id, ngo_id, requested_qty, status)
       VALUES (?, ?, ?, 'PENDING')`,
      [donationId, ngoUser.id, requestedQty]
    );

    await createNotification(
      donation.donor_id,
      `${ngoUser.name} requested ${requestedQty} units from your donation #${donationId} (${donation.food_category}).`,
      conn
    );

    const [rows] = await conn.execute(
      `SELECT id, donation_id, ngo_id, requested_qty, final_qty, volunteer_id,
              status, collected_at, completed_at, created_at
       FROM donation_requests
       WHERE id = ?`,
      [result.insertId]
    );

    return rows[0];
  });
}

// Role-scoped list of requests with optional ?status= filter
export async function listRequests(user, { status } = {}) {
  const conditions = [];
  const params = [];

  if (user.role === 'DONOR') {
    conditions.push('d.donor_id = ?');
    params.push(user.id);
  } else if (user.role === 'NGO') {
    conditions.push('r.ngo_id = ?');
    params.push(user.id);
  } else if (user.role === 'VOLUNTEER') {
    conditions.push('r.volunteer_id = ?');
    params.push(user.id);
  } else {
    throw new ApiError(403, 'Unsupported role');
  }

  if (status?.trim()) {
    const cleanStatus = status.trim().toUpperCase();
    if (!VALID_STATUSES.includes(cleanStatus)) {
      throw new ApiError(
        400,
        `Invalid status. Use one of: ${VALID_STATUSES.join(', ')}`
      );
    }
    conditions.push('r.status = ?');
    params.push(cleanStatus);
  }

  const [rows] = await pool.execute(
    `SELECT r.id, r.donation_id, r.ngo_id, ngo.name AS ngo_name,
            r.requested_qty, r.final_qty, r.volunteer_id, vol.name AS volunteer_name,
            r.status, r.collected_at, r.completed_at, r.created_at,
            d.donor_id, donor.name AS donor_name, d.food_category,
            d.pickup_location, d.collection_deadline, d.available_qty,
            d.status AS donation_status
     FROM donation_requests r
     JOIN donations d ON d.id = r.donation_id
     JOIN users ngo ON ngo.id = r.ngo_id
     JOIN users donor ON donor.id = d.donor_id
     LEFT JOIN users vol ON vol.id = r.volunteer_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY r.created_at DESC, r.id DESC`,
    params
  );

  return rows;
}

// Step 4a: Donor approves request with atomic SELECT ... FOR UPDATE reservation
export async function approveRequest(requestIdParam, donorId) {
  const requestId = parsePositiveInt(requestIdParam, 'request id');

  return withTransaction(async (conn) => {
    // 1. Lock the request row first
    const [reqRows] = await conn.execute(
      `SELECT id, donation_id, ngo_id, requested_qty, status
       FROM donation_requests
       WHERE id = ?
       FOR UPDATE`,
      [requestId]
    );

    if (reqRows.length === 0) {
      throw new ApiError(404, 'Request not found');
    }
    const request = reqRows[0];

    // 2. Lock the parent donation row (consistent lock order prevents deadlocks)
    const [donRows] = await conn.execute(
      `SELECT id, donor_id, food_category, available_qty, status,
              (collection_deadline > UTC_TIMESTAMP()) AS is_before_deadline
       FROM donations
       WHERE id = ?
       FOR UPDATE`,
      [request.donation_id]
    );

    if (donRows.length === 0) {
      throw new ApiError(404, 'Donation not found');
    }
    const donation = donRows[0];

    // Check ownership before revealing request or stock state
    if (donation.donor_id !== donorId) {
      throw new ApiError(403, 'You can only approve requests for your own donations');
    }
    if (request.status !== 'PENDING') {
      throw new ApiError(409, `Cannot approve a request with status ${request.status}`);
    }
    if (donation.status !== 'AVAILABLE') {
      throw new ApiError(409, 'Donation is no longer available for reservation');
    }
    if (!Boolean(donation.is_before_deadline)) {
      throw new ApiError(409, 'Collection deadline has passed');
    }
    if (donation.available_qty < request.requested_qty) {
      throw new ApiError(
        409,
        `Insufficient available quantity (${donation.available_qty} remaining)`
      );
    }

    // 3. Deduct reserved quantity atomically
    const newAvailableQty = donation.available_qty - request.requested_qty;
    const newDonationStatus = newAvailableQty === 0 ? 'RESERVED' : 'AVAILABLE';

    await conn.execute(
      'UPDATE donations SET available_qty = ?, status = ? WHERE id = ?',
      [newAvailableQty, newDonationStatus, donation.id]
    );

    // 4. Mark request as APPROVED
    await conn.execute(
      "UPDATE donation_requests SET status = 'APPROVED' WHERE id = ?",
      [request.id]
    );

    // 5. Notify the NGO inside the same transaction
    await createNotification(
      request.ngo_id,
      `Your request #${request.id} for ${request.requested_qty} units of ${donation.food_category} (donation #${donation.id}) was approved.`,
      conn
    );

    return {
      id: request.id,
      donation_id: donation.id,
      ngo_id: request.ngo_id,
      requested_qty: request.requested_qty,
      status: 'APPROVED',
      donation_available_qty: newAvailableQty,
      donation_status: newDonationStatus,
    };
  });
}

// Step 4b: Donor rejects a pending request
export async function rejectRequest(requestIdParam, donorId) {
  const requestId = parsePositiveInt(requestIdParam, 'request id');

  return withTransaction(async (conn) => {
    const [reqRows] = await conn.execute(
      `SELECT id, donation_id, ngo_id, status
       FROM donation_requests
       WHERE id = ?
       FOR UPDATE`,
      [requestId]
    );

    if (reqRows.length === 0) {
      throw new ApiError(404, 'Request not found');
    }
    const request = reqRows[0];

    const [donRows] = await conn.execute(
      'SELECT id, donor_id, food_category FROM donations WHERE id = ?',
      [request.donation_id]
    );
    if (donRows.length === 0) {
      throw new ApiError(404, 'Donation not found');
    }
    const donation = donRows[0];

    if (donation.donor_id !== donorId) {
      throw new ApiError(403, 'You can only reject requests for your own donations');
    }
    if (request.status !== 'PENDING') {
      throw new ApiError(409, `Cannot reject a request with status ${request.status}`);
    }

    await conn.execute(
      "UPDATE donation_requests SET status = 'REJECTED' WHERE id = ?",
      [request.id]
    );

    await createNotification(
      request.ngo_id,
      `Your request #${request.id} for ${donation.food_category} (donation #${donation.id}) was rejected.`,
      conn
    );

    return {
      id: request.id,
      donation_id: donation.id,
      status: 'REJECTED',
    };
  });
}

// Step 5: Verified NGO assigns one of its volunteers to an APPROVED request
export async function assignVolunteer(requestIdParam, ngoId, volunteerIdParam) {
  const requestId = parsePositiveInt(requestIdParam, 'request id');
  const volunteerId = parsePositiveInt(volunteerIdParam, 'volunteer_id');

  return withTransaction(async (conn) => {
    const [reqRows] = await conn.execute(
      `SELECT id, donation_id, ngo_id, status
       FROM donation_requests
       WHERE id = ?
       FOR UPDATE`,
      [requestId]
    );

    if (reqRows.length === 0) {
      throw new ApiError(404, 'Request not found');
    }
    const request = reqRows[0];

    if (request.ngo_id !== ngoId) {
      throw new ApiError(403, 'You can only assign volunteers to your own requests');
    }
    if (request.status !== 'APPROVED') {
      throw new ApiError(409, 'Volunteers can only be assigned to APPROVED requests');
    }

    const [volRows] = await conn.execute(
      `SELECT id, name
       FROM users
       WHERE id = ? AND role = 'VOLUNTEER' AND ngo_id = ?`,
      [volunteerId, ngoId]
    );
    if (volRows.length === 0) {
      throw new ApiError(400, 'Volunteer not found or does not belong to your NGO');
    }

    await conn.execute(
      'UPDATE donation_requests SET volunteer_id = ? WHERE id = ?',
      [volunteerId, request.id]
    );

    await createNotification(
      volunteerId,
      `You have been assigned to collect donation #${request.donation_id} (request #${request.id}).`,
      conn
    );

    return {
      id: request.id,
      donation_id: request.donation_id,
      volunteer_id: volunteerId,
      volunteer_name: volRows[0].name,
      status: request.status,
    };
  });
}

// Step 6: Assigned volunteer confirms collection
export async function markCollected(requestIdParam, volunteerId) {
  const requestId = parsePositiveInt(requestIdParam, 'request id');

  return withTransaction(async (conn) => {
    const [reqRows] = await conn.execute(
      `SELECT id, donation_id, ngo_id, volunteer_id, status
       FROM donation_requests
       WHERE id = ?
       FOR UPDATE`,
      [requestId]
    );

    if (reqRows.length === 0) {
      throw new ApiError(404, 'Request not found');
    }
    const request = reqRows[0];

    if (request.volunteer_id !== volunteerId) {
      throw new ApiError(403, 'You are not the assigned volunteer for this pickup');
    }
    if (request.status !== 'APPROVED') {
      throw new ApiError(409, `Cannot mark collected from status ${request.status}`);
    }

    await conn.execute(
      `UPDATE donation_requests
       SET status = 'COLLECTED', collected_at = UTC_TIMESTAMP()
       WHERE id = ?`,
      [request.id]
    );

    const [donRows] = await conn.execute(
      'SELECT donor_id, food_category FROM donations WHERE id = ?',
      [request.donation_id]
    );
    const donation = donRows[0];

    await createNotification(
      request.ngo_id,
      `Volunteer collected request #${request.id} for donation #${request.donation_id} (${donation.food_category}). Please confirm receipt upon delivery.`,
      conn
    );
    await createNotification(
      donation.donor_id,
      `Donation #${request.donation_id} (request #${request.id}) has been collected by the volunteer.`,
      conn
    );

    const [updated] = await conn.execute(
      'SELECT id, donation_id, status, collected_at FROM donation_requests WHERE id = ?',
      [request.id]
    );

    return updated[0];
  });
}

// Step 7: Verified NGO confirms receipt, records final_qty, and completes donation if exhausted
export async function confirmReceipt(requestIdParam, ngoId, finalQtyParam) {
  const requestId = parsePositiveInt(requestIdParam, 'request id');
  const finalQty = parseNonNegativeInt(finalQtyParam, 'final_qty');

  return withTransaction(async (conn) => {
    const [reqRows] = await conn.execute(
      `SELECT id, donation_id, ngo_id, status
       FROM donation_requests
       WHERE id = ?
       FOR UPDATE`,
      [requestId]
    );

    if (reqRows.length === 0) {
      throw new ApiError(404, 'Request not found');
    }
    const request = reqRows[0];

    const [donRows] = await conn.execute(
      'SELECT id, donor_id, food_category, available_qty, status FROM donations WHERE id = ? FOR UPDATE',
      [request.donation_id]
    );
    if (donRows.length === 0) {
      throw new ApiError(404, 'Donation not found');
    }
    const donation = donRows[0];

    if (request.ngo_id !== ngoId) {
      throw new ApiError(403, 'You can only confirm receipt for your own requests');
    }
    if (request.status !== 'COLLECTED') {
      throw new ApiError(409, 'Request must be marked COLLECTED before confirming receipt');
    }

    await conn.execute(
      `UPDATE donation_requests
       SET final_qty = ?, status = 'COMPLETED', completed_at = UTC_TIMESTAMP()
       WHERE id = ?`,
      [finalQty, request.id]
    );

    let updatedDonationStatus = donation.status;
    if (donation.available_qty === 0) {
      const [activeRows] = await conn.execute(
        `SELECT COUNT(*) AS active_count
         FROM donation_requests
         WHERE donation_id = ? AND status IN ('APPROVED', 'COLLECTED')`,
        [donation.id]
      );
      if (Number(activeRows[0].active_count) === 0) {
        await conn.execute(
          "UPDATE donations SET status = 'COMPLETED' WHERE id = ?",
          [donation.id]
        );
        updatedDonationStatus = 'COMPLETED';
      }
    }

    await createNotification(
      donation.donor_id,
      `Receipt confirmed for donation #${donation.id} (request #${request.id}, ${donation.food_category}). Final quantity received: ${finalQty}.`,
      conn
    );

    const [updated] = await conn.execute(
      `SELECT id, donation_id, final_qty, status, completed_at
       FROM donation_requests
       WHERE id = ?`,
      [request.id]
    );

    return {
      ...updated[0],
      donation_status: updatedDonationStatus,
    };
  });
}
