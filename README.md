# Tool Lending Library — Fullstack Production Application

An enterprise SaaS tool for a Tool Lending Library to manage equipment inventory, track active & overdue loans, handle equipment checkout flows, and administer staff roles.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Shadcn/ui component patterns, Axios (`lib/api.ts`).
- **Backend**: NestJS, Prisma ORM, PostgreSQL (hosted on Neon), `@nestjs/jwt`, `RolesGuard`.
- **Deployment Targets**: Vercel (Frontend), Render (Backend containerized via Docker).

## Repository Structure
```
├── frontend/             # Next.js 14 App Router application
│   ├── app/              # App router views & pages
│   ├── components/       # Shared UI primitives & bento grids
│   ├── lib/              # Central Axios client (lib/api.ts)
│   └── .env.local.example
├── backend/              # NestJS API backend
│   ├── src/              # NestJS Modules (auth, users, tools, loans)
│   ├── prisma/           # Prisma schema definition
│   ├── Dockerfile        # Production Docker configuration
│   └── .env.example
├── server.ts             # Express preview server
└── README.md
```

## Quick Start (Local Development)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Set DATABASE_URL and JWT_SECRET in .env
npx prisma db push
npm run start:dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
npm run dev
```

## Environment Variables

### Backend (`backend/.env`)
- `DATABASE_URL`: PostgreSQL connection string (Neon DB pooled connection).
- `JWT_SECRET`: Secret key for signing JWT tokens.
- `PORT`: Port for NestJS backend (default: 3001).

### Frontend (`frontend/.env.local`)
- `NEXT_PUBLIC_API_BASE_URL`: Base URL for NestJS backend API.

## API Endpoints Overview
- `POST /auth/login`: Authenticate staff or admin user, returns JWT.
- `GET /tools`: List tools with search, status, and category filtering.
- `POST /tools`: Create new tool (Admin/Staff).
- `DELETE /tools/:id`: Delete tool (Admin only).
- `POST /loans`: Checkout a tool. Returns HTTP 409 Conflict if quantity available is 0.
- `PUT /loans/:id/return`: Return equipment, increment available quantity.
- `POST /users/invite`: Invite staff or admin user.
