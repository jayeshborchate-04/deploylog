# DeployLog

A MERN stack app that gives engineering teams one place to record software deployments: which service shipped, which version, to which environment, and whether it succeeded, failed or was rolled back.

**Problem it solves:** deployment history usually lives in chat messages and people's memory. DeployLog keeps a searchable record of releases and shows failure and rollback trends at a glance.

## Features

- Register and log in with JWT authentication (passwords hashed with bcrypt)
- Create, view, edit and delete deployment records
- Filter by environment and status, search by service name, paginated list
- Summary bar with total deployments, success rate, failures, rollbacks and production count (MongoDB aggregation)
- Server-side validation (express-validator) and client-side checks
- Central error handling with a consistent JSON error format
- Each user can only see and change their own data

## Technologies used

| Layer | Technology |
|---|---|
| Database | MongoDB (Atlas) with Mongoose |
| Backend | Node.js, Express.js, JWT, bcryptjs, express-validator |
| Frontend | React 18, Vite |
| Testing | Jest, Supertest, mongodb-memory-server |

## Application architecture

```
deploylog/
├── server/
│   ├── config/db.js            # MongoDB connection
│   ├── models/                 # User and Deployment schemas
│   ├── routes/                 # URLs and validation rules
│   ├── controllers/            # request handling and business logic
│   ├── middleware/             # auth (JWT), validate, errorHandler
│   ├── tests/api.test.js       # integration tests
│   ├── app.js                  # Express app (used by server and tests)
│   └── server.js               # entry point
└── client/
    └── src/
        ├── api.js              # fetch wrapper (token and error handling)
        ├── constants.js
        └── components/         # AuthForm, Dashboard, StatsBar, DeploymentTable, DeploymentForm
```

**Request flow when creating a deployment:**
React form → `api.js` (POST `/api/deployments` with the JWT) → route (auth check and validation) → controller → Mongoose model → MongoDB. Any error goes to the central error handler, which returns a consistent JSON response.

### API endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/deployments` | List deployments (query: `environment`, `status`, `search`, `page`, `limit`) |
| POST | `/api/deployments` | Create a deployment |
| GET | `/api/deployments/stats` | Totals, success rate, counts by status and environment |
| GET / PUT / DELETE | `/api/deployments/:id` | Read, update or delete one deployment |

## Setup and installation

**Requirements:** Node.js 18 or newer, and a MongoDB database (a free MongoDB Atlas cluster works).

```bash
git clone https://github.com/jayeshborchate-04/deploylog.git
cd deploylog
```

**1. Backend**

```bash
cd server
npm install
```

Create a `.env` file in `server/` (copy `.env.example`) and fill in your values:

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/deploylog?retryWrites=true&w=majority
JWT_SECRET=use_a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

If you use MongoDB Atlas, add your IP address under Network Access (or allow access from anywhere for development).

**2. Frontend**

```bash
cd client
npm install
```

## Running the application

Use two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev
```

```bash
# Terminal 2: React app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173, create an account and start logging deployments.

## Testing

```bash
cd server
npm test
```

The tests use an in-memory MongoDB, so no database setup is needed (the first run downloads a MongoDB binary).

**Automated tests cover:** registration, duplicate email, invalid input, wrong password, login, the auth guard, creating deployments, validation errors, listing and filtering, updating, stats, malformed and missing ids, data isolation between users, and deleting.

**Manual workflow checked:** register → log in → add deployments → search and filter → edit status → delete → refresh the page (session persists) → log out.

## Known limitations

- No password reset or email verification
- The JWT is stored in `localStorage`; an httpOnly cookie would be safer in production
- No roles: each user only manages their own records
- Statistics are not limited to a date range

## AI development experience (Code0)

I used the Code0 VS Code extension while working on this project. For each task below I describe what I asked, how it helped, what I verified myself, and the outcome.

### 1. Understanding the request flow for creating a deployment

- **What I asked:** to explain the request flow from the React form to MongoDB.
- **How Code0 helped:** it traced the path through `DeploymentForm.jsx`, `api.js`, `routes/deployments.js`, `deploymentController.js` and `Deployment.js`, including the validation rules and the model schema.
- **What I verified:** I opened all five files and compared each step with the code. The flow and validation rules matched. One detail was wrong: Code0 said the `validate` middleware attaches `req.validationErrors`. In `server/middleware/validate.js` it actually collects the errors and returns a 400 response immediately, so the controller never runs when validation fails.
- **Outcome:** I understood the whole create flow and corrected the one inaccurate point.

### 2. Understanding authentication and data security

- **What I asked:** to explain how user registration, login and protected deployment routes work.
- **How Code0 helped:** it explained the JWT authentication flow, bcrypt password hashing and how authentication middleware protects deployment endpoints. It also helped me understand how deployment records are associated with the logged-in user.
- **What I verified:** I reviewed the authentication routes, user model, authentication middleware and deployment controller. I compared the explanation with the implementation and checked the documented behavior that each user can access and manage only their own records.
- **Outcome:** I gained a clearer understanding of JWT-based authentication, password hashing and user-level data isolation in the application.

### 3. Understanding dashboard statistics, search and filtering

- **What I asked:** to explain how the dashboard calculates deployment statistics and how users can search and filter deployment records.
- **How Code0 helped:** it explained the purpose of the MongoDB aggregation used for the summary statistics and traced how environment, status, service-name search and pagination are handled between the API and React interface.
- **What I verified:** I reviewed the deployment API routes, controller logic and the StatsBar and DeploymentTable components. I compared the explanation with the documented features and the available manual workflow for searching, filtering and viewing deployment records.
- **Outcome:** I understood how backend aggregation and frontend controls work together to provide a searchable deployment dashboard.

## Author

Jayesh Pravin Borchate
[LinkedIn](https://linkedin.com/in/jayesh-borchate-800538286) · [GitHub](https://github.com/jayeshborchate-04)
