# RBAC API Documentation (v1)

Base URL: `http://localhost:5000/api/v1`

This document describes the REST API endpoints, request/response formats, authentication, roles, and common error responses for the RBAC project.

---

## Authentication & Tokens

- Access tokens are JWTs signed with `JWT_SECRET` and used in the `Authorization` header as `Bearer <accessToken>`.
- Refresh tokens are JWTs signed with `JWT_REFRESH_SECRET` and exchanged at `/auth/refresh-token` to obtain a new access token.
- Default token TTLs (configurable via env): `JWT_EXPIRES_IN` (access), `JWT_REFRESH_EXPIRES_IN` (refresh).

Headers (protected requests):

```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Role hierarchy and access:
- `admin`: full access to user management and system stats.
- `user`: can manage own tasks and view own profile.

---

## Common Response Format

Successful responses use ApiResponse.success wrapper. Example:

```json
{
  "success": true,
  "data": { /* payload */ },
  "message": "Optional human message"
}
```

Errors:

```json
{
  "success": false,
  "message": "Error message",
  "errors": { /* optional field errors */ }
}
```

Validation errors (from `express-validator`) return `errors` keyed by field.

---

## Auth Endpoints

### POST /auth/register
- Access: Public
- Description: Register a new user.
- Body (application/json):

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Secret123"
}
```

Success (201): returns created user (without password) and tokens.

### POST /auth/login
- Access: Public
- Description: Authenticate and receive `accessToken` and `refreshToken`.
- Body:

```json
{ "email": "user@demo.com", "password": "User1234" }
```

Success (200):

```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "user@demo.com", "role": "user" },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

### POST /auth/refresh-token
- Access: Public
- Description: Exchange `refreshToken` for a new `accessToken` (and optionally a new `refreshToken`).
- Body:

```json
{ "refreshToken": "<refresh-token>" }
```

Success (200): returns new tokens.

### POST /auth/logout
- Access: Private
- Description: Invalidate the user's refresh token (server-side or client clears it).

### GET /auth/me
- Access: Private
- Description: Return the authenticated user's profile.

### PUT /auth/change-password
- Access: Private
- Description: Change password. Validates `currentPassword` and `newPassword` complexity.
- Body:

```json
{ "currentPassword": "oldPass", "newPassword": "NewSecret1" }
```

---

## Task Endpoints

All task routes require authentication. The tasks router is mounted at `/api/v1/tasks`.

### GET /tasks
- Access: Private
- Description: List tasks. Admins receive all tasks; users receive only their tasks.
- Query (optional): pagination and filters defined in validators (e.g., `page`, `limit`, `status`).

Response: paginated list with metadata.

### POST /tasks
- Access: Private
- Description: Create a task assigned to the authenticated user.
- Body:

```json
{
  "title": "Finish report",
  "description": "Complete quarterly report",
  "dueDate": "2026-03-01T00:00:00.000Z",
  "status": "open"
}
```

Success (201): returns created task object.

### GET /tasks/stats
- Access: Admin
- Description: Aggregated task statistics (counts, statuses, etc.).

### GET /tasks/:id
- Access: Private
- Description: Get a single task. Users can access only their tasks; admins can access any.

### PUT /tasks/:id
- Access: Private
- Description: Update a task. Validation applied via `updateTaskValidator`.

### DELETE /tasks/:id
- Access: Private
- Description: Delete a task. Users can delete their own tasks; admins can delete any.

---

## User Management Endpoints (Admin only)

Routes mounted at `/api/v1/users`. All routes require the `admin` role.

### GET /users/stats
- Access: Admin
- Description: Dashboard stats for users and system metrics.

### GET /users
- Access: Admin
- Description: List all users (supports pagination/filtering).

### GET /users/:id
- Access: Admin
- Description: Get user by id.

### PUT /users/:id
- Access: Admin
- Description: Update user fields such as `role` or `isActive`.
- Body example:

```json
{ "role": "admin", "isActive": true }
```

### DELETE /users/:id
- Access: Admin
- Description: Permanently delete a user.

---

## Error Handling & Validation

- 400 Bad Request: validation errors (payload issues). Response includes `errors` with field-level messages.
- 401 Unauthorized: missing/invalid token or not authenticated.
- 403 Forbidden: authenticated but not authorized for that resource.
- 404 Not Found: resource does not exist.
- 429 Too Many Requests: rate limiting.

Example validation error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": "Invalid email address",
    "password": "Password must be at least 6 characters"
  }
}
```

---

## Security & Rate Limiting

- General limiter: configured on `/api` (default 100 requests per 15 minutes).
- Auth limiter: stronger limiter on `/api/v1/auth` (default 20 requests per 15 minutes).
- Input sanitization via `express-mongo-sanitize`, helmet headers enabled.

---

## Example cURL Workflows

Login:

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@demo.com","password":"User1234"}'
```

Create task (use access token from login):

```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"title":"New Task","description":"Do the thing"}'
```

Refresh token:

```bash
curl -X POST http://localhost:5000/api/v1/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<refreshToken>"}'
```

---

## Notes for Developers

- Route files: `backend/src/routes/*.js` (auth, tasks, users).
- Authentication middleware: `backend/src/middleware/auth.js` (provides `authenticate` and `authorize(role)`).
- Token helpers: `backend/src/utils/jwt.js`.
- DB connect: `backend/src/config/database.js` uses `MONGODB_URI`.

If you want runnable examples for each endpoint (Postman collection is included at `backend/RBAC_API.postman_collection.json`), or you'd like me to run an automated smoke test locally, tell me and I'll run it.
