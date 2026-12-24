const express = require('express');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const { rateLimit } = require('express-rate-limit');
const pool = require('./db');
const auth = require('./auth');
const { clean, patterns, contact, passwordValid } = require('./validation');
const pages = require('./routes/pages');
const app = express();

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

// Custom middleware: log request metadata, never passwords or contact details.
app.use((req, res, next) => {
  const requestPath = req.path;
  res.on('finish', () => console.log(`${req.method} ${requestPath} ${res.statusCode}`));
  next();
});
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.get('origin');
    const expected = process.env.APP_ORIGIN || 'http://localhost:3000';
    if ((origin && origin !== expected) || req.get('sec-fetch-site') === 'cross-site') {
      return res.status(403).json({ error: 'Use the store page to send this request.' });
    }
    if (!req.is('application/json')) {
      return res.status(415).json({ error: 'Send application/json.' });
    }
  }
  next();
});

const productFields = 'id, name, image, genre, description, price_cents';
const toProduct = row => {
  const { price_cents, ...product } = row;
  return { ...product, price: price_cents / 100 };
};

app.get('/api/products', async (req, res) => {
  const result = await pool.query(`SELECT ${productFields} FROM coursework.products ORDER BY id`);
  res.status(200).json(result.rows.map(toProduct));
});
app.get('/api/products/:id', async (req, res) => {
  const result = await pool.query(`SELECT ${productFields} FROM coursework.products WHERE id = $1`, [req.params.id]);
  if (!result.rows.length) return res.status(404).json({ error: 'Game not found.' });
  res.status(200).json(toProduct(result.rows[0]));
});

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Too many account attempts. Please try again in 15 minutes.' }
});
app.post('/api/auth/register', loginLimit, async (req, res) => {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (!patterns.name.test(name) || !patterns.email.test(email) || email.length > 254 || !passwordValid(password)) {
    return res.status(400).json({ error: 'Enter a name, valid email, and a password of at least 8 characters (maximum 72 UTF-8 bytes).' });
  }
  const hash = await bcrypt.hash(password, 12);
  try {
    const result = await pool.query(`INSERT INTO coursework.users (name, email, password_hash)
      VALUES ($1, $2, $3) RETURNING id, name, email`, [name, email, hash]);
    await auth.startSession(req, res, result.rows[0].id);
    res.status(201).json({ user: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'This email is already registered. Please log in.' });
    throw error;
  }
});
app.post('/api/auth/login', loginLimit, async (req, res) => {
  const email = clean(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (!patterns.email.test(email) || !passwordValid(password)) {
    return res.status(400).json({ error: 'Enter a valid email and password.' });
  }
  const result = await pool.query('SELECT id, name, email, password_hash FROM coursework.users WHERE email = $1', [email]);
  const user = result.rows[0];
  if (!user || !await bcrypt.compare(password, user.password_hash)) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  await auth.startSession(req, res, user.id);
  res.status(200).json({ user: { id: user.id, name: user.name, email: user.email } });
});
app.get('/api/auth/me', async (req, res) => {
  res.status(200).json({ user: await auth.sessionUser(req) });
});
app.post('/api/auth/logout', auth.logout);

app.post('/api/orders', auth.requireAuth, async (req, res) => {
  const { fields, invalid } = contact(req.body);
  const items = req.body?.items;
  if (invalid.length) return res.status(400).json({ error: `Check these fields: ${invalid.join(', ')}.` });
  if (!Array.isArray(items) || items.length < 1 || items.length > 100 || items.some(item =>
    !item || typeof item.id !== 'string' || item.id.length > 80
    || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)) {
    return res.status(400).json({ error: 'Send a non-empty cart with whole-number quantities from 1 to 99.' });
  }
  const ids = items.map(item => item.id);
  if (new Set(ids).size !== ids.length) return res.status(400).json({ error: 'Combine duplicate products before ordering.' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(`SELECT id, name, price_cents FROM coursework.products
      WHERE id = ANY($1::text[]) FOR SHARE`, [ids]);
    if (result.rows.length !== items.length) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'One or more games are no longer available.' });
    }
    // Ignore any client-supplied price, total or user ID.
    const lines = items.map(item => ({ ...result.rows.find(product => product.id === item.id), quantity: item.quantity }));
    const total = lines.reduce((sum, item) => sum + item.price_cents * item.quantity, 0);
    const order = await client.query(`INSERT INTO coursework.orders
      (user_id, name, email, phone, address, total_cents)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, created_at`,
    [req.user.id, fields.name, fields.email, fields.phone, fields.address, total]);
    for (const item of lines) {
      await client.query(`INSERT INTO coursework.order_items
        (order_id, product_id, product_name, quantity, unit_price_cents)
        VALUES ($1, $2, $3, $4, $5)`,
      [order.rows[0].id, item.id, item.name, item.quantity, item.price_cents]);
    }
    await client.query('COMMIT');
    res.status(201).json({ id: order.rows[0].id, total: total / 100, createdAt: order.rows[0].created_at });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API endpoint not found.' }));
// Page routes run before static middleware, so even legacy .html URLs use EJS.
app.use('/', pages);
app.use(express.static(path.join(__dirname, '../public'), { index: false }));
app.use((req, res) => res.status(404).render('error', {
  title: 'Page not found', pageScript: null, message: 'The requested page could not be found.'
}));
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large.' });
  console.error('Request failed:', error.code || error.name);
  if (res.headersSent) return next(error);
  if (req.path.startsWith('/api/')) return res.status(500).json({ error: 'The server could not complete this request. Please try again.' });
  res.status(500).render('error', {
    title: 'Something went wrong', pageScript: null, message: 'Please try again later.'
  });
});
module.exports = app;
