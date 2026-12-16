# Lab 4 — Your First API Endpoint

Name: Azeem Sarwar  
Roll number: FA24-BCS-026

A minimal Express server with one API endpoint and a plain HTML page that fetches it.

## Run

Install Node.js 18 or newer. From this folder:

```sh
npm ci
npm start
```

Open http://localhost:3000/. Click **View JSON response** to inspect the API directly.

If port 3000 is in use, choose another port (Linux/macOS):

```sh
PORT=8766 npm start
```

Then open http://localhost:8766/. The HTML page must be opened through this Express server, not directly with `file://` or the Python server used for earlier assignments.

## How it works

1. The browser requests the HTML, CSS and JavaScript from Express's `public/` directory.
2. `public/script.js` calls `fetch('/api/products')` when the page loads.
3. The route in `server.js` returns a hardcoded array of five products with HTTP status **200** and JSON content type.
4. The page creates elements for each product's name, genre and price. A failed request displays an error and a retry button.

Only one API route is defined: `GET /api/products`. Static file middleware serves the page and assets. Unknown routes return 404. The database is optional for this lab, so none is used.

Example request:

```sh
curl -i http://localhost:3000/api/products
```

Each product contains `id`, `name`, `genre` and `price`. Prices are sample USD values.

## Files

- `server.js`: Express server, hardcoded products and the API route.
- `public/index.html`: the fetching page.
- `public/script.js`: fetch, rendering, error feedback and retry.
- `public/styles.css`: responsive presentation.
- `package.json` and `package-lock.json`: run command and pinned dependencies.
- `screenshots/`: the page running in Chrome and the raw JSON response.
- `Lab4_AzeemSarwar_FA24-BCS-026.pdf`: task statement, screenshots and readable source code.

The server binds to localhost by default. `HOST` and `PORT` can override the bind address and port if needed. Only `public/` is exposed as static files; server source and dependencies are not served.

Task source: https://usmanlive.com/fa26-web-tech-course/
Express references: https://expressjs.com/en/starter/hello-world/ and https://expressjs.com/en/starter/static-files/

AI assistance: OpenAI Codex (ChatGPT).

## Verification

- API returns status 200, JSON content type, five products and unique IDs.
- HTML, CSS and JavaScript return 200; unknown paths, POST requests to the API and requests for server source return 404.
- All five rendered names and prices match the API response.
- Desktop (1100px), tablet (768px) and phone (375px) layouts fit without horizontal overflow.
- A simulated failed request displays an error; the retry button loads the real products again.
- Chrome reported no console errors or warnings during the page checks.
