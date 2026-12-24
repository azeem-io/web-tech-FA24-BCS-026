# Web Technologies Lab Final — Game Store
- Name: Azeem Sarwar
- Registration: FA24-BCS-026
- N = 26; P = (26 % 5) + 8 = 9; S = (26 % 4) + 4 = 6; L = (26 % 6) + 2 = 4.
- AI tools: ChatGPT and GitHub Copilot.

## Setup
Use Node.js 20+.

```sh
cp .env.example .env
npm install
npm run seed
npm start
```
Open http://localhost:3000. Start your local MongoDB server first. Configure MONGO_URI, ADMIN_PASSWORD, SESSION_SECRET and optional PORT in .env (see .env.example). The app connects before starting. The seed resets the products collection and inserts exactly 9 games. The browser routes query MongoDB, so database edits are visible after refreshing.

Set ADMIN_PASSWORD to your own local demo password and SESSION_SECRET to a long random value. Never commit .env. The default session store is in memory for this local exam.

## Routes
- GET / — home page; q, category, sort (newest/price_asc/price_desc), page query parameters.
- GET /products/:id — product page.
- GET /admin/login — login form.
- POST /admin/login — verify the admin password and create a session.
- GET /admin/products — list every product and management actions (protected).
- GET /admin/products/new — create product form (protected).
- POST /admin/products — validate and create a product; redirect on success (protected).
- GET /admin/products/:id/edit — edit product form (protected).
- POST /admin/products/:id — validate and update a product (protected).
- POST /admin/products/:id/delete — delete an existing product (protected).
- POST /admin/logout — destroy the session and redirect to login.

The original Assignment 4 header, footer, product layout, CSS and images have been reused. Client-rendering code and the old PostgreSQL backend are not needed for the final.

## Changed files (Task 1)
- app.js, package.json, .env.example, seed.js, routes/shop.js, data/products.json
- views/index.ejs, views/product.ejs, views/partials/header.ejs, views/partials/footer.ejs
- Removed old server/ and client JavaScript/HTML pages; kept public/styles.css and public/images/.
- README.md

## Changed files (Task 2)
- db.js, models/Product.js, seed.js, data/products.json, app.js, README.md.

## Changed files (Task 3)
- routes/shop.js, app.js, views/index.ejs, views/product.ejs, views/error.ejs, public/styles.css, README.md.

## Changed files (Task 4)
- routes/shop.js, views/index.ejs, public/styles.css, README.md.

## Changed files (Task 5)
- app.js, package.json, .env.example, middleware/requireAdmin.js, routes/admin.js, views/admin/login.ejs, views/admin/products.ejs, views/partials/header.ejs, public/styles.css, README.md.

## Changed files (Task 6)
- app.js, routes/admin.js, views/admin/products.ejs, views/admin/product-form.ejs, public/styles.css, README.md.

## Local setup (Windows PowerShell)
From the repository root, enter final/:

```powershell
cd final
Copy-Item .env.example .env
notepad .env
npm install
npm run seed
npm start
```

Set a real local admin password and a long random session secret (the example values are placeholders). For the live check, keep MongoDB running locally and use the dedicated application database. Run the seed only when you want to reset its products collection.

## Verification checklist for the exam
- Home page has six product cards on page 1, three on page 2, and prices with two decimals. The featured section is separate from the paginated list.
- Product detail shows description, category and in/out-of-stock.
- Try /products/abc, /products/000000000000000000000000 and /not-a-page; all should be styled HTTP 404.
- Empty the dedicated products collection to check the empty state, then run npm run seed again.
- Search for a partial game name, search for an opening parenthesis, select a category, change sort order, and test page=0, page=-1, page=bad and page=999.
- Test /admin/products before logging in; it should redirect with Please log in first.
- Test incorrect password (401), correct password, HttpOnly session cookie, admin list and logout.
- Create, edit and delete a temporary product. Submit invalid name, price, category and stock; show HTTP 422, all errors and retained inputs.
- Create a product with the literal name `<script>alert(1)</script>` and valid price/category/stock. Check the admin table, home page search results, and product details; the title must display literally and no alert should appear. Screenshot it, then delete the test product.
- Use MongoDB Compass or mongosh to show the nine products. Change a game's price directly in MongoDB and reload the web page.

## PDF submission (create after live verification)
Place FA24-BCS-026-final.pdf directly in final/. Include name and roll number first, then real browser screenshots for Tasks 1–6, including error pages, XSS, and MongoDB products collection, then the code changed for each task as text. Use the individual commits to identify code changes. No screenshots have been fabricated.

## Live viva
Understand app.js middleware order, routes/shop.js (Product.find, filter/sort/skip/limit), models/Product.js, db.js, seed.js, session middleware and routes/admin.js. The two values PAGE_SIZE and LOW_STOCK are in routes/shop.js; changing either is a simple manual demo. User-entered values are printed with escaped EJS tags. Unescaped EJS tags are used only to include trusted partial templates.

## Full file change list compared with baseline
- Added: `.env.example`
- Added: `.gitignore`
- Modified: `README.md`
- Added: `app.js`
- Added: `data/products.json`
- Added: `db.js`
- Added: `middleware/requireAdmin.js`
- Added: `models/Product.js`
- Added: `package.json`
- Removed: `public/account.js`
- Removed: `public/auth-page.js`
- Removed: `public/cart.html`
- Removed: `public/cart.js`
- Removed: `public/catalog.js`
- Removed: `public/checkout.html`
- Removed: `public/checkout.js`
- Removed: `public/index.html`
- Removed: `public/login.html`
- Removed: `public/product.html`
- Removed: `public/register.html`
- Removed: `public/store.js`
- Modified: `public/styles.css`
- Added: `routes/admin.js`
- Added: `routes/shop.js`
- Added: `seed.js`
- Removed: `server/.env.example`
- Removed: `server/app.js`
- Removed: `server/auth.js`
- Removed: `server/compose.yaml`
- Removed: `server/db.js`
- Removed: `server/db/schema.sql`
- Removed: `server/db/seed-products.js`
- Removed: `server/init`
- Removed: `server/package-lock.json`
- Removed: `server/package.json`
- Removed: `server/server.js`
- Removed: `server/setup-db.js`
- Removed: `server/test/api.test.js`
- Removed: `server/validation.js`
- Added: `views/admin/login.ejs`
- Added: `views/admin/product-form.ejs`
- Added: `views/admin/products.ejs`
- Added: `views/error.ejs`
- Added: `views/index.ejs`
- Added: `views/partials/footer.ejs`
- Added: `views/partials/header.ejs`
- Added: `views/product.ejs`
