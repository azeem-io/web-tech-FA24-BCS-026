require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const flash = require('connect-flash');
const shopRoutes = require('./routes/shop');
const adminRoutes = require('./routes/admin');
const connectDB = require('./db');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Defaults also allow the error page to render if early middleware fails.
app.locals.isAdmin = false;
app.locals.onAdminPage = false;
app.locals.flashErrors = [];
app.locals.flashMessages = [];

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

if (!process.env.SESSION_SECRET || !process.env.ADMIN_PASSWORD) {
  console.error('Set SESSION_SECRET and ADMIN_PASSWORD in .env.');
  process.exit(1);
}

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' }
}));
app.use(flash());

// Values shared by all EJS pages; flash messages are read only once.
app.use((req, res, next) => {
  res.locals.isAdmin = Boolean(req.session.isAdmin);
  res.locals.onAdminPage = req.path === '/admin' || req.path.startsWith('/admin/');
  res.locals.flashErrors = req.flash('error');
  res.locals.flashMessages = req.flash('success');
  next();
});

app.use('/', shopRoutes);
app.use('/admin', adminRoutes);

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
