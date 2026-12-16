const express = require('express');
const path = require('node:path');

const app = express();
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '127.0.0.1';

// A database is optional for Lab 4; these products live in server memory.
const products = [
  { id: 1, name: 'Cyberpunk 2077: Ultimate Edition', genre: 'RPG', price: 31.99 },
  { id: 2, name: 'Ghostwire: Tokyo', genre: 'Action', price: 14.99 },
  { id: 3, name: 'The Elder Scrolls IV: Oblivion', genre: 'RPG', price: 4.99 },
  { id: 4, name: 'OCTOPATH TRAVELER', genre: 'RPG', price: 59.99 },
  { id: 5, name: 'The Witcher: Enhanced Edition', genre: 'RPG', price: 1.49 }
];

app.set('json spaces', 2);

// The lab's single API endpoint.
app.get('/api/products', (req, res) => {
  res.status(200).json(products);
});

// Only public files are served; server code stays outside this directory.
app.use(express.static(path.join(__dirname, 'public')));

app.listen(port, host, () => {
  console.log(`Lab 4 running at http://${host}:${port}`);
});
