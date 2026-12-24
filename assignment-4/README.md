# Assignment 4 — API, Database and Login

Name: Azeem Sarwar  
Roll number: FA24-BCS-026

Same reference site as Assignment 2: GOG, https://www.gog.com/en/.
The Assignment 3 store now uses Express server-rendered EJS layouts and an Express REST API backed by PostgreSQL.
PostgreSQL runs locally. Registration, password hashing, sessions and order creation are implemented by this server; no cloud account is needed.

## Setup

Requirements: Node.js 20 or newer, plus Docker with Compose or Podman. The included container runs ordinary PostgreSQL 17 and saves its data in a persistent volume.

```sh
cd assignment-4/server
npm ci
cp .env.example .env
docker compose up -d --wait
npm run db:setup
npm start
```

Open http://localhost:3000. Setup creates five tables and inserts eight sample games; existing products, users and orders are retained on subsequent runs. The sample password is for this localhost-only coursework database. If changing it before first startup, update both `POSTGRES_PASSWORD` and `DATABASE_URL` in `.env`.

With Podman instead of Docker Compose, start the same database using:

```sh
podman run -d --name coursework-assignment4-db \
  --env-file .env -e POSTGRES_USER=coursework -e POSTGRES_DB=coursework \
  -p 127.0.0.1:5433:5432 \
  -v coursework-assignment4-data:/var/lib/postgresql/data \
  docker.io/library/postgres:17-alpine
podman exec coursework-assignment4-db pg_isready -U coursework -d coursework
```

Wait until `pg_isready` reports accepting connections, then run `npm run db:setup` and `npm start`. On later runs, use `podman start coursework-assignment4-db`. Stop with `podman stop coursework-assignment4-db`, or `docker compose stop` for Compose. Data survives container restarts; do not delete the named volume unless intentionally resetting the database. Changing the environment password does not change an already initialized database's password.

If PostgreSQL is already installed, create an empty database and set `DATABASE_URL` to its connection string instead. Its user must be able to create and own the `coursework` schema and tables. Keep `DATABASE_SSL=false` for the bundled local container; remote databases can use verified TLS with `DATABASE_SSL=true` and an optional `DATABASE_CA_FILE`.

For a different port or reverse proxy, set `PORT` and `APP_ORIGIN` to match the browser URL. Use `COOKIE_SECURE=true` with HTTPS. The default is localhost HTTP. `HOST` defaults to `127.0.0.1`.

Do not open HTML files directly or through a static Python server. Express renders every page from its EJS template and serves the static CSS, images and browser scripts.

## User flow

1. Browse games or open a product's details, then add items to the cart.
2. Register an account or log in. Registration also starts a session.
3. Open the cart, adjust quantities, and continue to checkout.
4. Enter contact/billing details and place the order. The server saves it and its line items, returns an order ID and total, and the page clears the cart.
5. Log out to invalidate the server session.

Orders are coursework records. No payment is collected or game licence delivered.

## API

| Method | Endpoint | Result |
| --- | --- | --- |
| GET | `/api/products` | Products loaded from PostgreSQL; 200 |
| GET | `/api/products/:id` | One product; 200 or 404 |
| POST | `/api/auth/register` | Create account and session; 201 |
| POST | `/api/auth/login` | Verify password and create session; 200 |
| GET | `/api/auth/me` | Current user or null; 200 |
| POST | `/api/auth/logout` | Delete the session and clear its cookie; 200 |
| POST | `/api/orders` | Create an order for the logged-in user; 201, or 401 without authentication |

POST requests use `Content-Type: application/json`. Registration accepts `name`, `email`, `password`; login accepts `email`, `password`. Order creation accepts `name`, `email`, `phone`, `address`, and `items`, such as `[{"id":"cyberpunk","quantity":2}]`.

Invalid data returns 400; duplicate email 409; wrong credentials 401; cross-origin writes 403; wrong content type 415; too many account attempts 429. Unknown API endpoints return 404.

## Implementation

- `server/app.js`: routes, request logger, origin checks, input validation, rate limiting and error handling.
- `server/auth.js`: random session tokens in HTTP-only, SameSite cookies; only token hashes are stored in PostgreSQL; sessions expire after seven days.
- `server/db.js`: a small `pg` connection pool with TLS verification.
- `server/db/schema.sql`: products, users, sessions, orders and order items, with constraints and foreign-key indexes.
- `server/setup-db.js` and `server/db/seed-products.js`: repeatable database setup and initial catalogue data.
- `server/validation.js`: server-side contact and password validation.
- `server/routes/pages.js`: Express GET page routes and SQL queries for server-rendered catalogue and game details.
- `server/views/`: EJS page templates and shared header/footer partials using the original layout.
- `public/`: original CSS, image assets and browser scripts for the cart, account and checkout interactions.

Passwords are hashed with bcrypt (cost 12). SQL uses parameters. Order prices and the user ID come from the database/session, ignoring client-supplied totals or identity. Order headers and line items are saved together in a transaction. Client-side validation improves feedback, while the server validates every submitted order again.

The browser stores only the cart in localStorage. Database credentials stay in the ignored server `.env`, outside the public directory. The private `coursework` schema has RLS enabled; its owner is the backend database role. Other database roles have no schema access or policies. Only Express talks to PostgreSQL.

Task source: https://usmanlive.com/fa26-web-tech-course/

AI assistance: OpenAI Codex (ChatGPT).

## Tests

Use a disposable test database, set its connection in the environment, and run `npm run db:setup` first. Then run:

```sh
ALLOW_TEST_WRITES=true npm test
```

The integration suite creates temporary accounts/orders and removes its own test records afterward. It checks product responses, password hashing, session creation/logout, protected orders, input errors, server-calculated prices and saved line items. Do not point the test suite at a production database.

## Express page layouts and routes

The server reads product data from PostgreSQL, then renders EJS on the server with `res.render()`. Shared header and footer partials keep the original appearance consistent.

| Method | Route | EJS view |
|---|---|---|
| GET | `/` | index.ejs (catalogue from database) |
| GET | `/products/:id` | product.ejs (one game from database) |
| GET | `/cart` | cart.ejs |
| GET | `/checkout` | checkout.ejs |
| GET | `/login` | login.ejs |
| GET | `/register` | register.ejs |

Old URLs such as `/index.html`, `/product.html?id=cyberpunk`, and `/cart.html` still render their matching EJS page. The page router is mounted before static middleware; only CSS, images and browser JavaScript need to be served statically. API routes, PostgreSQL sessions and order handling remain unchanged. The browser still maintains the cart in localStorage and uses the existing API; the catalogue and product HTML are rendered by Express before any browser JavaScript runs.

Use the existing PostgreSQL setup instructions above. Install dependencies from `assignment-4/server` using `npm ci`.

Page-route test using a mocked database (no local PostgreSQL needed):

```sh
npm run test:pages
```

This checks actual Express/EJS HTTP responses, routes, page layouts, legacy URLs, escaped product text, CSS delivery and the product JSON API. The original disposable PostgreSQL integration test remains available.

This update applies to Assignment 4 only; the separate Lab Final project is not part of these changes.
