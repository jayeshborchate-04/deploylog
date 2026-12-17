# DeployLog

A MERN app for engineering teams to keep a searchable record of software deployments: which service shipped, which version, to which environment, and whether it succeeded, failed or was rolled back.

> **Problem it solves:** deployment history usually lives in chat messages and memory. DeployLog gives one place to log releases, filter them, and see failure and rollback trends at a glance.

## Features
- Register / log in with JWT authentication (passwords hashed with bcrypt)
- Create, view, edit and delete deployment records (full CRUD)
- Filter by environment and status, search by service name, paginated list
- Summary bar: total deployments, success rate, failures, rollbacks, production count (MongoDB aggregation)
- Server-side validation (express-validator) and client-side checks
- Central error handling with a consistent JSON error format
- Each user only ever sees their own data

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js · JWT · Jest + Supertest

## Architecture
```
deploylog/
├── server/
│   ├── config/db.js            # Mongo connection
│   ├── models/                 # User, Deployment schemas
│   ├── routes/                 # URL + validation rules
│   ├── controllers/            # request handling / business logic
│   ├── middleware/             # auth (JWT), validate, errorHandler
│   ├── tests/api.test.js       # Jest + Supertest integration tests
│   ├── app.js                  # Express app (used by server and tests)
│   └── server.js               # Entry point
└── client/
    └── src/
        ├── api.js              # fetch wrapper (token + error handling)
        ├── constants.js
        └── components/         # AuthForm, Dashboard, StatsBar, DeploymentTable, DeploymentForm
```
Request flow: React → `/api/...` → route (validation) → auth middleware → controller → Mongoose → MongoDB. Errors go to the central error handler.

## API
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/deployments` | List (query: `environment`, `status`, `search`, `page`, `limit`) |
| POST | `/api/deployments` | Create |
| GET | `/api/deployments/stats` | Totals, success rate, counts by status/environment |
| GET / PUT / DELETE | `/api/deployments/:id` | Read / update / delete |

## Setup
Requirements: Node.js 18+, and MongoDB running locally or a MongoDB Atlas connection string.

```bash
git clone <your-repo-url>
cd deploylog

# Backend
cd server
npm install
cp .env.example .env        # then edit MONGO_URI and JWT_SECRET
npm run dev                 # http://localhost:5000

# Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

## Running tests
```bash
cd server
npm test
```
The tests use an in-memory MongoDB, so no database setup is needed (the first run downloads a MongoDB binary).

## Testing performed
- Automated: auth (register, duplicate email, invalid input, wrong password, login), deployments (auth guard, create, validation, list + filter, update, stats, bad/missing id, data isolation between users, delete)
- Manual workflow checklist: register → log in → add deployment → filter and search → edit status → delete → refresh page (session persists) → log out

## Known limitations
- No password reset or email verification
- Token stored in localStorage (simple, but an httpOnly cookie would be safer for production)
- No role-based access; each user only manages their own records
- Stats are not date-ranged

## Screenshots
_Add screenshots here: login, dashboard, add-deployment form._

## AI development experience (Code0)
_Fill this in with your real experience. Required: 3–5 specific tasks._

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 |  |  |  |  |
| 2 |  |  |  |  |
| 3 |  |  |  |  |

## Author
Jayesh Borchate
