# Web Technologies Lab Final — Game Store
- Name: Azeem Sarwar
- Registration: FA24-BCS-026
- N = 26; P = (26 % 5) + 8 = 9; S = (26 % 4) + 4 = 6; L = (26 % 6) + 2 = 4.
- AI tool: ChatGPT.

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
- GET /admin/products — protected admin page.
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
