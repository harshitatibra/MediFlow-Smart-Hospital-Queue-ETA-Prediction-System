# MediFlow – Smart Hospital Queue & ETA Prediction System

A production-grade healthcare SaaS platform that intelligently manages hospital queues with real-time tracking, precise ETA prediction, and travel departure recommendations.

---
**Demo credentials below are for local testing only — not present in any deployed/production environment**

## Features

### For Patients
- **Search** hospitals and doctors by specialization, city, or name
- **Book appointments** with any doctor and receive a queue token instantly
- **Live queue tracking** — see your position in real time without refreshing
- **Smart ETA prediction** — know exactly when to expect your consultation
- **Departure recommendations** — enter your location and get notified when to leave
- **Real-time alerts** when your turn is approaching or the doctor is delayed

### For Doctors
- **Queue dashboard** — start, pause, and manage today's patient queue
- **Call next patient** with a single click
- **Skip patients** who aren't present
- **Analytics** — avg consultation time, patient flow, estimated end time
- **Live indicators** showing queue status to all connected patients

### For Hospital Admins
- **Register and manage** hospital profile
- **Add / manage doctors** with specializations, schedules, and fees
- **Hospital analytics** — patient inflow, cancellation rate, busiest doctors
- **Completion vs cancellation** rate charts with date range filtering

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, TanStack Query, Zustand |
| **UI Components** | Radix UI primitives, custom design system, Recharts |
| **Real-time** | Socket.IO client |
| **Backend** | Node.js, Express.js, TypeScript |
| **Database** | PostgreSQL + Prisma ORM |
| **Real-time** | Socket.IO server |
| **Auth** | JWT + bcrypt |
| **Validation** | Zod |
| **Security** | Helmet, express-rate-limit, CORS |
| **Maps** | Google Maps Distance Matrix API (with fallback) |
| **DevOps** | Docker, Docker Compose |

---

## Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 14+ (or Docker)
- npm or yarn

### 1. Clone and install

```bash
git clone <repo-url>
cd mediflow
```

### 2. Start with Docker Compose (recommended)

```bash
docker-compose up -d
```

This starts:
- PostgreSQL on port `5432`
- Backend API on port `5000`
- Frontend on port `3000`

### 3. Manual setup (development)

**Database:**
```bash
docker run -d \
  --name mediflow_db \
  -e POSTGRES_DB=mediflow \
  -e POSTGRES_USER=mediflow \
  -e POSTGRES_PASSWORD=mediflow123 \
  -p 5432:5432 \
  postgres:16-alpine
```

**Backend:**
```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run prisma:seed
npm run dev
```

**Frontend:**
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Patient | patient@demo.com | demo123 |
| Doctor | doctor@demo.com | demo123 |
| Admin | admin@demo.com | demo123 |

---

## Project Structure

```
mediflow/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   └── seed.ts              # Demo data seeder
│   └── src/
│       ├── modules/
│       │   ├── auth/            # JWT auth, register, login
│       │   ├── hospitals/       # Hospital CRUD + search
│       │   ├── doctors/         # Doctor management
│       │   ├── appointments/    # Booking + ETA calculation
│       │   ├── queues/          # Real-time queue management
│       │   ├── analytics/       # Hospital + doctor analytics
│       │   ├── maps/            # Travel time (Google Maps / fallback)
│       │   └── users/           # Profile updates
│       ├── middleware/          # Auth, error handlers
│       ├── socket/              # Socket.IO event handlers
│       ├── utils/               # ETA calculation utils
│       └── server.ts            # Express app entry point
│
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── page.tsx                    # Landing page
│       │   ├── auth/login/                 # Login
│       │   ├── auth/register/              # Register
│       │   ├── hospitals/                  # Hospital listing + detail
│       │   ├── doctors/                    # Doctor listing + detail
│       │   ├── queue/[doctorId]/           # Public live queue tracker
│       │   ├── patient/dashboard/          # Patient dashboard
│       │   ├── patient/appointments/[id]/  # Appointment + ETA tracker
│       │   ├── doctor/dashboard/           # Doctor queue control
│       │   ├── doctor/analytics/           # Doctor analytics charts
│       │   └── admin/                      # Admin hospital + doctor mgmt
│       ├── components/
│       │   └── layout/                     # Navbar, Footer
│       ├── hooks/
│       │   └── useSocket.ts                # Socket.IO client hook
│       ├── lib/
│       │   ├── api.ts                      # Axios API client + helpers
│       │   └── utils.ts                    # Format helpers, constants
│       ├── store/
│       │   └── auth.store.ts               # Zustand auth state
│       └── types/
│           └── index.ts                    # TypeScript types
│
└── docker-compose.yml
```

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register patient or admin |
| POST | `/api/auth/login` | Login and get JWT |
| GET | `/api/auth/me` | Get current user |

