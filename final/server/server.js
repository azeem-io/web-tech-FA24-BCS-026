const pool = require('./db');
const app = require('./app');
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '127.0.0.1';

async function start() {
  await pool.query('SELECT 1 FROM coursework.products LIMIT 1');
  const server = app.listen(port, host, () => {
    console.log(`Assignment 4 running at http://${host}:${port}`);
  });
  const stop = () => server.close(() => pool.end());
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}
start().catch(error => {
  console.error('Startup failed. Check server/.env and run npm run db:setup.', error.code || error.name);
  process.exitCode = 1;
  pool.end();
});
