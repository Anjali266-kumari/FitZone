# Product Requirements Document (PRD): FitZone

**Project Name:** FitZone  
**Tagline:** *Your Fitness. Your Journey. Your Zone.*  
**Project Type:** Gym Website & Membership Management System  
**Document Version:** 1.0  
**Status:** Approved for Development  

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack & Recommended Repository Structure](#2-technology-stack--recommended-repository-structure)
3. [User Roles & Permissions](#3-user-roles--permissions)
4. [Website Pages & Functional Requirements](#4-website-pages--functional-requirements)
5. [Membership Plans & Payment System (Razorpay)](#5-membership-plans--payment-system-razorpay)
6. [Backend REST API Specification](#6-backend-rest-api-specification)
7. [MongoDB Database Design](#7-mongodb-database-design)
8. [Authentication & Security Requirements](#8-authentication--security-requirements)
9. [Membership Business Logic](#9-membership-business-logic)
10. [UI/UX Requirements](#10-uiux-requirements)
11. [Non-Functional Requirements](#11-non-functional-requirements)
12. [Testing Requirements](#12-testing-requirements)
13. [Deployment Requirements](#13-deployment-requirements)
14. [Project Development Phases](#14-project-development-phases)

---

## 1. Project Overview

### 1.1 Purpose
**FitZone** is a modern full-stack gym website and membership management web application. It provides prospective members with an engaging public showcase of FitZone's facilities, services, and membership plans, while giving registered users a self-service dashboard to purchase memberships via Razorpay, track remaining days, and review payment and membership history. Administrators receive a dedicated dashboard to monitor revenue and membership metrics, manage users, configure membership plans, and audit payments.

### 1.2 Goals & Objectives
- Deliver a high-contrast, modern fitness brand experience aligned with the tagline **"Your Fitness. Your Journey. Your Zone."**
- Automate end-to-end membership sales, online payment capture, verification, and activation without manual admin intervention.
- Guarantee payment integrity and prevent duplicate activations, client-side price tampering, and unauthorized privilege escalation.
- Provide clear operational visibility for gym administrators over users, active/expired memberships, plans, and revenue.

### 1.3 Scope
- **In Scope:** Public marketing pages, user registration/authentication, user self-service dashboard, configurable membership plans, Razorpay payment checkout & server-side verification, admin dashboard & CRUD controls, automated membership date stacking and expiry handling.
- **Out of Scope (v1.0):** Biometric/QR gym turnstile hardware integration, class booking calendars, trainer scheduling, recurring auto-debit subscriptions (Razorpay Subscriptions API), and native mobile apps.

---

## 2. Technology Stack & Recommended Repository Structure

### 2.1 Technology Stack

| Layer | Technology / Tool | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React.js (Vite), Tailwind CSS | Single-page application, responsive UI, state & routing |
| **Backend** | Node.js, Express.js | RESTful API, business logic, authentication, Razorpay integration |
| **Database** | MongoDB with Mongoose | Document persistence, schema validation, indexing |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` | Password hashing, stateless auth stored in HTTP-only cookies |
| **Payment Gateway** | Razorpay (`razorpay` Node SDK & Checkout.js) | Order creation, checkout UI, HMAC-SHA256 signature & capture verification |
| **UI Design** | Google Stitch | UI/UX wireframing, visual design system, component layouts |
| **Development Agent** | Google Antigravity | AI-assisted planning, implementation, testing, and verification |

### 2.2 Recommended Repository Structure
The current `FitZone` root directory is empty and should be structured into a clean monorepo layout during **Phase 2 (Project Setup)**:

```text
FitZone/
├── client/                     # React (Vite) + Tailwind CSS frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/             # Gym photography, logos, icons
│   │   ├── components/         # Reusable UI, layout, guards, modals
│   │   ├── context/            # AuthContext / global state
│   │   ├── pages/              # Public, User Dashboard, Admin Dashboard pages
│   │   ├── services/           # Axios/fetch API clients
│   │   ├── utils/              # Formatters (currency, dates, days left)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/                     # Node.js + Express.js backend
│   ├── src/
│   │   ├── config/             # DB connection, Razorpay client, CORS, env validation
│   │   ├── controllers/        # Request handlers
│   │   ├── middleware/         # Auth, role guard, validation, error handler, rate limit
│   │   ├── models/             # Mongoose schemas (User, MembershipPlan, Membership, Payment)
│   │   ├── routes/             # Express routers
│   │   ├── seed/               # Initial plans & admin seed script
│   │   ├── utils/              # JWT helpers, date calculations, crypto verification
│   │   └── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── PRD.md                      # This Product Requirements Document
```

---

## 3. User Roles & Permissions

FitZone defines two authenticated system roles (`user` and `admin`), alongside unauthenticated public visitors.

| Capability | Visitor (Unauthenticated) | User (`role: "user"`) | Admin (`role: "admin"`) |
| :--- | :---: | :---: | :---: |
| View Home, About Us, Services, Contact Us | Yes | Yes | Yes |
| View active Membership Plans | Yes | Yes | Yes |
| Register account (assigned `user` role only) | Yes | N/A | N/A |
| Log in / Log out | Yes (Log in) | Yes | Yes |
| View & update own profile | No | Yes | Yes |
| Purchase membership via Razorpay | No (prompted to log in) | Yes | Optional / Not primary |
| View own active/queued/expired memberships | No | Yes | Yes (own) |
| View own payment history | No | Yes | Yes (own) |
| Access Admin Dashboard & KPI metrics | No | No | Yes |
| View & manage registered users | No | No | Yes |
| Create, edit, and deactivate Membership Plans | No | No | Yes |
| View all users' memberships & payment history | No | No | Yes |

### Role Constraints
- All accounts created through the public `/register` flow **must** be assigned `role: "user"` server-side regardless of any `role` property sent in the request payload.
- Admin accounts are provisioned strictly via a secure server-side seed script or direct database administration.

---

## 4. Website Pages & Functional Requirements

### 4.1 Public Website

| Page | Route | Key Sections & Features | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **Home** | `/` | Hero banner with FitZone tagline, CTA buttons (*Join Now*, *Explore Plans*), highlight stats, featured services preview, membership plans preview, facility gallery/highlights, footer. | Renders responsively across desktop, tablet, and mobile; CTAs navigate cleanly to `/plans` or `/register`. |
| **About Us** | `/about` | Brand story, fitness philosophy, facility zones (strength, cardio, functional training), certified trainer profiles, operating hours. | Displays structured brand information and high-contrast gym visuals without layout overflow. |
| **Services** | `/services` | Detailed cards/sections for core gym offerings: Strength & Conditioning, Cardio Zone, Personal Training, Group HIIT/Fitness Classes, Nutrition Guidance, Locker & Shower Amenities. | Each service displays title, description, icon/image, and benefit highlights. |
| **Membership Plans** | `/plans` | Dynamic pricing cards loaded from `GET /api/plans` (only `isActive: true` plans). Highlights best-value plan. *Choose Plan* CTA triggers Razorpay checkout for logged-in users or redirects guests to `/login` with return intent. | Dynamically reflects any plan price, duration, or active status changes saved by the Admin. |
| **Contact Us** | `/contact` | Gym address, map/location details, phone number, support email, opening hours, and an inquiry form (Name, Email, Subject, Message) with client & server validation. | Form validates required fields and email format and gives clear submission feedback. |
| **Register** | `/register` | Fields: Full Name, Email, Phone Number, Password, Confirm Password. Client-side & server-side validation, inline error feedback, link to `/login`. | Creates a `user` account, sets HTTP-only JWT cookie, and redirects to `/dashboard`. Rejects duplicate emails (`409`). |
| **Login** | `/login` | Fields: Email, Password, show/hide password toggle, link to `/register`. | Authenticates credentials, sets HTTP-only JWT cookie, and redirects `user` to `/dashboard` or `admin` to `/admin`. |

### 4.2 User Dashboard (`/dashboard`)
Accessible only to authenticated users. Unauthenticated visitors are redirected to `/login`.

- **Welcome Section:** Personalized greeting (`Welcome back, <Name>`), quick membership status badge (`Active`, `Queued`, `Expired`, or `No Active Plan`), and primary action button (*Renew / Extend Plan* or *Buy Membership*).
- **User Profile Information:** Displays Name, Email, Phone Number, Account Created Date, and an edit form allowing updates to permitted fields (`name`, `phone`) plus an optional password change section. Email uniqueness and role immutability are enforced server-side.
- **Current Membership Status:** Clearly displays current plan name, status badge (`Active` / `Expired` / `None`), and whether an upcoming queued renewal is scheduled.
- **Membership Start & Expiry Dates:** Formatted start date and expiry date in human-readable format (e.g., `06 Dec 2026`).
- **Remaining Membership Days:** Real-time countdown displaying exact days remaining on the active membership (and total upcoming queued days if applicable), showing `0 Days` when expired.
- **Membership Purchase Options:** Lists all active plans from MongoDB so the user can purchase a new plan or extend an active membership directly from the dashboard.
- **Payment History:** Paginated/sortable table displaying Date, Plan Name, Amount (`₹`), Razorpay Order ID, Razorpay Payment ID, and Payment Status (`Captured`, `Pending`, `Failed`).
- **Membership History:** Chronological list/table showing all past, active, and upcoming memberships with Plan Name, Duration, Start Date, Expiry Date, and Status.
- **Logout:** Calls `POST /api/auth/logout` to clear the authentication cookie, clears client auth state, and redirects to `/login` or `/`.

### 4.3 Admin Dashboard (`/admin`)
Accessible strictly to users with `role === "admin"`. Non-admin authenticated users receive `403 Forbidden` on API calls and are redirected to `/dashboard` on the frontend.

- **KPI Summary Cards:**
  - **Total Registered Users:** Count of users with `role: "user"` (with optional active/inactive breakdown).
  - **Total Revenue:** Sum of `amount` (converted from paise to `₹` or stored consistently) across all payments with `status === "captured"`.
  - **Active Memberships:** Count of memberships currently active (`status === "active"` and `endDate > now`).
  - **Expired Memberships:** Count of expired memberships (`status === "expired"` or `endDate <= now`).
- **Manage Users:** Searchable, paginated table of registered users showing Name, Email, Phone, Join Date, Account Status (`active`/`blocked`), and current membership status. Admins can view user details and toggle user account active status (cannot deactivate/demote themselves).
- **Manage Membership Plans:** View all plans (active and inactive), create a new plan, edit plan title, description, price (`₹`), duration (days), features, and display order, or deactivate/reactivate a plan.
- **View All Memberships:** Filterable table (by status: `active`, `upcoming`, `expired`, or user search) showing Member Name, Email, Plan, Start Date, Expiry Date, Remaining Days, and Status.
- **View Payment History:** Audit table of all payment transactions across the platform with filters by status (`created`, `captured`, `failed`), date range, and search by Razorpay Order/Payment ID or user email.

---

## 5. Membership Plans & Payment System (Razorpay)

### 5.1 Default Configurable Membership Plans
Upon initial database seeding, FitZone provides three default plans. All attributes (name, price, durationDays, description, features, active flag) must be stored in MongoDB and configurable via the Admin Dashboard.

| Plan Name | Display Price (INR) | Amount in Paise | Duration (Days) | Initial Status |
| :--- | :---: | :---: | :---: | :---: |
| **1 Month** | ₹999 | `99900` | `30` | Active |
| **6 Months** | ₹4,999 | `499900` | `180` | Active (Recommended / Popular) |
| **1 Year** | ₹8,999 | `899900` | `365` | Active |

### 5.2 Razorpay Payment Flow
1. **Plan Selection & Order Creation:**
   - User clicks *Buy / Extend* on an active plan.
   - Frontend calls `POST /api/payments/create-order` with `{ planId }`.
   - Backend validates `planId`, confirms `plan.isActive === true`, reads the authoritative `price` from MongoDB (never from the client), and creates a Razorpay order via the Razorpay Node SDK (`amount: plan.price * 100` paise, `currency: "INR"`, unique `receipt`).
   - Backend saves a `Payment` document with `status: "created"` (pending), `razorpayOrderId`, `userId`, `planId`, and `amount`, then returns `{ orderId, amount, currency, keyId, plan, userPrefill }` to the frontend.
2. **Razorpay Checkout Execution:**
   - Frontend opens the Razorpay Checkout modal using `VITE_RAZORPAY_KEY_ID` (public Key ID only) and `orderId`.
   - On modal dismissal or payment failure (`payment.failed` event), frontend notifies the user and optionally calls a failure-logging endpoint (`POST /api/payments/mark-failed`) or displays retry options.
3. **Server-Side Signature & Capture Verification:**
   - On Razorpay Checkout success handler, frontend receives `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` and sends them to `POST /api/payments/verify`.
   - Backend computes expected HMAC-SHA256 signature using `RAZORPAY_KEY_SECRET`:
     ```text
     expectedSignature = HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)
     ```
   - Backend compares signatures using constant-time comparison (`crypto.timingSafeEqual`).
   - Backend fetches the payment from Razorpay API (`razorpay.payments.fetch(razorpay_payment_id)`) to confirm:
     - `payment.order_id === razorpay_order_id`
     - `payment.status === "captured"`
     - `payment.amount === dbPayment.amount`
     - `payment.currency === "INR"`
   - Only after **both** signature verification and capture confirmation succeed does the backend update `Payment.status = "captured"` and activate/queue the `Membership`.
4. **Webhook Reconciliation (Authoritative Fallback):**
   - `POST /api/payments/webhook` receives asynchronous Razorpay events (`payment.captured`, `payment.failed`).
   - Backend verifies `X-Razorpay-Signature` against raw request body using `RAZORPAY_WEBHOOK_SECRET`.
   - Ensures payments captured asynchronously (e.g., user closed browser right after paying) still activate the membership safely without creating duplicates.
5. **Security & Idempotency Rules:**
   - **Never** expose `RAZORPAY_KEY_SECRET` or `RAZORPAY_WEBHOOK_SECRET` in frontend code, bundles, or API responses.
   - **Duplicate Prevention:** `Payment` enforces unique `razorpayOrderId` and unique sparse `razorpayPaymentId`. Verification uses an atomic conditional update (e.g., transitioning `status` from `"created"`/`"failed"` to `"captured"` only once) and `Membership.paymentId` has a unique index so a single payment can never activate more than one membership.

---

## 6. Backend REST API Specification

### 6.1 API Conventions
- **Base Prefix:** `/api`
- **Content-Type:** `application/json` (except webhook route if raw body buffer is required for signature check)
- **Standard Response Envelope:**
  ```json
  {
    "success": true,
    "message": "Descriptive status message",
    "data": {}
  }
  ```
- **Error Response Envelope:**
  ```json
  {
    "success": false,
    "message": "Human-readable error message",
    "errors": [{ "field": "email", "message": "Valid email is required" }]
  }
  ```

### 6.2 Endpoints Summary

#### A. System Health
| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check for Render monitoring & DB connectivity status. |

#### B. Authentication (`/api/auth`)
| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new account with forced `role: "user"`, hash password via `bcryptjs`, set HTTP-only JWT cookie, return sanitized user object (`201`). |
| `POST` | `/api/auth/login` | Public | Validate email & password, verify account is active, issue JWT in HTTP-only cookie, return sanitized user object (`200`). |
| `POST` | `/api/auth/logout` | Public / Auth | Clear the HTTP-only JWT cookie (`200`). |
| `GET` | `/api/auth/me` | Authenticated | Return current authenticated user's profile based on verified JWT cookie (`200`). |

#### C. User Profile (`/api/users`)
| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/profile` | Authenticated | Fetch logged-in user's profile details (`200`). |
| `PUT` | `/api/users/profile` | Authenticated | Update allowed profile fields (`name`, `phone`) with validation; ignores `role`, `isActive`, or `password` (`200`). |
| `PUT` | `/api/users/change-password` | Authenticated | Verify `currentPassword`, validate & hash `newPassword`, update password (`200`). |

#### D. Membership Plans (`/api/plans`)
| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/plans` | Public | Retrieve all active membership plans (`isActive: true`) sorted by `displayOrder` or `durationDays` (`200`). |
| `GET` | `/api/plans/:id` | Public | Retrieve details of a single active membership plan (`200` / `404`). |

#### E. User Memberships (`/api/memberships`)
| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/memberships/current` | Authenticated | Synchronize expired/upcoming statuses for the user, return current active membership, upcoming queued memberships, and calculated `remainingDays` (`200`). |
| `GET` | `/api/memberships/my` | Authenticated | Retrieve full membership history (`active`, `upcoming`, `expired`) for the authenticated user sorted newest first (`200`). |

#### F. Payment Processing (`/api/payments`)
| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/payments/create-order` | Authenticated | Validate active `planId`, create Razorpay order using server-side plan price, store pending `Payment` record, return order payload (`201`). |
| `POST` | `/api/payments/verify` | Authenticated | Verify HMAC-SHA256 signature, fetch payment from Razorpay to verify `captured` status & amount, idempotently mark payment `captured`, and create/activate or queue `Membership` (`200`). |
| `POST` | `/api/payments/failure` | Authenticated | Record client-reported failed payment attempt (`razorpayOrderId`, error metadata) without modifying captured records (`200`). |
| `POST` | `/api/payments/webhook` | Public (Razorpay Signature) | Verify `X-Razorpay-Signature` header against raw payload; idempotently process `payment.captured` or `payment.failed` events (`200`). |
| `GET` | `/api/payments/my` | Authenticated | Retrieve authenticated user's payment history sorted by date descending (`200`). |

#### G. Public Contact (`/api/contact`)
| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/contact` | Public | Validate and accept Contact Us form submissions with rate limiting (`200` / `201`). |

#### H. Admin Dashboard & Management (`/api/admin`)
All `/api/admin/*` endpoints require both authentication (`protect`) and admin role authorization (`authorize('admin')`).

| Method | Endpoint | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin | Return dashboard KPIs: `totalUsers`, `totalRevenue`, `activeMemberships`, `expiredMemberships`, plus recent transactions/signups (`200`). |
| `GET` | `/api/admin/users` | Admin | List all users with search (`name`/`email`/`phone`) and pagination (`200`). |
| `PATCH` | `/api/admin/users/:id/status` | Admin | Activate or deactivate (`isActive`) a user account; prevents admin from deactivating themselves (`200`). |
| `GET` | `/api/admin/plans` | Admin | List all membership plans including inactive/archived plans (`200`). |
| `POST` | `/api/admin/plans` | Admin | Create a new membership plan with validated name, price, durationDays, features (`201`). |
| `PUT` | `/api/admin/plans/:id` | Admin | Edit an existing membership plan's details, price, duration, or features (`200`). |
| `PATCH` | `/api/admin/plans/:id/toggle` | Admin | Activate or deactivate (`isActive`) a membership plan without breaking historical references (`200`). |
| `GET` | `/api/admin/memberships` | Admin | View all memberships across users with status filtering (`active`, `upcoming`, `expired`) and pagination (`200`). |
| `GET` | `/api/admin/payments` | Admin | View all payment records across users with status/date filtering and pagination (`200`). |

---

## 7. MongoDB Database Design

### 7.1 Entity Relationships

```mermaid
erDiagram
    USER ||--o{ MEMBERSHIP : "holds"
    USER ||--o{ PAYMENT : "initiates"
    MEMBERSHIP_PLAN ||--o{ MEMBERSHIP : "defines"
    MEMBERSHIP_PLAN ||--o{ PAYMENT : "billed_for"
    PAYMENT ||--o| MEMBERSHIP : "activates"
```

- One `User` can have many `Payment` records and many `Membership` records over time.
- One `MembershipPlan` can be referenced by many `Membership` and `Payment` records.
- One captured `Payment` activates at most one `Membership` (`1:0..1` via unique `paymentId` foreign key).

### 7.2 Schemas & Indexes

#### 1. `User` Collection
| Field | Type | Validation / Constraints | Default |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary key | Auto |
| `name` | `String` | Required, trimmed, min 2, max 80 chars | — |
| `email` | `String` | Required, lowercase, trimmed, valid email format, **unique** | — |
| `phone` | `String` | Required, trimmed, valid 10–15 digit phone format | — |
| `password` | `String` | Required, min 8 chars (pre-hashed with `bcryptjs`), `select: false` | — |
| `role` | `String` | Enum: `["user", "admin"]`, immutable via public registration | `"user"` |
| `isActive` | `Boolean` | Account active flag | `true` |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` | Auto |

- **Indexes:**
  - `{ email: 1 }` (`unique: true`)
  - `{ role: 1, createdAt: -1 }`

#### 2. `MembershipPlan` Collection
| Field | Type | Validation / Constraints | Default |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary key | Auto |
| `name` | `String` | Required, trimmed, **unique**, min 2, max 60 chars (e.g., `"1 Month"`) | — |
| `slug` | `String` | Required, lowercase, trimmed, **unique** (e.g., `"1-month"`) | — |
| `description` | `String` | Required, trimmed, max 500 chars | — |
| `price` | `Number` | Required, integer/number in INR (`>= 1`) | — |
| `durationDays` | `Number` | Required, integer (`>= 1`, e.g., `30`, `180`, `365`) | — |
| `features` | `[String]` | Array of plan benefits/perks | `[]` |
| `isPopular` | `Boolean` | UI highlight badge flag | `false` |
| `isActive` | `Boolean` | Controls availability for new purchases | `true` |
| `displayOrder` | `Number` | Controls sorting in UI | `0` |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` | Auto |

- **Indexes:**
  - `{ name: 1 }` (`unique: true`)
  - `{ slug: 1 }` (`unique: true`)
  - `{ isActive: 1, displayOrder: 1 }`

#### 3. `Membership` Collection
| Field | Type | Validation / Constraints | Default |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary key | Auto |
| `userId` | `ObjectId` | Ref: `"User"`, required | — |
| `planId` | `ObjectId` | Ref: `"MembershipPlan"`, required | — |
| `paymentId` | `ObjectId` | Ref: `"Payment"`, required, **unique** (prevents duplicate activation) | — |
| `planSnapshot` | `Object` | Snapshot at purchase (`name`, `price`, `durationDays`) to preserve historical accuracy if admin edits plan later | — |
| `startDate` | `Date` | Required | — |
| `endDate` | `Date` | Required (must be `> startDate`) | — |
| `status` | `String` | Enum: `["active", "upcoming", "expired"]` | `"active"` |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` | Auto |

- **Indexes:**
  - `{ paymentId: 1 }` (`unique: true`)
  - `{ userId: 1, status: 1, endDate: -1 }`
  - `{ status: 1, endDate: 1 }`

#### 4. `Payment` Collection
| Field | Type | Validation / Constraints | Default |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary key | Auto |
| `userId` | `ObjectId` | Ref: `"User"`, required | — |
| `planId` | `ObjectId` | Ref: `"MembershipPlan"`, required | — |
| `razorpayOrderId` | `String` | Required, **unique** | — |
| `razorpayPaymentId` | `String` | Optional until paid, **unique** with `sparse: true` | `undefined` |
| `razorpaySignature` | `String` | Stored on verification (`select: false` or admin-safe) | `undefined` |
| `amount` | `Number` | Required, amount in **INR** (or paise + `amountInPaise` explicitly stored; recommended: store `amount` in INR and `amountInPaise` integer) | — |
| `amountInPaise` | `Number` | Required, integer `>= 100` | — |
| `currency` | `String` | Enum/Default `"INR"` | `"INR"` |
| `status` | `String` | Enum: `["created", "captured", "failed"]` | `"created"` |
| `paymentMethod` | `String` | Optional method returned by Razorpay (e.g., `upi`, `card`, `netbanking`) | `undefined` |
| `failureReason` | `String` | Optional error description on failed payment | `undefined` |
| `verifiedAt` | `Date` | Timestamp when signature + capture were verified | `undefined` |
| `createdAt` / `updatedAt` | `Date` | Mongoose `timestamps: true` | Auto |

- **Indexes:**
  - `{ razorpayOrderId: 1 }` (`unique: true`)
  - `{ razorpayPaymentId: 1 }` (`unique: true, sparse: true`)
  - `{ userId: 1, createdAt: -1 }`
  - `{ status: 1, createdAt: -1 }`

---

## 8. Authentication & Security Requirements

| Security Control | Implementation Requirement |
| :--- | :--- |
| **Password Hashing** | Hash all passwords with `bcryptjs` using a salt factor of `12` (`bcrypt.genSalt(12)`). Never return `password` in API responses. |
| **JWT in HTTP-Only Cookies** | Sign JWT with `JWT_SECRET` (expiry e.g. `7d`) containing `{ userId, role }`. Store token in an HTTP-only cookie (`httpOnly: true`, `secure: NODE_ENV === "production"`, `sameSite: "none"` in cross-origin prod or `"lax"` in local dev). Never store JWTs in `localStorage`. |
| **Role Enforcement** | Registration hardcodes `role = "user"`. Private endpoints require `protect` middleware verifying the JWT and confirming `user.isActive === true`. Admin endpoints additionally require `authorize("admin")`. |
| **Input Validation & Sanitization** | Validate all request bodies/params using `zod` or `express-validator`. Reject unknown/disallowed fields, sanitize NoSQL injection operators (`$gt`, `$ne`, etc.), and escape/sanitize strings. |
| **HTTP Security Headers** | Use `helmet` on Express to enforce secure HTTP headers (`X-Content-Type-Options`, `X-Frame-Options`, HSTS in production, etc.). |
| **CORS Policy** | Configure `cors` with explicit origin allowlist (`CLIENT_URL`) and `credentials: true`. Never use wildcard `*` with `credentials: true`. |
| **Rate Limiting** | Apply `express-rate-limit`: strict limits on `/api/auth/login` & `/api/auth/register` (e.g., 10–20 requests / 15 min per IP), `/api/payments/*` (e.g., 30 requests / 15 min), and `/api/contact` (e.g., 5 requests / 15 min). |
| **Secrets Management** | Load `MONGO_URI`, `JWT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` strictly from environment variables. Fail fast on server startup if required variables are missing. |

---

## 9. Membership Business Logic

### 9.1 Activation Preconditions
A membership record may **only** be created when:
1. A matching `Payment` document exists in MongoDB for `razorpayOrderId`.
2. The Razorpay signature matches the HMAC-SHA256 digest generated with `RAZORPAY_KEY_SECRET` (or webhook signature matches `RAZORPAY_WEBHOOK_SECRET`).
3. Razorpay's API confirms the payment's status is `"captured"` and the captured amount matches `Payment.amountInPaise`.
4. No `Membership` already exists for `Payment._id`.

### 9.2 Start Date, Stacking & Expiry Calculation
When activating a verified payment for `userId` and `plan`:
1. Synchronize any existing memberships for `userId` whose `endDate <= now` to `status = "expired"`, and promote any `upcoming` membership whose `startDate <= now && endDate > now` to `status = "active"`.
2. Query the user's latest non-expired membership (`status` in `["active", "upcoming"]` and `endDate > now`), sorted by `endDate` descending.
3. Determine `startDate`, `endDate`, and initial `status`:
   - **No existing active/upcoming membership:**
     - `startDate = now`
     - `endDate = startDate + plan.durationDays (days)`
     - `status = "active"`
   - **Existing active or queued membership (`latestMembership.endDate > now`):**
     - `startDate = latestMembership.endDate`
     - `endDate = startDate + plan.durationDays (days)`
     - `status = "upcoming"` (activates automatically once `startDate` is reached)
4. Store `planSnapshot: { name: plan.name, price: plan.price, durationDays: plan.durationDays }` on the `Membership` document so historical records stay accurate even if the admin later edits or deactivates the plan.

### 9.3 Remaining Days & Expiry Handling
- **Remaining Days Calculation:**
  - For an active membership (`startDate <= now < endDate`):  
    `remainingDays = Math.max(0, Math.ceil((endDate - now) / (1000 * 60 * 60 * 24)))`
  - If the user also has queued `upcoming` memberships chained immediately after the active one, the dashboard displays the current plan's remaining days alongside a clear indicator of queued renewal days/dates.
- **Expiry Synchronization:**
  - Before serving `/api/memberships/*`, `/api/admin/stats`, or `/api/admin/memberships`, run a lightweight status synchronization query (update `active` -> `expired` where `endDate <= now`, and `upcoming` -> `active` where `startDate <= now && endDate > now`) so membership states and KPI counts are always accurate without relying solely on external cron jobs.

### 9.4 Duplicate Payment & Activation Prevention
- `Payment.status` transitions atomically (`findOneAndUpdate({ _id, status: { $ne: "captured" } }, ...)`).
- If a duplicate `/api/payments/verify` call or simultaneous webhook arrives after the payment is already `captured`, the handler detects the existing `Membership` via `paymentId` and returns `200 OK` idempotently with the existing membership without creating a second record or extending dates twice.
- Use MongoDB transactions (`mongoose.startSession()` on MongoDB Atlas replica set) where available to wrap the `Payment` update and `Membership` creation atomically.

---

## 10. UI/UX Requirements

### 10.1 Visual Design System & Color Palette
Designed first in **Google Stitch** and implemented in **React + Tailwind CSS**:

| Token | Hex Code | Usage |
| :--- | :---: | :--- |
| **Background** | `#101010` | Primary page canvas, hero backgrounds, dark surfaces |
| **Secondary Background** | `#1C1C1C` | Cards, navigation drawers, dashboard panels, modals, table surfaces |
| **Primary Accent** | `#B7F34A` | Primary CTAs, active nav states, pricing highlight borders, badges, focus rings |
| **Main Text** | `#FFFFFF` | Headings, primary copy, KPI values, high-emphasis labels |
| **Secondary Text** | `#A3A3A3` | Subheadings, metadata, table captions, helper text, muted icons |

Additional UI semantic colors (for status badges and alerts while keeping high contrast on `#1C1C1C`):
- Success (`Active` / `Captured`): Emerald `#22C55E` (or `#B7F34A` accent badge)
- Warning (`Upcoming` / `Pending`): Amber `#F59E0B`
- Danger (`Expired` / `Failed`): Red `#EF4444`

### 10.2 Layout, Typography & Components
- **Typography:** Modern geometric sans-serif headings (e.g., *Outfit* or *Plus Jakarta Sans*) paired with clean body typography (*Inter*), strong hierarchy, and `tabular-nums` for prices, dates, and remaining-day counters.
- **Responsiveness:** Mobile-first breakpoints covering Mobile (`360px–639px`), Tablet (`640px–1023px`), and Desktop (`1024px+`) with zero horizontal scrolling.
- **Navigation:** Sticky dark header with translucent backdrop blur (`#101010/90`), FitZone logo, navigation links, and dynamic auth action (*Login / Register* vs *Dashboard / Logout*); collapsible mobile drawer menu.
- **Photography:** High-resolution, dark-toned professional gym photography (weights, athletes, modern studio lighting) with dark gradient overlays ensuring `#FFFFFF` text meets WCAG AA contrast.
- **Pricing Cards:** 3-column grid on desktop, stacked on mobile; `#1C1C1C` card background, `#B7F34A` highlight border/badge on the *6 Months* plan, feature checklist, clear `₹` pricing, and duration label.
- **Dashboard Components:** Clean sidebar/tab navigation, 4-column KPI stat cards on Admin Dashboard, responsive data tables (horizontal scroll wrapper or stacked cards on mobile), consistent form inputs, loading skeletons, empty states, and toast notifications.
- **Animations:** Subtle hover scale/border glow transitions (`150ms–250ms ease-out`), smooth section reveals, and full respect for `prefers-reduced-motion`.

---

## 11. Non-Functional Requirements

| Category | Requirement |
| :--- | :--- |
| **Performance** | Vite production build with code-splitting (`React.lazy` for Admin/Dashboard routes); public API responses `< 300ms` under normal load; optimized WebP/compressed images; MongoDB compound indexes on all frequent queries. |
| **Scalability** | Stateless JWT authentication enabling horizontal scaling of the Express server; paginated admin tables (`page`, `limit`) to support thousands of users, memberships, and payments cleanly. |
| **Reliability** | Graceful startup validation, MongoDB connection retry handling, centralized Express error middleware, and Razorpay webhook fallback ensuring no paid membership is lost if a user disconnects mid-redirect. |
| **Security** | OWASP baseline protections: `bcryptjs` password hashing, HTTP-only cookies, strict CORS, rate limiting, Helmet headers, server-side price/role enforcement, and HMAC-SHA256 payment verification. |
| **Maintainability** | Modular separation of routes, controllers, services/utilities, and models; clear `.env.example` templates; consistent ESLint/Prettier formatting and clean JSDoc comments on complex business logic. |
| **Responsive Design** | Tested across mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) viewports with accessible touch targets (`>= 44x44px`) and keyboard navigation support. |
| **Error Handling** | Consistent JSON error responses from backend (never leaking stack traces in production) and user-friendly inline validation messages, toast alerts, and fallback UI boundaries on frontend. |
| **Data Consistency** | Atomic status transitions, unique database constraints (`email`, `paymentId`, `razorpayOrderId`, `razorpayPaymentId`), and `planSnapshot` immutability on purchased memberships. |

---

## 12. Testing Requirements

Testing should cover unit, integration, API, and UI verification using **Jest / Vitest + Supertest + MongoDB Memory Server** (backend), **Vitest + React Testing Library** (frontend), and **Razorpay Test Mode** cards/UPI.

| Test Area | Required Test Scenarios & Expected Outcomes |
| :--- | :--- |
| **1. Registration & Login** | Valid registration creates `user` and sets HTTP-only cookie; duplicate email returns `409`; weak password/invalid phone returns `400`; login succeeds with valid credentials and rejects invalid password (`401`) or deactivated user (`403`); attempting to send `role: "admin"` during registration still assigns `user`. |
| **2. Authentication & Authorization** | Accessing `/api/users/profile`, `/api/memberships/my`, or `/api/payments/my` without cookie returns `401`; expired/tampered JWT returns `401`; normal `user` calling `/api/admin/*` receives `403`; logout clears auth cookie. |
| **3. Membership Purchase** | `create-order` ignores any client-supplied price and computes amount from MongoDB `MembershipPlan`; rejects inactive or nonexistent `planId` (`400`/`404`). |
| **4. Razorpay Payment Verification** | Valid signature + Razorpay `captured` status marks payment `captured` and activates membership; tampered `razorpay_signature` returns `400` and does **not** activate membership; uncaptured/authorized-only payment does **not** activate membership; webhook with invalid `X-Razorpay-Signature` returns `400`. |
| **5. Duplicate Payment Prevention** | Calling `/api/payments/verify` twice with the same order/payment ID, or receiving webhook + client verify concurrently, produces only **one** `Membership` record and returns idempotent success without double-extending expiry. |
| **6. Membership Expiry & Stacking** | Buying a 30-day plan with no active plan sets `startDate = now`, `endDate = now + 30d`, `status = "active"`; buying a 180-day plan while active sets `startDate = existing.endDate`, `endDate = existing.endDate + 180d`, `status = "upcoming"`; past `endDate` transitions status to `"expired"` and reports `remainingDays = 0`. |
| **7. Admin Operations** | Admin can view accurate KPI totals (`totalUsers`, `totalRevenue` excluding `created`/`failed` payments, `activeMemberships`, `expiredMemberships`); create/edit/deactivate plans; view all memberships and payments; toggle user status (and is blocked from deactivating self). |
| **8. API Validation** | Malformed ObjectIds return `400`; missing required fields return structured `400` validation errors; negative prices/zero durations on plan creation are rejected; oversized payloads or rate-limit bursts trigger `429`. |
| **9. Responsive UI** | Verify Home, Plans, Login/Register, User Dashboard, and Admin Dashboard layouts at `375px`, `768px`, and `1280px`; verify mobile drawer navigation, pricing cards alignment, table scrollability, and Razorpay checkout modal launch. |

---

## 13. Deployment Requirements

### 13.1 Target Hosting Architecture
- **Frontend:** **Vercel** (connected to `client/` root directory, Vite build `npm run build` -> `dist/`, SPA rewrite rule to `index.html`).
- **Backend:** **Render** (Web Service connected to `server/` root directory, Node.js runtime, start command `npm start`, health check path `/api/health`).
- **Database:** **MongoDB Atlas** (managed cluster with TLS connection string, database user with least-privilege readWrite role, replica set enabled for transactions).
- **Payment Gateway:** **Razorpay** (Test Mode keys during staging/QA; Live Mode KYC-approved keys for production, with Webhook URL configured to `https://<render-backend-domain>/api/payments/webhook` subscribed to `payment.captured` and `payment.failed`).

### 13.2 Required Environment Variables (Placeholders Only)

#### Frontend (`client/.env`)
| Variable | Example Placeholder | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `https://api.fitzone.example.com/api` | Base URL of the deployed Render backend API |
| `VITE_RAZORPAY_KEY_ID` | `rzp_test_xxxxxxxxxxxxxx` | Razorpay **public** Key ID for Checkout.js |

#### Backend (`server/.env`)
| Variable | Example Placeholder | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Runtime environment (`development` \| `production`) |
| `PORT` | `5000` | Express server port (Render injects `PORT`) |
| `MONGO_URI` | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/fitzone` | MongoDB Atlas connection URI |
| `JWT_SECRET` | `<64-char-random-secret>` | Cryptographic secret for signing JWTs |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration |
| `CLIENT_URL` | `https://fitzone.vercel.app` | Allowed frontend origin for CORS |
| `RAZORPAY_KEY_ID` | `rzp_test_xxxxxxxxxxxxxx` | Razorpay Key ID |
| `RAZORPAY_KEY_SECRET` | `<razorpay-secret-key>` | Razorpay Secret Key (**backend only**) |
| `RAZORPAY_WEBHOOK_SECRET` | `<razorpay-webhook-secret>` | Razorpay Webhook signing secret (**backend only**) |
| `ADMIN_EMAIL` | `admin@fitzone.example.com` | Initial admin seed email (used only by seed script) |
| `ADMIN_PASSWORD` | `<strong-initial-password>` | Initial admin seed password (used only by seed script) |

### 13.3 Production Deployment Considerations
- **Cross-Origin Cookies:** Because Vercel (`*.vercel.app`) and Render (`*.onrender.com`) sit on separate domains, production cookies must set `httpOnly: true`, `secure: true`, and `sameSite: "none"`, and Express must configure `app.set("trust proxy", 1)` behind Render's reverse proxy.
- **SPA Routing on Vercel:** Add `vercel.json` rewrite (`/(.*) -> /index.html`) so direct visits or refreshes on `/plans`, `/dashboard`, or `/admin` do not return `404`.
- **Render Cold Starts:** Configure `/api/health` for Render health checks and handle initial loading states gracefully on the frontend.
- **Database Network Access:** Restrict MongoDB Atlas access appropriately for Render outbound IPs (or authenticated TLS with strong credentials if dynamic IPs are used on Render).

---

## 14. Project Development Phases

| Phase | Name | Key Deliverables & Exit Criteria |
| :---: | :--- | :--- |
| **1** | **UI/UX Design Using Google Stitch** | Design system tokens (`#101010`, `#1C1C1C`, `#B7F34A`, `#FFFFFF`, `#A3A3A3`), responsive wireframes/mockups for Public pages, User Dashboard, and Admin Dashboard. |
| **2** | **Project Setup** | Initialize `client/` (Vite + React + Tailwind CSS) and `server/` (Node + Express), ESLint/Prettier config, `.gitignore`, and `.env.example` files. |
| **3** | **Backend Setup & MongoDB Connection** | Configure Express app, `helmet`, `cors`, rate limiters, centralized error handler, `/api/health`, MongoDB Atlas Mongoose connection, and all 4 schemas (`User`, `MembershipPlan`, `Membership`, `Payment`). |
| **4** | **Authentication & Authorization** | Implement `bcryptjs` hashing, `register`, `login`, `logout`, `me`, HTTP-only JWT cookie handling, `protect` and `authorize("admin")` middleware, and admin seed script. |
| **5** | **Membership Plans & Business Logic** | Seed the 3 default plans (`1 Month ₹999`, `6 Months ₹4,999`, `1 Year ₹8,999`), build public/admin plan APIs, and implement membership date-stacking, expiry sync, and remaining-days logic. |
| **6** | **Razorpay Payment Integration** | Implement `create-order`, HMAC-SHA256 signature verification, Razorpay payment capture fetch check, idempotent membership activation, failure handling, and verified webhook endpoint. |
| **7** | **React Frontend Development** | Build shared layout/navbar/footer, Tailwind theme setup, public pages (Home, About Us, Services, Plans, Contact Us, Register, Login), and protected route wrappers. |
| **8** | **Frontend & Backend Integration** | Connect auth context with cookie-based sessions, integrate public plans & contact form, wire Razorpay Checkout.js modal to backend verification APIs, and handle loading/error states. |
| **9** | **User Dashboard** | Build User Dashboard views: Welcome banner, profile view/edit, current membership status, start/expiry dates, remaining days countdown, purchase options, payment history, membership history, and logout. |
| **10** | **Admin Dashboard** | Build Admin Dashboard views: KPI cards (users, revenue, active/expired memberships), user management table, plan CRUD/toggle UI, all-memberships table, and payment audit table. |
| **11** | **Testing & Bug Fixing** | Execute all test plans from Section 12 (auth, RBAC, Razorpay test payments, duplicate prevention, date stacking/expiry, admin ops, API validation, responsive UI) and resolve defects. |
| **12** | **Deployment** | Deploy backend to Render, frontend to Vercel, connect MongoDB Atlas, configure production Razorpay & webhook secrets, and run end-to-end production smoke tests. |
