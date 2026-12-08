# CampusFix 360 – Smart Campus Problem Solver

A full-stack **MongoDB + Express + React + Node.js** campus issue reporting, smart triage, and spatial problem heatmap application.

---

## Architecture

```
campusfix360/
├── server/
│   ├── middleware/
│   │   ├── auth.js          # JWT & role-based access control
│   │   └── upload.js        # Multer image upload (max 5MB, images only)
│   ├── models/
│   │   ├── Complaint.js     # Complaint schema + timeline + remarks
│   │   ├── Counter.js       # Atomic CF-YYYY-NNNN ID generator
│   │   ├── Notification.js  # Real-time student notifications
│   │   └── User.js          # Student & Admin accounts (bcrypt)
│   ├── routes/
│   │   ├── analytics.js     # Public stats, heatmap, & MongoDB aggregations
│   │   ├── auth.js          # Register, login, /me
│   │   ├── complaints.js    # CRUD, duplicate check, +1 support, feedback
│   │   ├── leaderboard.js   # Top reporters & maintenance teams
│   │   └── notifications.js # Notification list & mark-read
│   ├── scripts/
│   │   └── createAdmin.js   # One-time admin account creator from .env
│   ├── utils/
│   │   ├── duplicates.js    # Keyword similarity against open complaints
│   │   └── priority.js      # Server-side Smart Priority scoring
│   ├── uploads/             # Static uploaded complaint photos
│   ├── .env.example
│   ├── index.js
│   └── package.json
├── src/
│   ├── components/          # AppShell, CampusHeatmapSVG, DuplicateModal, etc.
│   ├── lib/
│   │   ├── api.js           # Fetch wrapper with JWT & VITE_API_URL
│   │   ├── auth.js          # AuthContext + 15s notification polling
│   │   ├── constants.js     # Categories, locations, departments, staff
│   │   └── priority.js      # Live client-side priority preview
│   └── pages/               # Landing, Auth, Student, Submit, Track, Admin, Analytics, Leaderboard
├── .env.example
└── package.json
```

---

## Setup Instructions

1. **Create a MongoDB Atlas cluster** (or local MongoDB) and copy your connection string.
2. **Configure environment variables**:
   - Copy `server/.env.example` to `server/.env` and fill in `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
   - Copy `.env.example` to `.env` (defaults to `VITE_API_URL=http://localhost:5000/api`).
3. **Install dependencies**:
   ```bash
   cd campusfix360
   npm install
   npm --prefix server install
   ```
4. **Create the Admin account** (one-time):
   ```bash
   npm --prefix server run create-admin
   ```
5. **Start both Frontend & Backend**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5174`
   - Backend API: `http://localhost:5000/api`

---

## Environment Variables

| File | Variable | Description |
| :--- | :--- | :--- |
| `server/.env` | `MONGODB_URI` | MongoDB Atlas connection string |
| `server/.env` | `JWT_SECRET` | Secret key for signing JWT tokens |
| `server/.env` | `PORT` | Backend port (default `5000`) |
| `server/.env` | `CLIENT_URL` | Frontend origin for CORS (`http://localhost:5174`) |
| `server/.env` | `ADMIN_EMAIL` | Admin login email for `createAdmin.js` |
| `server/.env` | `ADMIN_PASSWORD` | Admin password for `createAdmin.js` |
| `.env` | `VITE_API_URL` | Backend API base URL (`http://localhost:5000/api`) |

---

## REST API Endpoints (`/api`)

- `POST /api/auth/register` — Register a student account
- `POST /api/auth/login` — Login (student or admin) and receive JWT
- `GET /api/auth/me` — Restore current session
- `POST /api/complaints/check-duplicates` — Check open complaints for similar issues
- `POST /api/complaints` — Submit complaint with optional multipart image (`max 5MB`)
- `GET /api/complaints/mine` — Student's reported/supported complaints
- `GET /api/complaints` — Admin: filterable & sortable complaint queue
- `GET /api/complaints/:complaintId` — Track complaint by `CF-YYYY-NNNN`
- `POST /api/complaints/:id/support` — Support existing complaint (`+1`, once per user)
- `PATCH /api/complaints/:id` — Admin: assign staff, update status, add remark, notify student
- `POST /api/complaints/:id/feedback` — Owner: submit 1–5 star rating after resolution
- `GET /api/analytics/public-stats` — Live landing page stats
- `GET /api/analytics/heatmap` — Live per-location unresolved counts
- `GET /api/analytics` — Admin: MongoDB aggregation pipelines
- `GET /api/notifications` & `PATCH /api/notifications/:id/read` — Student notifications
- `GET /api/leaderboard` — Top student reporters & maintenance teams
