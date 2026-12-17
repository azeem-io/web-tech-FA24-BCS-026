const path = require('node:path');
const fs = require('node:fs');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });
const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('Set DATABASE_URL in server/.env before starting the server.');
}

// Configure TLS here rather than in URL query parameters, so CA settings survive.
const url = new URL(process.env.DATABASE_URL);
for (const key of ['sslmode', 'sslcert', 'sslkey', 'sslrootcert']) url.searchParams.delete(key);
const ssl = process.env.DATABASE_SSL === 'false' ? false : {
  rejectUnauthorized: true,
  ...(process.env.DATABASE_CA_FILE ? {
    ca: fs.readFileSync(path.resolve(__dirname, process.env.DATABASE_CA_FILE), 'utf8')
  } : {})
};
const pool = new Pool({
  connectionString: url.toString(), ssl, max: 5,
  connectionTimeoutMillis: 10000, idleTimeoutMillis: 30000
});
pool.on('error', () => console.error('An idle database connection failed.'));
module.exports = pool;
