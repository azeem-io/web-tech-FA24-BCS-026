const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const router = express.Router();

// Personal values: N = 26; S = 6; L = 4.
const PAGE_SIZE = 6;
const LOW_STOCK = 4;

function escapeRegex(text) {
  return text.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
}

router.get('/', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category : '';
  let sort = req.query.sort;
  if (!['price_asc', 'price_desc', 'newest'].includes(sort)) sort = 'newest';

  const filter = {};
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (category) filter.category = category;

  let sortOrder = { createdAt: -1, _id: -1 };
  if (sort === 'price_asc') sortOrder = { price: 1, _id: 1 };
  if (sort === 'price_desc') sortOrder = { price: -1, _id: 1 };

  const total = await Product.countDocuments(filter);
  const totalProducts = await Product.countDocuments();
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const requested = typeof req.query.page === 'string' ? Number(req.query.page) : 1;
  const page = Number.isInteger(requested) ? Math.min(Math.max(requested, 1), totalPages) : 1;

  const products = await Product.find(filter)
    .sort(sortOrder)
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE);

  const categories = await Product.distinct('category');
  const pageLink = n => '/?' + new URLSearchParams({ q, category, sort, page: String(n) }).toString() + '#games';

  res.render('index', {
    products, featured: products[0], q, category, sort, categories,
    total, totalProducts, page, totalPages, pageLink, lowStock: LOW_STOCK
  });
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
