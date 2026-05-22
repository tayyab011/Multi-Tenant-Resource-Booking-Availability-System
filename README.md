# Multi-Tenant Resource Booking API

Backend assessment project: a multi-tenant resource booking and availability management system. Multiple organizations operate in isolation with their own users, resources, bookings, timezone, and booking policies.

## Tech Stack

| Technology | Usage |
|------------|--------|
| TypeScript | Type-safe backend code |
| Node.js + Express.js | REST API server |
| MongoDB + Mongoose | Data persistence |
| Zod | Request validation |
| Luxon | Timezone-aware scheduling |
| JWT + bcryptjs | Authentication & password hashing |

## Features

- JWT authentication with role-based access (`ORG_ADMIN`, `EMPLOYEE`)
- Organization management (timezone, working hours, booking rules)
- Resource management (meeting rooms, desks, devices) with buffer time & soft delete
- Booking management with overlap prevention
- **Availability engine** – dynamic slot generation (core feature)
- Multi-tenant data isolation on every query
- Centralized error handling & Zod validation

## Project Structure

```
src/
├── config/           # Environment variables
├── controllers/      # HTTP request handlers
├── errors/           # AppError class
├── middlewares/      # Auth, roles, validation, error handler
├── model/            # Mongoose schemas (Organization, User, Resource, Booking)
├── routes/           # Express routes (*.route.ts)
├── services/         # Business logic layer
├── types/            # Shared TypeScript types
├── utility/          # JWT, password, Luxon helpers
├── validators/       # Zod schemas
├── index.ts          # Express app configuration
└── server.ts         # Server entry & MongoDB connection
```

## Prerequisites

- Node.js 18+ (tested on Node 22)
- MongoDB Atlas or local MongoDB instance

## Installation & Run

### 1. Clone & install

```bash
git clone <your-github-repo-url>
cd resource-booking-api
npm install
```

### 2. Environment variables

```bash
copy .env.example .env
```

Edit `.env`:

```env
PORT=5050
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<dbname>?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
```

> **Important:** Never commit `.env` or real credentials to GitHub.

### 3. Development

```bash
npm run dev
```

Uses `nodemon` → compiles TypeScript → runs `dist/server.js`.

### 4. Production build

```bash
npm run build
npm start
```

Server runs at: `http://localhost:5050`

## Authentication

Send token in header:

```
Authorization: Bearer <jwt_token>
```

| Role | Permissions |
|------|-------------|
| `ORG_ADMIN` | Manage organization, resources, employees; all bookings |
| `EMPLOYEE` | View resources & availability; create/cancel own bookings |

**First admin** is created via `POST /api/auth/register-organization`.

## API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register-organization` | Public | Create organization + admin |
| POST | `/api/auth/login` | Public | Login (`organizationId` + email + password) |
| POST | `/api/auth/employees` | ORG_ADMIN | Create employee |
| GET | `/api/organizations` | Auth | Get own organization |
| PATCH | `/api/organizations` | ORG_ADMIN | Update organization settings |
| GET | `/api/resources` | Auth | List resources |
| POST | `/api/resources` | ORG_ADMIN | Create resource |
| PATCH | `/api/resources/:resourceId` | ORG_ADMIN | Update resource |
| DELETE | `/api/resources/:resourceId` | ORG_ADMIN | Soft delete resource |
| GET | `/api/bookings` | Auth | List bookings |
| POST | `/api/bookings` | Auth | Create booking |
| PATCH | `/api/bookings/:bookingId/cancel` | Auth | Cancel booking |
| GET | `/api/availability` | Auth | Get available time slots |

**Full API examples:** [docs/API.md](docs/API.md)

### Quick test flow (Postman)

1. Register organization → save `token` + `organizationId`
2. Create resource (admin token) → save `resourceId` (`data._id`)
3. Get availability → `?resourceId=...&date=YYYY-MM-DD&durationMinutes=60`
4. Create booking using a slot from availability response
5. Create employee (admin only)
6. Duplicate booking (same time) → expect `409 Conflict`
7. `GET /api/organizations` → org details

## Multi-Tenant Isolation

- All tenant data includes `organizationId`
- JWT payload stores `organizationId`, `userId`, `role`
- Every service query filters by authenticated user's organization
- Login requires `organizationId` + email (unique per organization)
- Cross-tenant access returns `404` (not found)

## Availability Engine

`GET /api/availability?resourceId=<id>&date=YYYY-MM-DD&durationMinutes=60`

Algorithm:

1. Validate date against advance booking window (Luxon + org timezone)
2. Build working-hours window for the requested day
3. Fetch confirmed bookings for that resource/day (single optimized query)
4. Generate slots at `slotIntervalMinutes` steps
5. Exclude slots that overlap existing bookings + resource `bufferMinutes`
6. Exclude past slots

## Booking Conflict Prevention

- Bookings stored as UTC (`startUtc`, `endUtc`)
- Client sends timezone-aware local times (`startLocal`, `endLocal`)
- Conflict check expands each booking by buffer after `endUtc`
- Validates: working hours, min/max duration, advance window, no past bookings

## Database Design

| Collection | Key fields | Indexes |
|------------|------------|---------|
| Organization | name, timezone, bookingConfig | name |
| User | organizationId, email, role | unique `(organizationId, email)` |
| Resource | organizationId, name, bufferMinutes, isDeleted | unique `(organizationId, name)` when not deleted |
| Booking | organizationId, resourceId, userId, startUtc, endUtc, status | `(resourceId, startUtc, endUtc)`, `(organizationId, userId)` |

## Assumptions & Tradeoffs

- Buffer time applies **after** each booking (cleanup period)
- Employees see only their own bookings; admins see all org bookings
- Resource names unique per organization (soft-deleted excluded)
- No Swagger in repo; API documented in `docs/API.md` (Postman-friendly)
- MongoDB transactions used for organization registration (org + admin atomic)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Watch mode (nodemon + tsc) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled server |

## Submission Checklist (Assessment)

Submit the following to the evaluator:

| # | Item | Status in this repo |
|---|------|---------------------|
| 1 | **GitHub repository** (public or shared link) | Push your code |
| 2 | **README.md** | This file |
| 3 | **`.env.example`** | Included (no secrets) |
| 4 | **API documentation** | `docs/API.md` |
| 5 | **Setup instructions** | See Installation above |
| 6 | **Walkthrough video (mandatory, 5–15 min)** | You must record & upload |

### Video must cover

1. Overall architecture & folder structure
2. Multi-tenant protection approach
3. Availability generation logic
4. Booking conflict prevention
5. Timezone handling (Luxon)
6. Database schema & indexing decisions
7. Assumptions and tradeoffs

### Before submitting

- [ ] Remove `.env` from Git (use `.env.example` only)
- [ ] Confirm all main APIs tested in Postman
- [ ] Add your name / repo link in README if required
- [ ] Upload video (YouTube unlisted / Google Drive / Loom)
- [ ] Send GitHub repo URL + video link to evaluator

## License

ISC
