
# 🛡️ RBAC App — Role-Based Access Control

A full-stack example implementing JWT authentication, refresh tokens, and role-based access control (RBAC) with a task management domain.

See detailed API docs: [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

---

**Highlights**
- JWT access + refresh tokens
- Role-based authorization (`user`, `admin`)
- Input validation with `express-validator`
- Security: `helmet`, rate-limiting, request sanitization
- Structured logging with Winston

---

## Project Layout

```
project/
├── backend/          # Node.js + Express REST API
│   ├── src/
│   │   ├── config/       # Database, logger
│   │   ├── controllers/  # Business logic
│   │   ├── middleware/   # Auth, validation, errors
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # API endpoints (versioned)
│   │   ├── utils/        # JWT helpers, response helpers
│   │   └── validators/   # express-validator rules
│   ├── seed.js           # Demo data seeder
│   └── package.json
└── frontend/         # React.js SPA
    ├── src/
    │   ├── context/      # Auth context
    │   ├── pages/        # Login, Register, Dashboard, Tasks, Admin, Profile
    │   ├── components/   # Navbar, shared components
    │   └── services/     # Axios API client + interceptors
    └── package.json
```

---

## Quick Start

Prerequisites:
- Node.js v18+
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env values (MONGODB_URI, JWT secrets, FRONTEND_URL, etc.)
# Optional: seed demo data
node seed.js
npm run dev
```


### Frontend

```bash
cd frontend
npm install
npm start
```

Default frontend: `http://localhost:3000`

---

## Environment Variables

Typical `.env` keys used by the backend:
- `PORT` — HTTP port (default 5000)
- `NODE_ENV` — environment (development, production)
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — secret for access tokens
- `JWT_REFRESH_SECRET` — secret for refresh tokens
- `JWT_EXPIRES_IN` — access token TTL (e.g., `7d`)
- `JWT_REFRESH_EXPIRES_IN` — refresh token TTL (e.g., `30d`)
- `FRONTEND_URL` — allowed CORS origin
- `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX` — rate limiter settings

---

## Seed Data

Run `node seed.js` from `backend/` to create demo admin and user accounts used in development and testing.

---

## Testing & Postman

Import: [backend/RBAC_API.postman_collection.json](backend/RBAC_API.postman_collection.json)

Suggested workflow:
1. Register or login → copy `accessToken` and `refreshToken`
2. Set `Authorization: Bearer <accessToken>` header for protected requests
3. Use `/auth/refresh-token` to rotate tokens when expired

---

## Where to find things
- API entry: [backend/src/app.js](backend/src/app.js)
- Route files: [backend/src/routes](backend/src/routes)
- Controllers: [backend/src/controllers](backend/src/controllers)
- Frontend entry: [frontend/src/index.js](frontend/src/index.js)

---

If you want, I can also run the backend locally and run a quick smoke test. Want me to do that next?
| Frontend  | React.js, React Router   |
