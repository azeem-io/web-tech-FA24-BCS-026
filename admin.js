const express = require('express');
const requireAdmin = require('../middleware/requireAdmin');
const router = express.Router();

router.get('/login', (req, res) => {
  res.render('admin/login', { error: '' });
});

router.post('/login', (req, res, next) => {
  if (req.body.password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).render('admin/login', { error: 'Incorrect password' });
  }
  // Regenerate the session ID on login to avoid session fixation.
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.isAdmin = true;
    req.session.save(error => {
      if (error) return next(error);
      res.redirect('/admin/products');
    });
  });
});

// Every route below this line requires an admin session.
router.use(requireAdmin);

router.get('/products', (req, res) => {
  res.render('admin/products');
});

router.post('/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('connect.sid', { path: '/' });
    res.redirect('/admin/login');
  });
});

module.exports = router;
