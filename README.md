# Backend Developer Intern - Assignment

A REST API with JWT authentication, role-based access control (user/admin),
and CRUD operations for a `Task` entity. Includes a minimal vanilla JS
frontend to exercise the endpoints, and Swagger docs.

## Tech stack

- Node.js + Express
- MongoDB + Mongoose
- JWT for auth, bcryptjs for password hashing
- swagger-jsdoc + swagger-ui-express for API docs
- Plain HTML/CSS/JS frontend (no framework, kept intentionally simple)

## Getting started

1. Install dependencies:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your own values (especially `JWT_SECRET`):
   ```
   cp .env.example .env
   ```
3. Make sure MongoDB is running locally (or point `MONGO_URI` at Atlas / any hosted instance).
4. Start the server:
   ```
   npm run dev
   ```
5. Open the app:
   - Frontend UI: http://localhost:5000
   - Swagger docs: http://localhost:5000/api-docs

## API overview

| Method | Route                | Access        | Description                        |
|--------|----------------------|---------------|-------------------------------------|
| POST   | /api/v1/auth/register | Public       | Register a new user                 |
| POST   | /api/v1/auth/login    | Public       | Login, returns JWT                  |
| GET    | /api/v1/auth/me       | Private      | Get current user profile            |
| GET    | /api/v1/tasks         | Private      | List tasks (own tasks, or all if admin) |
| POST   | /api/v1/tasks         | Private      | Create a task                       |
| GET    | /api/v1/tasks/:id     | Private      | Get single task (owner or admin)    |
| PUT    | /api/v1/tasks/:id     | Private      | Update task (owner or admin)        |
| DELETE | /api/v1/tasks/:id     | Private      | Delete task (owner or admin)        |

All private routes require an `Authorization: Bearer <token>` header.

## Security notes

- Passwords hashed with bcrypt (10 salt rounds), never returned in API responses.
- JWTs signed with a secret from env vars, expire after 7 days by default.
- Role check happens both at the route (RBAC on task ownership) and can easily
  be extended with `authorize('admin')` middleware for admin-only routes.
- Basic input validation via Mongoose schema (required fields, email format,
  min password length) plus explicit checks in controllers.

## Scalability notes

This is a small assignment-sized project, but the structure is meant to grow:

- **Modular structure**: routes/controllers/models are separated so a new
  entity (e.g. "Projects", "Comments") is just three new files + a route mount.
- **Horizontal scaling**: since auth is stateless (JWT, no server sessions),
  the API can run behind a load balancer across multiple instances with no
  sticky-session requirement.
- **Caching**: read-heavy endpoints like `GET /tasks` could be cached in
  Redis keyed by user id, invalidated on writes.
- **DB indexing**: `email` is already unique-indexed on User; `owner` on Task
  should get an index once task volume grows, since most queries filter by it.
- **Docker**: the app is stateless and reads config from env vars, so it's
  straightforward to containerize (Node base image + a Mongo container/Atlas
  connection string) for consistent deployment.

## Testing the flow

1. Register a user (role: `user`) and a second one with role: `admin`.
2. Login as the normal user, create a couple of tasks.
3. Login as admin - you should see tasks from all users.
4. Try deleting another user's task while logged in as a normal user - should get a 403.
