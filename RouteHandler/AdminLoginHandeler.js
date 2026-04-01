const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require("jsonwebtoken");
const AdminSchema = require("../Scheema/AdminSceema");
const Admin = mongoose.model("singupadmin", AdminSchema); // Corrected model name
const saltRounds = 10;
const axios = require("axios");
const nodemailer = require("nodemailer");
const ScheduleScheema = require("../Scheema/ScheduleSchema ");
const Schedule = mongoose.model("schedule", ScheduleScheema); 
const BlogSchma = require("../Scheema/BlogSchema");
const Blog = mongoose.model("blog", BlogSchma); 
const Visit = require("../Scheema/Visit");
const path = require("path");
const fs = require("fs-extra");
const multer = require("multer");
const Review = require("../Scheema/Review")
const BookSchema = require("../Scheema/bookSchema"); // Schema file
const Video = require("../Scheema/videoSchema")
const Book = mongoose.model("Book", BookSchema); // Model creation
const Course = require("../Scheema/Course");
const BannerSchema = require("../Scheema/BannerSchema");
const Banner = mongoose.model("Banner", BannerSchema);
const VideoCategory = require("../Scheema/categorySchema");
const DEFAULT_CATEGORIES = ["Islamic", "Sirat", "Quran", "Hadith", "Fiqh"];
// Separate function to handle email sending
// Ensure uploads folder exists
const uploadFolder = path.join(__dirname, "../uploads/books");
fs.ensureDirSync(uploadFolder);

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "book-" + unique + ext);
  },
});
const upload = multer({ storage });
const sendScheduleEmail = (scheduleDetails) => {
  const transporter = nodemailer.createTransport({
    service: "gmail", 
    auth: {
      user: "islamnahidul0825@gmail.com", // Your email
      pass: "nmgt cvlr armv xdng", // Your route-specific password
    },
  });

  const subject = `New Meeting Scheduled: ${scheduleDetails?.date} at ${scheduleDetails?.time}`;
  const message = `
    আসসালামু আলাইকুম,

    A new meeting has been scheduled with the following details:

    Date: ${scheduleDetails?.date}
    Time: ${scheduleDetails?.time}
    Email: ${scheduleDetails?.email}
    Phone: ${scheduleDetails?.phone}
    Platform: ${scheduleDetails?.meetingPlatform}
    Description: ${scheduleDetails?.description}

    Thank you!
  `;

  const mailOptions = {
    from: "islamnahidul0825@gmail.com", 
    to: "nahidulislamsayel@gmail.com", // Send to your email
    subject,
    text: message,
  };

  transporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      console.error("Error sending schedule email:", err.message || err);
    } else {
   
    }
  });
};

// POST route for logging in
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    // Check if user exists in the database
    const user = await Admin.findOne({ email }); // Ensure 'email' matches correctly
    if (!user) {
      return res.status(401).json({ error: "Wrong username or password." });
    }

    // Validate password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Wrong username or password." });
    }

    // Generate token if email and password are valid
    const token = jwt.sign(
      {
        username: user.username,
        userId: user._id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      access_token: token,
      message: "Login successful!",
    });
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({ error: "Server error, please try again." });
  }
});

router.post("/schedule", async (req, res) => {
  try {
    const { date, time, email, phone, description, meetingPlatform, convertedTime } = req.body;

    if (!date || !time || !email || !phone || !meetingPlatform) {
      return res.status(400).json({ message: "All required fields must be filled!" });
    }

    const newSchedule = new Schedule({
      date,
      time,
      email,
      phone,
      description,
      meetingPlatform,
      convertedTime,
    });

    await newSchedule.save();
    sendScheduleEmail({
      date,
      time,
      email,
      phone,
      description,
      meetingPlatform,
    });
    res.status(201).json({ message: "Meeting scheduled successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Server error!", error });
  }
});
router.get("/getschedules", async (req, res) => {
  try {
    const schedules = await Schedule.find(); // Fetch all schedules from the database
   
    res.status(200).json(schedules);
  } catch (error) {
    console.error("Error fetching schedules:", error);
    res.status(500).json({ message: "Server error!", error });
  }
});
router.delete("/deleteschedule/:id", async (req, res) => {

  try {
    const { id } = req.params;
    const deleted = await Schedule.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Schedule not found" });
    }

    res.status(200).json({ message: "Schedule deleted successfully!" });
  } catch (error) {
    console.error("Error deleting schedule:", error);
    res.status(500).json({ message: "Server error!", error });
  }
});

