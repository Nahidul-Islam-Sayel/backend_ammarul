// scheema/BannerSchema.js
const mongoose = require('mongoose');

const BannerSchema = new mongoose.Schema({
  name: {
    bn: { type: String, required: true },
    en: { type: String, required: true },
    ar: { type: String, required: true }
  },
  designation: {
    bn: { type: String, required: true },
    en: { type: String, required: true },
    ar: { type: String, required: true }
  },
  message: {
    bn: { type: String, required: true },
    en: { type: String, required: true },
    ar: { type: String, required: true }
  },
  image: { type: String, required: true },
  stats: {
    books: { type: Number, default: 0 },
    lectures: { type: Number, default: 0 },
    programs: { type: Number, default: 0 },
    students: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = BannerSchema;