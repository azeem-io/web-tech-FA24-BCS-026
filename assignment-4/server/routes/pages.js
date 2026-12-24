// Page routes render the Assignment 4 layouts on the server with EJS.
const express = require('express');
const pool = require('../db');
const router = express.Router();

const productFields = 'id, name, image, genre, description, price_cents';
const toProduct = row => ({ ...row, price: row.price_cents / 100 });

// The existing catalogue holds image paths such as images/cyberpunk.webp.
const imagePath = image => '/' + String(image).replace(/^\/+/, '');

router.get(['/', '/index.html'], async (req, res) => {
  const result = await pool.query('SELECT ' + productFields + ' FROM coursework.products ORDER BY id');
  const products = result.rows.map(toProduct);
  const featured = products.find(product => product.id === 'cyberpunk') || products[0];
  res.render('index', { title: 'Games', pageScript: 'catalog.js', products, featured, imagePath });
});

async function showProduct(req, res, id) {
  if (typeof id !== 'string' || !id || id.length > 80) {
    return res.status(404).render('error', {
      title: 'Game not found', pageScript: null, message: 'The requested game could not be found.'
    });
  }
  const result = await pool.query(
    'SELECT ' + productFields + ' FROM coursework.products WHERE id = $1', [id]
  );
  if (!result.rows.length) {
    return res.status(404).render('error', {
      title: 'Game not found', pageScript: null, message: 'The requested game could not be found.'
    });
  }
  const product = toProduct(result.rows[0]);
  res.render('product', { title: product.name, pageScript: 'catalog.js', product, imagePath });
}

router.get('/products/:id', (req, res) => showProduct(req, res, req.params.id));
// Preserve old links/bookmarks such as /product.html?id=cyberpunk.
router.get(['/product', '/product.html'], (req, res) => showProduct(req, res, req.query.id || 'cyberpunk'));

router.get(['/cart', '/cart.html'], (req, res) => {
  res.render('cart', { title: 'Your cart', pageScript: 'cart.js' });
});
router.get(['/checkout', '/checkout.html'], (req, res) => {
  res.render('checkout', { title: 'Checkout', pageScript: 'checkout.js' });
});
router.get(['/login', '/login.html'], (req, res) => {
  res.render('login', { title: 'Log in', pageScript: 'auth-page.js' });
});
router.get(['/register', '/register.html'], (req, res) => {
  res.render('register', { title: 'Create an account', pageScript: 'auth-page.js' });
});

module.exports = router;