router.post("/track-visit", async (req, res) => {
  const { ip } = req.body;

  try {
    const geo = await axios.get(`http://ip-api.com/json/${ip}`);
    const { country, city } = geo.data;

    const visit = new Visit({
      ip,
      country,
      city,
    });

    await visit.save();
    res.json({ message: "Visit logged", country, city });
  } catch (error) {
    res.status(500).json({ error: "Failed to track visit" });
  }
});
router.get("/visits", async (req, res) => {
  const visits = await Visit.find().sort({ timestamp: -1 });
  res.json(visits);
});
// ✅ POST: Add Book
router.post("/add-book", upload.single("image"), async (req, res) => {
  const { title, link } = req.body;
  const file = req.file;

  if (!title || !link || !file) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const imagePath = `/uploads/books/${file.filename}`;

  try {
    const newBook = new Book({ title, link, image: imagePath });
    await newBook.save();
    res.status(201).json({ message: "Book added successfully", book: newBook });
  } catch (error) {
    console.error("Error adding book:", error);
    res.status(500).json({ error: "Failed to add book" });
  }
});

// ✅ GET: All Books
router.get("/get-books", async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.status(200).json(books);
  } catch (error) {
    console.error("Error fetching books:", error);
    res.status(500).json({ error: "Failed to fetch books" });
  }
});
router.get("/get-books/count", async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    res.status(200).json({ totalBooks });
  } catch (error) {
    console.error("Error counting books:", error);
    res.status(500).json({ error: "Failed to count books" });
  }
});


router.delete("/delete-book/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imagePath } = req.body;

    const deletedBook = await Book.findByIdAndDelete(id);

    if (!deletedBook) {
      return res.status(404).json({ error: "Book not found" });
    }

    // ✅ Remove image from file system
    if (imagePath) {
      const fullPath = path.join(__dirname, "..", imagePath);
      fs.unlink(fullPath, (err) => {
        if (err) {
          console.warn("⚠ Failed to delete image file:", fullPath);
        }
      });
    }

    res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Error deleting book:", error);
    res.status(500).json({ error: "Failed to delete book" });
  }
});

router.put("/update-book/:id", upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, link } = req.body;

    if (!title || !link) {
      return res.status(400).json({ error: "Title and link required" });
    }

    const book = await Book.findById(id);
    if (!book) return res.status(404).json({ error: "Book not found" });

    // If new image uploaded, delete old image
    if (req.file) {
      const oldImagePath = path.join(__dirname, "..", book.image);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
      book.image = "/uploads/books/" + req.file.filename;
    }

    book.title = title;
    book.link = link;

    await book.save();
    res.json({ message: "Book updated", book });
  } catch (err) {
    console.error("Update book error:", err);
    res.status(500).json({ error: "Failed to update book" });
  }
});


// ✅ Get All Blogs
router.get("/blogs", async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch blogs" });
  }
});
router.get("/threeblogs", async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 }).limit(3);
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch blogs" });
  }
});

router.get("/blogs/count", async (req, res) => {
  try {
    const totalBlogs = await Blog.countDocuments();
    res.json({ totalBlogs });
  } catch (err) {
    res.status(500).json({ error: "Failed to count blogs" });
  }
});


// ✅ Add New Blog
router.post("/blogs", upload.single("image"), async (req, res) => {
  try {
    const {
      titleBn,
      titleEn,
      titleAr,
      
      contentBn,
      contentEn,
      contentAr,
      category,
    } = req.body;

    if (!titleBn || !contentBn) {
      return res
        .status(400)
        .json({ error: "Bangla title and content are required" });
    }

    const image = req.file ? `/uploads/books/${req.file.filename}` : null;

    const blog = new Blog({
      title: {
        bn: titleBn,
        en: titleEn || "",
        ar: titleAr || "",
      },
      content: {
        bn: contentBn,
        en: contentEn || "",
        ar: contentAr || "",
      },
      category: category || "",
      image,
    });

    await blog.save();
    res.json({ blog });
  } catch (err) {
    console.error("Add blog error:", err);
    res.status(500).json({ error: "Failed to add blog" });
  }
});

