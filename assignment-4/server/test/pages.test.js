// Test real Express/EJS page responses without connecting to PostgreSQL.
const test = require('node:test');
const assert = require('node:assert/strict');
const catalogue = require('../db/seed-products');
const rows = catalogue.map(({ price, ...product }) => ({
  ...product, price_cents: Math.round(price * 100)
}));

// Only the database is mocked; Express and EJS are the real installed packages.
const dbFile = require.resolve('../db');
require.cache[dbFile] = { id: dbFile, filename: dbFile, loaded: true, exports: {
  async query(sql, params = []) {
    if (sql.includes('coursework.products')) {
      return { rows: params.length ? rows.filter(row => row.id === params[0]) : rows };
    }
    throw new Error('Unexpected query in page test');
  }
} };
const app = require('../app');

test('Express serves Assignment 4 layouts and JSON API', async t => {
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  async function page(path, status = 200) {
    const response = await fetch(base + path);
    assert.equal(response.status, status, path);
    assert.match(response.headers.get('content-type'), /text\/html/);
    return response.text();
  }
  try {
    const home = await page('/');
    assert.match(home, /Cyberpunk 2077/);
    assert.equal((home.match(/<article class="game">/g) || []).length, 8);
    assert.match(home, /href="\/styles.css"/);
    assert.equal(await page('/index.html'), home);
    const product = await page('/products/cyberpunk');
    assert.match(product, /Cyberpunk 2077/);
    assert.match(product, /\$31\.99/);
    assert.match(product, /id="buy-form"/);
    assert.equal(await page('/product.html?id=cyberpunk'), product);
    for (const [route, marker] of [
      ['/cart', 'cart-content'], ['/checkout', 'checkout-form'],
      ['/login', 'account-form'], ['/register', 'account-form']
    ]) {
      const html = await page(route);
      assert.match(html, new RegExp(marker));
      assert.match(html, /GAME<br>STORE/);
      assert.equal(await page(route + '.html'), html);
    }
    assert.match(await page('/products/unknown', 404), /Game not found/);
    assert.match(await page('/unknown', 404), /Page not found/);
    const products = await fetch(base + '/api/products');
    assert.equal(products.status, 200);
    assert.equal((await products.json()).length, 8);
    const css = await fetch(base + '/styles.css');
    assert.equal(css.status, 200);
    assert.match(css.headers.get('content-type'), /text\/css/);

    // User input from the database must not be inserted as executable markup.
    rows.push({ id: 'xss-test', name: '<script>alert(1)</script>', description: '<img src=x onerror=alert(1)>',
      genre: 'Action', image: 'images/cyberpunk.webp', price_cents: 100 });
    const escaped = await page('/products/xss-test');
    assert.match(escaped, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(escaped, /<script>alert\(1\)<\/script>/);
    assert.doesNotMatch(escaped, /<img src=x onerror=alert\(1\)>/);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
