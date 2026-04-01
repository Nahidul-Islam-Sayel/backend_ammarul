// Scheema/BookSchema.js
const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  link: {
    type: String,
    required: true,
  },
  image: {
    type: String, // Will store image URL or base64 string
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = bookSchema;
