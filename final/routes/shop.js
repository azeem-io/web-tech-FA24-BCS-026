const express = require('express');
const products = require('../data/products.json');
const router = express.Router();

// Temporary catalogue for Task 1; Task 3 replaces it with MongoDB queries.
router.get('/', (req, res) => {
  res.render('index', { products, featured: products[0] });
});

router.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).send('Product not found');
  res.render('product', { product });
});

module.exports = router;
