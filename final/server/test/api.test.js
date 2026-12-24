// Run only against a disposable test database after npm run db:setup.
const test = require('node:test');
const assert = require('node:assert/strict');
if (process.env.ALLOW_TEST_WRITES !== 'true') {
  throw new Error('Use a disposable database and set ALLOW_TEST_WRITES=true to run integration tests.');
}
const app = require('../app');
const pool = require('../db');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('node:crypto');

test('API, accounts, sessions and order integrity', async t => {
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const users = [];
  const email = `coursework-test-${randomUUID()}@example.com`;
  const password = 'CourseworkTest123!';
  let cookie;
  let user;
  const contact = { name: 'Test Student', email, phone: '0300-1234567', address: '123 Test Road, Lahore' };
  async function request(path, method = 'GET', body, session = cookie, headers = {}) {
    const response = await fetch(base + path, {
      method, headers: { 'Content-Type': 'application/json', ...(session ? { Cookie: session } : {}), ...headers },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    return { response, data: await response.json() };
  }
  try {
    await t.test('database products, product detail and missing endpoints', async () => {
      const { response, data } = await request('/api/products');
      assert.equal(response.status, 200);
      assert.equal(data.length, 8);
      const single = await request('/api/products/cyberpunk');
      assert.equal(single.data.price, 31.99);
      assert.equal((await request('/api/products/missing')).response.status, 404);
      assert.equal((await request('/api/products/%27%20OR%201%3D1--')).response.status, 404);
      assert.equal((await request('/api/missing')).response.status, 404);
      assert.equal((await request('/api/auth/me')).data.user, null);
    });
    await t.test('anonymous orders and invalid registration are rejected', async () => {
      assert.equal((await request('/api/orders', 'POST', {})).response.status, 401);
      assert.equal((await request('/api/auth/register', 'POST', { name: 'Test', email, password: 'short' })).response.status, 400);
      assert.equal((await request('/api/auth/register', 'POST', { name: 'Test', email, password: '界'.repeat(25) })).response.status, 400);
    });
    await t.test('registration hashes the password and starts a cookie session', async () => {
      const result = await request('/api/auth/register', 'POST', { name: contact.name, email, password });
      assert.equal(result.response.status, 201);
      user = result.data.user;
      users.push(user.id);
      assert.equal(user.password_hash, undefined);
      const setCookie = result.response.headers.get('set-cookie');
      assert.match(setCookie, /HttpOnly/i);
      assert.match(setCookie, /SameSite=Strict/i);
      cookie = setCookie.split(';')[0];
      assert.equal((await request('/api/auth/me')).data.user.id, user.id);
      const saved = await pool.query('SELECT password_hash FROM coursework.users WHERE id = $1', [user.id]);
      assert.notEqual(saved.rows[0].password_hash, password);
      assert.ok(await bcrypt.compare(password, saved.rows[0].password_hash));
      const duplicate = await request('/api/auth/register', 'POST', { name: 'Other', email: email.toUpperCase(), password });
      assert.equal(duplicate.response.status, 409);
    });
    await t.test('origin and content-type checks reject unwanted writes', async () => {
      const crossOrigin = await request('/api/orders', 'POST', {}, cookie, { Origin: 'https://other.example' });
      assert.equal(crossOrigin.response.status, 403);
      const wrongType = await fetch(base + '/api/orders', { method: 'POST', headers: { 'Content-Type': 'text/plain', Cookie: cookie }, body: '{}' });
      assert.equal(wrongType.status, 415);
      const malformed = await fetch(base + '/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: '{bad' });
      assert.equal(malformed.status, 400);
    });
    await t.test('invalid carts do not create orders', async () => {
      for (const items of [[], [{ id: 'cyberpunk', quantity: 0 }], [{ id: 'cyberpunk', quantity: 1.5 }],
        [{ id: 'missing', quantity: 1 }], [{ id: 'cyberpunk', quantity: 1 }, { id: 'cyberpunk', quantity: 1 }]]) {
        assert.equal((await request('/api/orders', 'POST', { ...contact, items })).response.status, 400);
      }
      const result = await pool.query('SELECT count(*)::int AS count FROM coursework.orders WHERE user_id = $1', [user.id]);
      assert.equal(result.rows[0].count, 0);
    });
    await t.test('orders use server prices and authenticated identity, with saved line items', async () => {
      const result = await request('/api/orders', 'POST', { ...contact,
        userId: randomUUID(), total: 0.01,
        items: [{ id: 'cyberpunk', quantity: 2, price: 0.01 }, { id: 'ghostwire', quantity: 1 }] });
      assert.equal(result.response.status, 201);
      assert.equal(result.data.total, 78.97);
      const order = await pool.query('SELECT user_id, total_cents FROM coursework.orders WHERE id = $1', [result.data.id]);
      assert.equal(order.rows[0].user_id, user.id);
      assert.equal(order.rows[0].total_cents, 7897);
      const lines = await pool.query('SELECT quantity, unit_price_cents FROM coursework.order_items WHERE order_id = $1', [result.data.id]);
      assert.equal(lines.rows.length, 2);
      assert.equal(lines.rows.reduce((sum, line) => sum + line.quantity * line.unit_price_cents, 0), 7897);
    });
    await t.test('logout invalidates the token and login restores account access', async () => {
      assert.equal((await request('/api/auth/logout', 'POST', {})).response.status, 200);
      assert.equal((await request('/api/auth/me')).data.user, null);
      assert.equal((await request('/api/orders', 'POST', {})).response.status, 401);
      assert.equal((await request('/api/auth/login', 'POST', { email, password: 'WrongPassword123!' })).response.status, 401);
      const login = await request('/api/auth/login', 'POST', { email: email.toUpperCase(), password });
      assert.equal(login.response.status, 200);
      cookie = login.response.headers.get('set-cookie').split(';')[0];
      assert.equal((await request('/api/auth/me')).data.user.id, user.id);
    });
    await t.test('server and secret configuration files are not public', async () => {
      for (const path of ['/server/.env', '/.env', '/server/app.js']) assert.equal((await fetch(base + path)).status, 404);
    });
  } finally {
    if (users.length) {
      await pool.query('DELETE FROM coursework.orders WHERE user_id = ANY($1::uuid[])', [users]);
      await pool.query('DELETE FROM coursework.users WHERE id = ANY($1::uuid[])', [users]);
    }
    await new Promise(resolve => server.close(resolve));
    await pool.end();
  }
});
