require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const Product = require('./models/Product');
const catalogue = require('./data/products.json');

async function seed() {
  try {
    await connectDB();
    // Delete existing products first so repeat runs never create duplicates.
    await Product.deleteMany({});
    const products = catalogue.map(({ id, ...product }) => product);
    await Product.insertMany(products);
    console.log('Seeded ' + products.length + ' products');
  } catch (error) {
    console.error('Seed failed. Check MONGO_URI and product data:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
