# HRMS Lite

A lightweight Human Resource Management System for managing employee records and daily attendance. Single admin, no authentication.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, CSS Modules
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL with Prisma ORM
- **Validation:** express-validator (server-side), required fields, email format, duplicate handling

## Features

- **Employee Management:** Add (Employee ID, Full Name, Email, Department), view all, delete
- **Attendance:** Mark attendance (date, Present/Absent) per employee; view by employee with optional date filter; view all records
- **UI:** Loading, empty, and error states; responsive layout; professional styling

## Prerequisites

- Node.js 18+
- PostgreSQL (local or hosted, e.g. [Neon](https://neon.tech), [Supabase](https://supabase.com), or [Render](https://render.com) Postgres)

## Run Locally

### 1. Database

Create a PostgreSQL database and set its URL, e.g.:

```bash
# Example for local PostgreSQL
export DATABASE_URL="postgresql://user:password@localhost:5432/hrms_lite?schema=public"
```

On Windows (PowerShell):

```powershell
$env:DATABASE_URL="postgresql://user:password@localhost:5432/hrms_lite?schema=public"
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set DATABASE_URL and optionally PORT (default 4000)
npm install
npx prisma generate
npx prisma db push
npm run dev
```

API runs at `http://localhost:4000`. Health: `GET /health`.

### 3. Frontend

```bash
cd frontend
# Optional: set API URL if backend is not on localhost:4000
# export NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/employees` | Create employee |
| GET | `/api/employees` | List employees |
| DELETE | `/api/employees/:id` | Delete employee (cascade attendance) |
| POST | `/api/attendance` | Mark attendance (body: employeeId, date ISO, status: Present/Absent) |
| GET | `/api/attendance` | List all attendance with employee info |
| GET | `/api/attendance/employee/:employeeId?from=&to=` | Attendance for one employee (optional date range) |

## Deployment

- **Frontend:** Deploy to [Vercel](https://vercel.com) or [Netlify](https://netlify.com). Set `NEXT_PUBLIC_API_URL` to your live backend URL.
- **Backend:** Deploy to [Render](https://render.com), [Railway](https://railway.app), or similar. Set `DATABASE_URL` to a hosted PostgreSQL instance and run `prisma db push` (or migrations) as part of build/start.
- **Database:** Use the same PostgreSQL URL in production (e.g. Neon, Supabase, or Render Postgres).

Ensure CORS allows your frontend origin. The backend uses `cors({ origin: true })` for development; restrict `origin` in production if needed.

## Assumptions / Limitations

- Single admin user; no login or roles.
- Employee ID and email must be unique; duplicate submission returns 409 with a clear message.
- Attendance is one record per employee per day (upsert by date).
- Leave, payroll, and advanced HR features are out of scope.

## Project Structure

```
assessment/
├── backend/           # Express API + Prisma
│   ├── prisma/
│   └── src/
├── frontend/          # Next.js app
│   └── src/
│       ├── app/
│       ├── components/
│       ├── lib/
│       └── types/
└── README.md
```

## License

MIT.
