const fs = require('node:fs');
const path = require('node:path');
const pool = require('./db');
const products = require('./db/seed-products');

async function setup() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(fs.readFileSync(path.join(__dirname, 'db/schema.sql'), 'utf8'));
    for (const product of products) {
      await client.query(`INSERT INTO coursework.products
        (id, name, image, genre, description, price_cents)
        VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
      [product.id, product.name, product.image, product.genre,
        product.description, Math.round(product.price * 100)]);
    }
    await client.query('COMMIT');
    console.log('Coursework tables ready; eight sample products seeded. Existing records were kept.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
setup().catch(error => {
  console.error('Database setup failed:', error.code || error.name);
  process.exitCode = 1;
}).finally(() => pool.end());
