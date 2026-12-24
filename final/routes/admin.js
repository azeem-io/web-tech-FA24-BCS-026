const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const requireAdmin = require('../middleware/requireAdmin');
const router = express.Router();

router.get('/login', (req, res) => {
  res.render('admin/login', { error: '' });
});

router.post('/login', (req, res, next) => {
  if (req.body?.password !== process.env.ADMIN_PASSWORD) {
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

const categories = Product.categories;

function notFound(res) {
  return res.status(404).render('error', {
    title: 'Product not found',
    message: 'The requested product could not be found.'
  });
}

// Only accept the fields from the form (never allow arbitrary update operators).
function formValues(body = {}) {
  const values = {};
  for (const field of ['name', 'price', 'category', 'image', 'description', 'stock']) {
    values[field] = typeof body[field] === 'string' ? body[field] : '';
  }
  return values;
}

function productData(values) {
  return { ...values, stock: values.stock.trim() === '' ? 10 : values.stock };
}

function renderForm(res, values, id = null, errors = [], status = 200) {
  return res.status(status).render('admin/product-form', {
    values, id, errors, categories
  });
}

function validationMessages(error) {
  if (error instanceof mongoose.Error.ValidationError) {
    return Object.values(error.errors).map(item => item.message);
  }
  if (error instanceof mongoose.Error.CastError) return [error.message];
  return null;
}

router.get('/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1, _id: -1 });
  res.render('admin/products', { products });
});

router.get('/products/new', (req, res) => {
  renderForm(res, { name: '', price: '', category: '', image: '', description: '', stock: 10 });
});

router.post('/products', async (req, res, next) => {
  const values = formValues(req.body);
  try {
    await Product.create(productData(values));
    req.flash('success', 'Product created');
    res.redirect('/admin/products');
  } catch (error) {
    const messages = validationMessages(error);
    if (messages) return renderForm(res, values, null, messages, 422);
    next(error);
  }
});

router.get('/products/:id/edit', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return notFound(res);
  const product = await Product.findById(req.params.id);
  if (!product) return notFound(res);
  renderForm(res, product, product.id);
});

router.post('/products/:id', async (req, res, next) => {
  const id = req.params.id;
  if (!mongoose.isObjectIdOrHexString(id)) return notFound(res);
  if (!await Product.exists({ _id: id })) return notFound(res);
  const values = formValues(req.body);
  try {
    const data = productData(values);
    // Validate all fields together before the update so every error is shown.
    await new Product(data).validate();
    const product = await Product.findByIdAndUpdate(id, data, {
      runValidators: true, new: true
    });
    if (!product) return notFound(res);
    req.flash('success', 'Product updated');
    res.redirect('/admin/products');
  } catch (error) {
    const messages = validationMessages(error);
    if (messages) return renderForm(res, values, id, messages, 422);
    next(error);
  }
});

router.post('/products/:id/delete', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return notFound(res);
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return notFound(res);
  req.flash('success', 'Product deleted');
  res.redirect('/admin/products');
});

router.post('/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('connect.sid', { path: '/' });
    res.redirect('/admin/login');
  });
});

module.exports = router;