// ✅ Update Blog
router.put("/blogs/:id", upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      titleBn,
      titleEn,
      titleAr,
      contentBn,
      contentEn,
      contentAr,
      category,
    } = req.body;

    if (!titleBn || !contentBn) {
      return res
        .status(400)
        .json({ error: "Bangla title and content are required" });
    }

    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    if (req.file) {
      if (blog.image) {
        const oldImagePath = path.join(__dirname, "..", blog.image);
        if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
      }
      blog.image = `/uploads/books/${req.file.filename}`;
    }

    blog.title.bn = titleBn;
    blog.title.en = titleEn || "";
    blog.title.ar = titleAr || "";

    blog.content.bn = contentBn;
    blog.content.en = contentEn || "";
    blog.content.ar = contentAr || "";

    blog.category = category || "";

    await blog.save();
    res.json({ blog });
  } catch (err) {
    console.error("Update blog error:", err);
    res.status(500).json({ error: "Failed to update blog" });
  }
});

// ✅ Delete Blog
router.delete("/blogs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    if (blog.image) {
      const imagePath = path.join(__dirname, "..", blog.image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    await Blog.deleteOne({ _id: id });
    res.json({ message: "Blog deleted" });
  } catch (err) {
    console.error("Delete blog error:", err);
    res.status(500).json({ error: "Failed to delete blog" });
  }
});
// ✅ Get Blog by ID
router.get("/blogs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    res.json(blog);
  } catch (err) {
    console.error("Fetch blog by ID error:", err);
    res.status(500).json({ error: "Failed to fetch blog" });
  }
});





