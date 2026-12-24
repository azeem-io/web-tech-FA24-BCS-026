const mongoose = require('mongoose');

const categories = ['RPG', 'Action', 'Expansion'];

const productSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
    validate: { validator: Number.isFinite, message: 'Price must be a finite number' }
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: { values: categories, message: 'Choose a valid category' }
  },
  image: { type: String, default: '' },
  description: { type: String, default: '' },
  stock: {
    type: Number, default: 10, min: [0, 'Stock cannot be negative'],
    validate: { validator: Number.isInteger, message: 'Stock must be a whole number' }
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
module.exports.categories = categories;
