const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  titleBn: String,
  titleEn: String,
  titleAr: String,
  category: String,
  instructorBn: String,
  instructorEn: String,
  instructorAr: String,
  pricing: String,
  discountPrice: String,
  lessonHours: String,
  totalLessons: String,
  type: String,
  videoLink: String,
  language: String,
  banner: String, // Stores path to uploaded image
}, { timestamps: true });

module.exports = mongoose.model("Course", courseSchema);
