require('dotenv').config();
const express = require('express');
const path = require('path');
const shopRoutes = require('./routes/shop');
const connectDB = require('./db');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', shopRoutes);

// Catch unknown URLs after all routes.
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page not found',
    message: 'The requested page could not be found.'
  });
});

// Express recognizes an error handler by its four parameters.
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).render('error', {
    title: 'Something went wrong',
    message: 'Please try again later.'
  });
});

async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log('Game Store running at http://localhost:' + PORT));
  } catch (error) {
    console.error('Could not connect to MongoDB. Check MONGO_URI and make sure the server is running.');
    process.exit(1);
  }
}

start();
