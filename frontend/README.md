# Modelia Mini AI Studio

This is a small full-stack demo application that simulates a fashion image generation studio.
Users can:

1. Create an account and log in securely.
2. Upload an image and add a text prompt.
3. "Generate" a simulated result (no real AI used).
4. Experience occasional simulated API errors.
5. View their last 5 generations.

The app is built with Next.js, React, SQLite, and a small set of Node utilities.

## Stack

- **Frontend**: React + Next.js pages, basic CSS
- **Backend**: Next.js API routes
- **Database**: SQLite via `sqlite` + `sqlite3`
- **Auth**: Email + password with bcrypt hashing and JWTs
- **Tests**: Jest unit tests for auth helpers and generation simulation

## Requirements

- Node **>= 18** (required by Next.js 13 and Jest runtime)
- npm

## Getting started

```bash
npm install

# Initialize the SQLite schema
npm run migrate

# Development server
npm run dev

# Run tests
npm test

# Lint
npm run lint

# Production build
npm run build
```

## Configuration

Environment variables:

- `JWT_SECRET` (required in non-development environments)
  - Secret used to sign JWTs. In `NODE_ENV=development` the code falls back to an insecure default and logs a warning.
- `DB_FILE` (optional)
  - Overrides the path of the SQLite file (defaults to `data.sqlite`, or `data.test.sqlite` in tests).
- `SIMULATED_ERROR_RATE` (optional, `0.0`–`1.0`)
  - Fraction of calls that will fail with a simulated AI error. Defaults to `0.2`.
- `MAX_GENERATIONS` (optional, integer)
  - Max number of generations kept per user. Defaults to `5`.

## Architecture

### Auth

- Passwords are hashed with bcrypt and stored in a `users` table.
- JWTs are issued on registration and login and are currently stored in `localStorage` on the client.
  - For a real production system, JWTs should be stored in **HttpOnly cookies** instead of `localStorage` to mitigate XSS.
  - This choice is documented here and in code comments, as this app is intended as a demo.

### API routes & error handling

- Each API route uses a small helper `withMethods` to enforce allowed HTTP methods and provide a consistent 500 fallback.
- A reusable `withRateLimit` helper adds simple in-memory rate limiting for sensitive endpoints:
  - `/api/auth/register` (to protect against signup abuse)
  - `/api/auth/login` (to protect against brute-force attacks)
  - `/api/generate` (to avoid hammering the simulated generator)
- Errors are returned with a consistent shape:

  ```json
  { "error": "error_code", "message": "Human readable message" }
  ```

- The frontend uses a small `jsonRequest` helper to handle JSON responses and surface errors with both `code` and `message`.

### File uploads & simulation

- Uploads are handled with `formidable` in `/api/generate`.
- Server-side validation:
  - Required fields: `prompt`, `image`.
  - Max file size: 5MB.
  - Allowed MIME types: `image/jpeg`, `image/png`.
- Generated files are stored under `public/uploads/` with UUID-based names.
- A simulated generation function:
  - Occasionally throws a simulated upstream API error, controlled by `SIMULATED_ERROR_RATE`.
  - Keeps at most `MAX_GENERATIONS` per user, deleting older DB rows and their files.

### Health check

- `/api/health` returns a JSON object including:
  - Overall `ok` boolean
  - `db` status ("ok" or "error")
  - `storage` status ("ok" or "error")

This is useful for basic diagnostics when running the app locally or in a container.

### Frontend structure

- `components/Layout` provides a shared shell (header + footer).
- `components/StatusBanner` renders user-facing status messages.
- `components/Modal` is a reusable dialog component with basic accessibility attributes.
- `utils/api` centralizes JSON HTTP requests and error handling.
- `pages/index` orchestrates the main flows:
  - Auth (register / login)
  - Upload & generate
  - Recent generations list

### UX and accessibility touches

- Auth forms perform basic client-side validation:
  - Email must contain `@`.
  - Password must be at least 8 characters on registration.
- Upload/generate form:
  - Generate button is disabled until an image is chosen, a prompt is entered, and the user is logged in.
  - Server-side validation ensures image type and size.
- Modals include `role="dialog"` and `aria-modal="true"` and close on background click or `Esc`.
- History items are keyboard accessible (`role="button"`, `tabIndex`, and keyboard handlers).

### Trade-offs

- This project uses SQLite for simplicity; a production deployment would likely use a managed relational database.
- JWTs are kept in `localStorage` for brevity; in a real product, HttpOnly cookies or a session store would be preferable.
- Rate limiting is in-memory and per-process; a production system would use a shared store (Redis, etc.) for consistency across instances.

## Tests

Existing tests (under `__tests__/`):

- `auth.test.js` – auth helper functions (sign/verify JWT, DB-backed user rows)
- `generate.test.js` – simulateGeneration: success path and forced error path

Further work could include API route tests (using `node-mocks-http`) and end-to-end tests with Playwright or Cypress.
