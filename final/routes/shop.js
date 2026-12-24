const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const router = express.Router();

router.get('/', async (req, res) => {
  const products = await Product.find();
  res.render('index', { products, featured: products[0] });
});

function productNotFound(res) {
  return res.status(404).render('error', {
    title: 'Product not found',
    message: 'The requested product could not be found.'
  });
}

router.get('/products/:id', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return productNotFound(res);
  const product = await Product.findById(req.params.id);
  if (!product) return productNotFound(res);
  res.render('product', { product });
});

module.exports = router;
