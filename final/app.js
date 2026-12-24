require('dotenv').config();
const express = require('express');
const path = require('path');
const shopRoutes = require('./routes/shop');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', shopRoutes);

app.listen(PORT, () => console.log('Game Store running at http://localhost:' + PORT));
