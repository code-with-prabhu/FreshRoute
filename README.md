# 🌿 FreshRoute — Surplus Food Rescue & Logistics Platform

![AWS 3-Tier](https://img.shields.io/badge/AWS-3--Tier%20VPC-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white) ![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black) ![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white) ![MySQL](https://img.shields.io/badge/Database-MySQL%208%20\(RDS\)-4479A1?style=for-the-badge&logo=mysql&logoColor=white)

**FreshRoute** is a cloud-native food donation and last-mile pickup coordination platform that connects food donors (restaurants, event organizers, households) with verified NGOs and field volunteers before surplus food expires.

Deployed on a **production-style, 3-tier AWS VPC architecture**, FreshRoute isolates its compute and database layers inside private subnets while serving a fast, serverless React frontend from Amazon S3.

---

## 🎯 Problem Statement

Every day, significant quantities of edible surplus food from restaurants, caterers, and events go to waste while local NGOs struggle to discover, claim, and coordinate timely pickups. Existing ad-hoc coordination (phone calls, WhatsApp groups) suffers from:

* **Race conditions & double-booking:** Multiple NGOs claiming the same batch of food simultaneously.
* **Expiration blind spots:** No real-time countdowns or structured filtering by pickup deadline, category, or location.
* **Broken handoffs:** Lack of visibility between donor approval, volunteer dispatch, pickup confirmation, and final NGO receipt.

**FreshRoute solves this** by providing role-based workflows, **atomic MySQL InnoDB transactions** (`SELECT ... FOR UPDATE`) to prevent over-claiming, live deadline tracking, and end-to-end pickup status notifications.

---

## 🏗️ Cloud Architecture (AWS 3-Tier VPC)

FreshRoute runs inside a custom `/16` VPC (`10.0.0.0/16`) spanning **2 Availability Zones** (`ap-south-1a` & `ap-south-1b`) with strict **Security Group chaining**—zero public exposure on EC2 or RDS.

```
![FreshRoute 3-Tier AWS Cloud Architecture](./docs/Arch.png)
```

### Network & Security Group Blueprint

| Tier | Subnets & CIDR | Route Table | Security Group | Inbound Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Public (ALB)** | `freshroute-pub-1a` (`10.0.1.0/24`)<br/>`freshroute-pub-1b` (`10.0.2.0/24`) | `freshroute-public-rt`<br/>(`0.0.0.0/0 → IGW`) | `freshroute-alb-sg` | HTTP `80` from `0.0.0.0/0` |
| **Private App (EC2)** | `freshroute-app-1a` (`10.0.11.0/24`)<br/>`freshroute-app-1b` (`10.0.12.0/24`) | `freshroute-app-rt`<br/>(`local` only; temp NAT deleted) | `freshroute-ec2-sg` | TCP `3000` from `freshroute-alb-sg`<br/>SSH `22` from `freshroute-ec2-sg` |
| **Private DB (RDS)** | `freshroute-db-1a` (`10.0.21.0/24`)<br/>`freshroute-db-1b` (`10.0.22.0/24`) | `freshroute-db-rt`<br/>(`local` only — air-gapped) | `freshroute-rds-sg` | MySQL `3306` from `freshroute-ec2-sg` |


---

## 🔄 End-to-End Application Flow

![FreshRoute flow](./docs/flow.png)

---

## 🧩 Core Modules

| Module | Responsibilities & Key Implementation Details |
| :--- | :--- |
| **Auth & RBAC** | Registration & login with `bcryptjs` password hashing, JWT issuance (`Authorization: Bearer`), `/api/auth/me` session hydration, role guards (`DONOR`, `NGO`, `VOLUNTEER`), and NGO verification enforcement (`is_verified`). |
| **Donor Management** | Publish surplus food with UTC deadline validation, inspect incoming NGO pickup requests, and approve/reject claims. |
| **NGO Discovery (`/listings`)** | Card-grid discovery feed with live countdown badges, filters by location, food category, and deadline, plus inline quantity requests. |
| **Pickup & Completion** | NGOs assign their own volunteers to `APPROVED` requests (`/ngo`), volunteers confirm physical pickup (`COLLECTED` on `/volunteer`), and NGOs log `final_qty` upon receipt (`COMPLETED`). |
| **In-App Notifications** | Transactional database notifications triggered on every state transition, with unread counters and mark-as-read support (`/notifications`). |
| **Database & Seeding** | 4-table relational schema (`users`, `donations`, `donation_requests`, `notifications`) plus an idempotent `src/seed.js` script with test Donors, verified/unverified NGOs, Volunteers, and active donations. |

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React, Vite, React Router, Fetch API |
| **Backend** | Node.js (LTS), Express.js, `mysql2`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv` |
| **Process Manager** | PM2 (`pm2 startup` + `systemd` auto-recovery) |
| **Database** | Amazon RDS for MySQL 8 (InnoDB, TLS/SSL enabled) |
| **Cloud Infrastructure** | AWS VPC, ALB, EC2 (Amazon Linux 2023), S3 Static Website Hosting, EC2 Instance Connect Endpoint |

---

## 🚧 Real-World Challenges & Solutions

During the migration from local development to a private 3-tier AWS VPC, we encountered and resolved the following engineering issues:

| \# | Challenge / Error Encountered | Root Cause | Resolution |
| :--- | :--- | :--- | :--- |
| **1** | `caching_sha2_password` / RSA public key retrieval blocked | MySQL 8 requires encrypted transport or RSA key retrieval for `caching_sha2_password`; `mysql2` blocks unencrypted key retrieval by default. | Enabled encrypted connections in `src/config/db.js` using `ssl: 'Amazon RDS'`. |
| **2** | `s3:PutBucketPolicy` denied (`BlockPublicPolicy`) | S3 Block Public Access was still enabled at the bucket/account level, blocking `"Principal": "*"`. | Disabled S3 Block Public Access for the static hosting bucket and attached a read-only `s3:GetObject` policy. |
| **3** | `405 Method Not Allowed` on S3 login `POST` | `VITE_API_URL` was missing the `http://` protocol, causing the browser to append the ALB DNS as a relative path to the S3 URL. | Prefixed `VITE_API_URL` with `http://`, rebuilt `dist/`, and re-uploaded to S3. |
| **4** | `504 Gateway Time-out` masquerading as a CORS error | ALB-to-EC2 Security Group mismatch silently dropped port `5000` traffic; the ALB's `504` page lacked CORS headers, triggering a browser CORS block. | Fixed `freshroute-ec2-sg` inbound port `5000` from `freshroute-alb-sg`, cleaned up `cors()` middleware in `src/app.js`, and verified with `curl -i -X OPTIONS`. |

---

## 🚀 Quick Deployment Checklist

1. **VPC & Security:** Provision `freshroute-vpc` (`10.0.0.0/16`), 6 subnets across 2 AZs, IGW, 3 route tables, 3 chained Security Groups, and `freshroute-eice`.
2. **Database:** Launch `freshroute-prod-db` (MySQL 8, `Public access: No`) inside `freshroute-db-subnet-group`.
3. **Backend:** Launch `freshroute-api-1a` in `freshroute-app-1a`, install Node.js + `libatomic` + PM2 (via a temporary NAT Gateway), configure `.env`, run `schema.sql` & `src/seed.js`, and start with `pm2`.
4. **Load Balancer:** Create `freshroute-tg` (HTTP `5000`, health check `/health`) and internet-facing `freshroute-alb` (HTTP `80`). Delete the temporary NAT Gateway & release its Elastic IP.
5. **Frontend:** Set `VITE_API_URL=http://<alb-dns>/api` in `.env.production`, run `npm run build`, upload `dist/` to S3 (Index & Error document = `index.html`), and lock `CORS_ORIGIN` on EC2 to the S3 website URL.

---

## 🔮 Future Enhancements

* **HTTPS Everywhere:** Front S3 (with Origin Access Control) and the ALB with **Amazon CloudFront** + ACM SSL certificates.
* **Media Uploads:** S3 pre-signed URLs for donor food quality photos.
* **Real-Time Alerts:** Amazon SNS / SES integration for SMS and email pickup notifications.
* **Auto Scaling:** Launch Template + Auto Scaling Group across `freshroute-app-1a` and `freshroute-app-1b`.
