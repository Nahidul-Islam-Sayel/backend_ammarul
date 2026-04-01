const express = require("express");
const multer = require("multer");
const path = require("path");
const Book = require("../Scheema/bookSchema");

const router = express.Router();

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// POST /api/books
router.post("/", upload.single("image"), async (req, res) => {
  console.log("hewl")
  try {
    const { title, link } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    if (!title || !link || !image) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const newBook = new Book({ title, link, image });
    await newBook.save();
    res.status(201).json(newBook);
  } catch (error) {
    console.error("Error adding book:", error.message);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/books
router.get("/", async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch books" });
  }
});

module.exports = router;
