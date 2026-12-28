import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from './config/db.js';

function hoursFromNowMysql(hours) {
  const date = new Date(Date.now() + hours * 60 * 60 * 1000);
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

async function upsertUser({ name, email, passwordHash, role, isVerified, ngoId = null }) {
  const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    return existing[0].id;
  }

  const [result] = await pool.execute(
    `INSERT INTO users (name, email, password_hash, role, is_verified, ngo_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, email, passwordHash, role, isVerified, ngoId]
  );
  return result.insertId;
}

async function seed() {
  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Donors
  const donor1Id = await upsertUser({
    name: 'Spice Garden Restaurant',
    email: 'donor1@freshroute.test',
    passwordHash,
    role: 'DONOR',
    isVerified: true,
  });

  const donor2Id = await upsertUser({
    name: 'Sunrise Bakery & Cafe',
    email: 'donor2@freshroute.test',
    passwordHash,
    role: 'DONOR',
    isVerified: true,
  });

  // 2. NGOs (one verified, one pending verification for testing 403s)
  const verifiedNgoId = await upsertUser({
    name: 'Helping Hands Foundation',
    email: 'ngo1@freshroute.test',
    passwordHash,
    role: 'NGO',
    isVerified: true,
  });

  await upsertUser({
    name: 'Community Care Trust',
    email: 'ngo2@freshroute.test',
    passwordHash,
    role: 'NGO',
    isVerified: false,
  });

  // 3. Volunteers linked to Helping Hands Foundation
  const volunteer1Id = await upsertUser({
    name: 'Aarav Das',
    email: 'vol1@freshroute.test',
    passwordHash,
    role: 'VOLUNTEER',
    isVerified: true,
    ngoId: verifiedNgoId,
  });

  const volunteer2Id = await upsertUser({
    name: 'Sneha Mohanty',
    email: 'vol2@freshroute.test',
    passwordHash,
    role: 'VOLUNTEER',
    isVerified: true,
    ngoId: verifiedNgoId,
  });

  // 4. Sample Donations (skip if donations already exist for donor1)
  const [existingDonations] = await pool.execute(
    'SELECT id FROM donations WHERE donor_id IN (?, ?) LIMIT 1',
    [donor1Id, donor2Id]
  );

  if (existingDonations.length === 0) {
    const sampleDonations = [
      {
        donor_id: donor1Id,
        food_category: 'Cooked Meals',
        total_qty: 40,
        available_qty: 40,
        pickup_location: 'Link Road, Cuttack',
        collection_deadline: hoursFromNowMysql(3),
      },
      {
        donor_id: donor1Id,
        food_category: 'Veg Biryani & Dal',
        total_qty: 25,
        available_qty: 20,
        pickup_location: 'Badambadi, Cuttack',
        collection_deadline: hoursFromNowMysql(6),
      },
      {
        donor_id: donor2Id,
        food_category: 'Bakery',
        total_qty: 50,
        available_qty: 50,
        pickup_location: 'College Square, Cuttack',
        collection_deadline: hoursFromNowMysql(5),
      },
      {
        donor_id: donor2Id,
        food_category: 'Packaged Sandwiches',
        total_qty: 30,
        available_qty: 30,
        pickup_location: 'Saheed Nagar, Bhubaneswar',
        collection_deadline: hoursFromNowMysql(10),
      },
      {
        donor_id: donor1Id,
        food_category: 'Dry Ration & Rice',
        total_qty: 60,
        available_qty: 60,
        pickup_location: 'Patia, Bhubaneswar',
        collection_deadline: hoursFromNowMysql(24),
      },
    ];

    let firstDonationId = null;
    for (const d of sampleDonations) {
      const [res] = await pool.execute(
        `INSERT INTO donations
           (donor_id, food_category, total_qty, available_qty, image_url, pickup_location, collection_deadline, status)
         VALUES (?, ?, ?, ?, NULL, ?, ?, 'AVAILABLE')`,
        [
          d.donor_id,
          d.food_category,
          d.total_qty,
          d.available_qty,
          d.pickup_location,
          d.collection_deadline,
        ]
      );
      if (!firstDonationId) firstDonationId = res.insertId;
    }

    // 5. One sample PENDING request + Donor notification
    await pool.execute(
      `INSERT INTO donation_requests (donation_id, ngo_id, requested_qty, status)
       VALUES (?, ?, 10, 'PENDING')`,
      [firstDonationId, verifiedNgoId]
    );

    await pool.execute(
      `INSERT INTO notifications (user_id, message, is_read)
       VALUES (?, ?, FALSE)`,
      [
        donor1Id,
        `Helping Hands Foundation requested 10 units from your donation #${firstDonationId} (Cooked Meals).`,
      ]
    );
  }

  console.log('Seed completed. Test accounts (password: password123):');
  console.table([
    { role: 'DONOR', email: 'donor1@freshroute.test', id: donor1Id, verified: true },
    { role: 'DONOR', email: 'donor2@freshroute.test', id: donor2Id, verified: true },
    { role: 'NGO', email: 'ngo1@freshroute.test', id: verifiedNgoId, verified: true },
    { role: 'NGO', email: 'ngo2@freshroute.test', id: '(pending)', verified: false },
    { role: 'VOLUNTEER', email: 'vol1@freshroute.test', id: volunteer1Id, ngo_id: verifiedNgoId },
    { role: 'VOLUNTEER', email: 'vol2@freshroute.test', id: volunteer2Id, ngo_id: verifiedNgoId },
  ]);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