### Hospitals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hospitals` | List all hospitals |
| GET | `/api/hospitals/search?q=&city=` | Search hospitals |
| GET | `/api/hospitals/:id` | Hospital detail with doctors |
| POST | `/api/hospitals` | Create hospital (admin) |
| PUT | `/api/hospitals/:id` | Update hospital (admin) |

### Doctors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctors` | List all doctors |
| GET | `/api/doctors/search?q=&specialization=&city=` | Search doctors |
| GET | `/api/doctors/hospital/:hospitalId` | Doctors by hospital |
| GET | `/api/doctors/:id` | Doctor profile |
| POST | `/api/doctors` | Add doctor (admin) |

### Appointments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/appointments` | Book appointment (patient) |
| GET | `/api/appointments/my` | My appointments |
| GET | `/api/appointments/:id` | Appointment detail + live ETA |
| PATCH | `/api/appointments/:id/cancel` | Cancel appointment |
| GET | `/api/appointments/doctor/:doctorId` | Doctor's today's appointments |

### Queues
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/queues/doctor/:doctorId` | Live queue (public) |
| POST | `/api/queues/doctor/:doctorId/start` | Start queue (doctor) |
| POST | `/api/queues/doctor/:doctorId/pause` | Pause/resume queue (doctor) |
| POST | `/api/queues/doctor/:doctorId/next` | Call next patient (doctor) |
| PATCH | `/api/queues/entry/:entryId/complete` | Mark completed |
| PATCH | `/api/queues/entry/:entryId/skip` | Skip patient |
| PATCH | `/api/queues/entry/:entryId/delay` | Notify delay |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/hospital/:id?days=30` | Hospital analytics |
| GET | `/api/analytics/doctor/:id` | Doctor analytics |

### Maps
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/maps/travel-time?origin=&destination=&eta=` | Calculate travel time + departure |

---

## Real-Time Socket Events

### Client → Server (join rooms)
```js
socket.emit('join:queue', { doctorId })       // Watch a queue
socket.emit('join:patient', { patientId })    // Patient personal room
socket.emit('join:doctor', { doctorId })      // Doctor dashboard
socket.emit('join:hospital', { hospitalId })  // Hospital-wide events
socket.emit('leave:queue', { doctorId })      // Unsubscribe
```

### Server → Client (events)
```js
socket.on('queue:update', data)      // Queue state changed
socket.on('patient:called', data)    // "It's your turn!"
socket.on('queue:paused', data)      // Doctor paused queue
socket.on('doctor:delayed', data)    // Doctor running late
socket.on('doctor:status', data)     // Doctor availability changed
```

---

## ETA Algorithm

```
ETA = currentTime + (patientsAhead × avgConsultationTime) + delayBuffer

Departure = ETA - travelTime - 10min buffer
```

The ETA updates dynamically on every `queue:update` socket event.

---

## Google Maps Integration

Set `GOOGLE_MAPS_API_KEY` in backend `.env` to enable precise travel time.

Without a key, the system falls back to a haversine distance calculation using straight-line distance with a 30 km/h average speed assumption.

---

## Security Features

- JWT tokens with 7-day expiry
- Passwords hashed with bcrypt (12 rounds)
- Role-based access control (PATIENT / DOCTOR / ADMIN)
- Rate limiting (100 req/15 min per IP)
- Helmet.js HTTP security headers
- CORS restricted to frontend origin
- Socket.IO authenticated via JWT

---

## Database Schema

See `backend/prisma/schema.prisma` for full schema.

Key relationships:
- `Hospital` → many `Doctor` (one hospital per doctor)
- `Doctor` → many `Appointment`
- `Appointment` → one `QueueEntry`
- `User` (patient) → many `Appointment`
- `User` (admin) → one `Hospital`
- `User` (doctor) → one `Doctor`

---