// Get all courses
router.get("/courses", async (req, res) => {

  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get("/courses/count", async (req, res) => {
  try {
    const totalCourses = await Course.countDocuments();
    res.json({ totalCourses });
  } catch (err) {
    res.status(500).json({ message: "Failed to count courses" });
  }
});


// Create a course with banner image
router.post("/courses", upload.single("banner"), async (req, res) => {

  try {
    const courseData = req.body;
    if (req.file) {
      courseData.banner = `/uploads/books/${req.file.filename}`;
    }

    const course = new Course(courseData);
    const saved = await course.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update a course by ID (including banner update)
router.put("/courses/:id", upload.single("banner"), async (req, res) => {
  try {
    const courseData = req.body;
    if (req.file) {
      courseData.banner = `/uploads/books/${req.file.filename}`;
    }

    const updated = await Course.findByIdAndUpdate(req.params.id, courseData, {
      new: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a course
router.delete("/courses/:id", async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all reviews
router.get('/reviews', async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});
router.get('/reviews/count', async (req, res) => {
  try {
    const totalReviews = await Review.countDocuments();
    res.json({ totalReviews });
  } catch (err) {
    res.status(500).json({ message: 'Failed to count reviews' });
  }
});

// Add a review
router.post('/reviews', async (req, res) => {
  try {
    const { name, comment, gender } = req.body;
    const newReview = new Review({ name, comment, gender });
    await newReview.save();
    res.status(201).json(newReview);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create review' });
  }
});

// Update a review
router.put('/reviews/:id', async (req, res) => {
  try {
    const { name, comment, gender } = req.body;
    const updatedReview = await Review.findByIdAndUpdate(
      req.params.id,
      { name, comment, gender },
      { new: true }
    );
    if (!updatedReview) return res.status(404).json({ message: 'Review not found' });
    res.json(updatedReview);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update review' });
  }
});

// Delete a review
router.delete('/reviews/:id', async (req, res) => {
  try {
    const deletedReview = await Review.findByIdAndDelete(req.params.id);
    if (!deletedReview) return res.status(404).json({ message: 'Review not found' });
    res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete review' });
  }
});



// GET all profiles
router.get("/profiles", async (req, res) => {
  try {
    const profiles = await Profile.find();
    // Send full URL for images
    const profilesWithUrl = profiles.map((p) => ({
      _id: p._id,
      link: p.link,
      iconUrl: p.iconPath ? `${req.protocol}://${req.get("host")}/uploads/${p.iconPath}` : null,
    }));
    res.json(profilesWithUrl);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// POST create new profile
router.post("/profiles", upload.single("icon"), async (req, res) => {

  try {
    const { link } = req.body;
    if (!link) return res.status(400).json({ error: "Link is required" });

    const iconPath = req.file ? req.file.filename : null;

    const newProfile = new Profile({ link, iconPath });
    const savedProfile = await newProfile.save();

    res.status(201).json({
      profile: {
        _id: savedProfile._id,
        link: savedProfile.link,
        iconUrl: iconPath ? `${req.protocol}://${req.get("host")}/uploads/${iconPath}` : null,
      },
    });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: "Server error" });
  }
});

// PUT update existing profile
router.put("/profiles/:id", upload.single("icon"), async (req, res) => {
  try {
    const { id } = req.params;
    const { link } = req.body;
    if (!link) return res.status(400).json({ error: "Link is required" });

    const profile = await Profile.findById(id);
    if (!profile) return res.status(404).json({ error: "Profile not found" });

    profile.link = link;

    if (req.file) {
      profile.iconPath = req.file.filename;
    }

    const updatedProfile = await profile.save();

    res.json({
      profile: {
        _id: updatedProfile._id,
        link: updatedProfile.link,
        iconUrl: updatedProfile.iconPath
          ? `${req.protocol}://${req.get("host")}/uploads/${updatedProfile.iconPath}`
          : null,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE profile
router.delete("/profiles/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const profile = await Profile.findById(id);
    if (!profile) return res.status(404).json({ error: "Profile not found" });

    // Optional: delete icon file from disk here if you want

    await Profile.deleteOne({ _id: id });
    res.json({ message: "Profile deleted" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});
// ✅ GET Banner
router.get("/banner", async (req, res) => {
  try {
    let banner = await Banner.findOne();
    if (!banner) {
      // Create a default banner if none exists
      banner = new Banner({
        name: {
          bn: "শেখ আহমেদ আল-সাঈদ",
          en: "Sheikh Ahmed El-Sayed",
          ar: "الشيخ أحمد السيد"
        },
        designation: {
          bn: "পণ্ডিত ও সংস্কারক",
          en: "Scholar & Reformer",
          ar: "عالم ومصلح"
        },
        message: {
          bn: "আমার বার্তা: ওহীর তথ্যসূত্র ও এর কেন্দ্রীয় নীতিমালা থেকে উদ্ভূত নবায়ন মানদণ্ডের ভিত্তিতে সংস্কারকদের ব্যাপক নির্মাণ, এবং তারপর ইসলামী জাতির শূন্যস্থান পূরণের জন্য তাদের বাস্তবে সক্রিয় করা।",
          en: "My message: The comprehensive construction of reformers based on renewal standards derived from the reference of revelation and its central principles, and then activating them in reality to fill the gaps in the Islamic nation.",
          ar: "رسالتي: البناء الشامل للمصلحين على أساس معايير التجديد المستمدة من مرجعية الوحي ومبادئه المركزية، ثم تفعيلهم في الواقع لسد الفجوات في الأمة الإسلامية."
        },
        image: "https://ahmadalsayed.net/_next/image?url=%2Fhomepage%2Fprofile2.png&w=640&q=75",
        stats: {
          books: 50,
          lectures: 100,
          programs: 10,
          students: 20000
        }
      });
      await banner.save();
    }
    res.status(200).json(banner);
  } catch (error) {
    console.error("Error fetching banner:", error);
    res.status(500).json({ error: "Failed to fetch banner data" });
  }
});

// ✅ UPDATE Banner
router.put("/banner", upload.single("image"), async (req, res) => {
  try {
    const {
      nameBn, nameEn, nameAr,
      designationBn, designationEn, designationAr,
      messageBn, messageEn, messageAr,
      books, lectures, programs, students
    } = req.body;

    // Find existing banner or create new
    let banner = await Banner.findOne();
    console.log(banner)
    if (!banner) {
      banner = new Banner();
    }

    // Update text fields
    banner.name = {
      bn: nameBn || banner.name?.bn || "",
      en: nameEn || banner.name?.en || "",
      ar: nameAr || banner.name?.ar || ""
    };

    banner.designation = {
      bn: designationBn || banner.designation?.bn || "",
      en: designationEn || banner.designation?.en || "",
      ar: designationAr || banner.designation?.ar || ""
    };

    banner.message = {
      bn: messageBn || banner.message?.bn || "",
      en: messageEn || banner.message?.en || "",
      ar: messageAr || banner.message?.ar || ""
    };

    // Update stats
    if (books !== undefined) banner.stats.books = parseInt(books) || 0;
    if (lectures !== undefined) banner.stats.lectures = parseInt(lectures) || 0;
    if (programs !== undefined) banner.stats.programs = parseInt(programs) || 0;
    if (students !== undefined) banner.stats.students = parseInt(students) || 0;

    // Update image if new file uploaded
    if (req.file) {
      banner.image = `/uploads/books/${req.file.filename}`;
    }

    banner.updatedAt = new Date();
    await banner.save();

    res.status(200).json({
      message: "Banner updated successfully",
      banner
    });
  } catch (error) {
    console.error("Error updating banner:", error);
    res.status(500).json({ error: "Failed to update banner" });
  }
});
router.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    // Validate input
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    // Check if user already exists
    const existingUser = await Admin.findOne({ email });
    if (existingUser) {
      return res
        .status(409)
        .json({ error: "Admin with this email already exists." });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new admin user
    const newAdmin = new Admin({
      email,
      password: hashedPassword,
    });

    // Save admin to the database
    await newAdmin.save();

    // Optionally, generate a token upon signup
    const token = jwt.sign(
      {
        userId: newAdmin._id,
        email: newAdmin.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(201).json({
      message: "Admin created successfully!",
      access_token: token,
    });
  } catch (error) {
    console.error("Error during admin signup:", error);
    res.status(500).json({ error: "Server error, please try again." });
  }
});
// GET all video categories (auto-seeds 5 defaults on first run)
router.get("/video-categories", async (req, res) => {
  try {
    let categories = await VideoCategory.find().sort({ createdAt: 1 });
    if (categories.length === 0) {
      await VideoCategory.insertMany(DEFAULT_CATEGORIES.map((name) => ({ name })));
      categories = await VideoCategory.find().sort({ createdAt: 1 });
    }
    res.json(categories);
  } catch (err) {
    console.error("Failed to fetch categories:", err);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// POST add new category
router.post("/video-categories", async (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: "Category name is required" });
  }
  try {
    const existing = await VideoCategory.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, "i") },
    });
    if (existing) {
      return res.status(409).json({ error: "Category already exists" });
    }
    const newCategory = await VideoCategory.create({ name: name.trim() });
    res.status(201).json(newCategory);
  } catch (err) {
    console.error("Failed to add category:", err);
    res.status(500).json({ error: "Failed to add category" });
  }
});

// DELETE a category
router.delete("/video-categories/:id", async (req, res) => {
  try {
    const deleted = await VideoCategory.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Category not found" });
    res.json({ message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete category" });
  }
});

// ─── VIDEO ROUTES ─────────────────────────────────────────────────────────────

// GET all videos
router.get("/videos", async (req, res) => {
  try {
    const videos = await Video.find().sort({ createdAt: -1 });
    res.json(videos);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch videos" });
  }
});

// GET video count
router.get("/videos/count", async (req, res) => {
  try {
    const totalVideos = await Video.countDocuments();
    res.json({ totalVideos });
  } catch (err) {
    res.status(500).json({ error: "Failed to count videos" });
  }
});

// POST add a new video — ✅ category included
router.post("/videos", async (req, res) => {
  const { title, videoUrl, category } = req.body;
  if (!title || !videoUrl) {
    return res.status(400).json({ error: "Title and video URL are required" });
  }
  try {
    const newVideo = await Video.create({ title, videoUrl, category: category || "" });
    res.status(201).json({ message: "Video added", video: newVideo });
  } catch (err) {
    res.status(500).json({ error: "Failed to add video" });
  }
});

// PUT update a video — ✅ category included
router.put("/videos/:id", async (req, res) => {
  const { id } = req.params;
  const { title, videoUrl, category } = req.body;
  if (!title || !videoUrl) {
    return res.status(400).json({ error: "Title and video URL are required" });
  }
  try {
    const updated = await Video.findByIdAndUpdate(
      id,
      { title, videoUrl, category: category || "" },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ error: "Video not found" });
    }
    res.json({ message: "Video updated", video: updated });
  } catch (err) {
    res.status(500).json({ error: "Failed to update video" });
  }
});

// DELETE a video
router.delete("/videos/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await Video.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Video not found" });
    }
    res.json({ message: "Video deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete video" });
  }
});
module.exports = router;
