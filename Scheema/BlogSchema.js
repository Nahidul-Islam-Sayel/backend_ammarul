const mongoose = require("mongoose");

const BlogSchema = new mongoose.Schema(
  {
    title: {
      bn: {
        type: String,
        required: true,
        trim: true,
      },
      en: {
        type: String,
        trim: true,
      },
      ar: {
        type: String,
        trim: true,
      },
    },
    content: {
      bn: {
        type: String,
        required: true,
      },
      en: {
        type: String,
      },
      ar: {
        type: String,
      },
    },
    category: {
   
        type: String,
        required: true,
        trim: true,
   
    },
    image: {
      type: String, // stores image path like "/uploads/filename.jpg"
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

module.exports = BlogSchema;
