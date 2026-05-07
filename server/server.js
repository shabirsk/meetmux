const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const { analyzeResume } = require("./utils/resumeAnalyzer");

dotenv.config();

// Create uploads directory
if (!fs.existsSync("uploads/profiles")) {
  fs.mkdirSync("uploads/profiles", { recursive: true });
}

// Configure multer for image uploads
const upload = multer({
  dest: "uploads/profiles/",
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    if (allowedTypes.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  }
});

// Configure multer for resume uploads (PDF, DOC, DOCX)
const resumeUpload = multer({
  dest: "uploads/profiles/",
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit for resumes
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only PDF, DOC, and DOCX files are allowed for resumes"));
    }
  }
});

const app = express();

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const configuredClient = process.env.CLIENT_URL || "";
  const isLocalDevOrigin = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin || "");

  // Prefer explicit CLIENT_URL; if not provided, allow the request origin when present (safer than hardcoding localhost)
  const allowedOrigin = configuredClient || origin || "*";
  res.header("Access-Control-Allow-Origin", isLocalDevOrigin && origin ? origin : allowedOrigin);
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/uploads/profiles", express.static(path.join(__dirname, "uploads/profiles"), {
  setHeaders: (res, path) => {
    if (path.endsWith('.pdf')) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="resume.pdf"');
    }
  }
}));

const authRoutes = require("./routes/authRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");
const connectionRoutes = require("./routes/connectionRoutes");
const jobRoutes = require("./routes/jobRoutes");
const feedRoutes = require("./routes/feedRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const swipeRoutes = require("./routes/swipeRoutes");
const chatRoutes = require("./routes/chatRoutes");
const userUploadRoutes = require("./routes/userUploadRoutes");

app.use("/api", (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database not connected. Check MongoDB Atlas Network Access and whitelist your current IP."
    });
  }

  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/users", userUploadRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/feed", feedRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/swipes", swipeRoutes);
app.use("/api/chat", chatRoutes);

// Simple profile photo upload endpoint with inline auth
app.post("/api/simple-upload-profile", upload.single("profilePhoto"), async (req, res) => {
  try {
    console.log("📸 SIMPLE UPLOAD: Profile photo upload started");
    console.log("📸 SIMPLE UPLOAD: Headers:", req.headers.authorization);
    console.log("📸 SIMPLE UPLOAD: File:", req.file);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    // Inline authentication
    const jwt = require("jsonwebtoken");
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }
    
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    
    console.log("📸 SIMPLE UPLOAD: User ID:", decoded.id);
    
    if (!decoded.id) {
      return res.status(401).json({ message: "User not authenticated" });
    }
    
    const profilePhotoUrl = `/uploads/profiles/${req.file.filename}`;
    
    // Update user in database
    const User = require("./models/User");
    const updatedUser = await User.findByIdAndUpdate(
      decoded.id,
      { profilePhoto: profilePhotoUrl },
      { new: true }
    );
    
    console.log("✅ SIMPLE UPLOAD: Profile photo uploaded successfully");
    
    res.json({
      success: true,
      message: "Profile photo uploaded successfully",
      profilePhoto: profilePhotoUrl,
      user: updatedUser
    });
  } catch (error) {
    console.log("❌ SIMPLE UPLOAD: Error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// Simple banner upload endpoint with inline auth
app.post("/api/simple-upload-banner", upload.single("coverBanner"), async (req, res) => {
  try {
    console.log("📸 SIMPLE UPLOAD: Banner upload started");
    console.log("📸 SIMPLE UPLOAD: Headers:", req.headers.authorization);
    console.log("📸 SIMPLE UPLOAD: File:", req.file);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    // Inline authentication
    const jwt = require("jsonwebtoken");
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }
    
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    
    console.log("📸 SIMPLE UPLOAD: User ID:", decoded.id);
    
    if (!decoded.id) {
      return res.status(401).json({ message: "User not authenticated" });
    }
    
    const coverBannerUrl = `/uploads/profiles/${req.file.filename}`;
    
    // Update user in database
    const User = require("./models/User");
    const updatedUser = await User.findByIdAndUpdate(
      decoded.id,
      { coverBanner: coverBannerUrl },
      { new: true }
    );
    
    console.log("✅ SIMPLE UPLOAD: Banner uploaded successfully");
    
    res.json({
      success: true,
      message: "Cover banner uploaded successfully",
      coverBanner: coverBannerUrl,
      user: updatedUser
    });
  } catch (error) {
    console.log("❌ SIMPLE UPLOAD: Error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// No-auth upload endpoint for immediate testing
app.post("/api/test-upload-profile", upload.single("profilePhoto"), async (req, res) => {
  try {
    console.log("📸 TEST UPLOAD: Profile photo upload started");
    console.log("📸 TEST UPLOAD: File:", req.file);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    const profilePhotoUrl = `/uploads/profiles/${req.file.filename}`;
    
    console.log("✅ TEST UPLOAD: Profile photo uploaded successfully");
    console.log("📸 TEST UPLOAD: File URL:", profilePhotoUrl);
    
    res.json({
      success: true,
      message: "Profile photo uploaded successfully (no auth)",
      profilePhoto: profilePhotoUrl,
      file: req.file
    });
  } catch (error) {
    console.log("❌ TEST UPLOAD: Error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// No-auth banner upload endpoint for immediate testing
app.post("/api/test-upload-banner", upload.single("coverBanner"), async (req, res) => {
  try {
    console.log("📸 TEST UPLOAD: Banner upload started");
    console.log("📸 TEST UPLOAD: File:", req.file);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    const coverBannerUrl = `/uploads/profiles/${req.file.filename}`;
    
    console.log("✅ TEST UPLOAD: Banner uploaded successfully");
    console.log("📸 TEST UPLOAD: File URL:", coverBannerUrl);
    
    res.json({
      success: true,
      message: "Cover banner uploaded successfully (no auth)",
      coverBanner: coverBannerUrl,
      file: req.file
    });
  } catch (error) {
    console.log("❌ TEST UPLOAD: Error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// Secure profile photo upload endpoint with authentication
app.post("/api/secure-upload-profile", upload.single("profilePhoto"), async (req, res) => {
  try {
    console.log("🔒 SECURE UPLOAD: Profile photo upload started");
    console.log("🔒 SECURE UPLOAD: Headers:", req.headers.authorization);
    console.log("🔒 SECURE UPLOAD: File:", req.file);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    // Authentication check
    const jwt = require("jsonwebtoken");
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }
    
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    
    if (!decoded.id) {
      return res.status(401).json({ message: "User not authenticated" });
    }
    
    const profilePhotoUrl = `/uploads/profiles/${req.file.filename}`;
    
    // Update user in database
    const User = require("./models/User");
    const updatedUser = await User.findByIdAndUpdate(
      decoded.id,
      { profilePhoto: profilePhotoUrl },
      { new: true }
    );
    
    console.log("✅ SECURE UPLOAD: Profile photo uploaded successfully");
    console.log("🔒 SECURE UPLOAD: User ID:", decoded.id);
    
    res.json({
      success: true,
      message: "Profile photo uploaded successfully",
      profilePhoto: profilePhotoUrl,
      user: updatedUser
    });
  } catch (error) {
    console.log("❌ SECURE UPLOAD: Error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// Secure banner upload endpoint with authentication
app.post("/api/secure-upload-banner", upload.single("coverBanner"), async (req, res) => {
  try {
    console.log("🔒 SECURE UPLOAD: Banner upload started");
    console.log("🔒 SECURE UPLOAD: Headers:", req.headers.authorization);
    console.log("🔒 SECURE UPLOAD: File:", req.file);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    // Authentication check
    const jwt = require("jsonwebtoken");
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }
    
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    
    if (!decoded.id) {
      return res.status(401).json({ message: "User not authenticated" });
    }
    
    const coverBannerUrl = `/uploads/profiles/${req.file.filename}`;
    
    // Update user in database
    const User = require("./models/User");
    const updatedUser = await User.findByIdAndUpdate(
      decoded.id,
      { coverBanner: coverBannerUrl },
      { new: true }
    );
    
    console.log("✅ SECURE UPLOAD: Banner uploaded successfully");
    console.log("🔒 SECURE UPLOAD: User ID:", decoded.id);
    
    res.json({
      success: true,
      message: "Cover banner uploaded successfully",
      coverBanner: coverBannerUrl,
      user: updatedUser
    });
  } catch (error) {
    console.log("❌ SECURE UPLOAD: Error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// Secure resume upload endpoint with authentication
app.post("/api/secure-upload-resume", resumeUpload.single("resume"), async (req, res) => {
  try {
    console.log("🔒 SECURE UPLOAD: Resume upload started");
    console.log("🔒 SECURE UPLOAD: Headers:", req.headers.authorization);
    console.log("🔒 SECURE UPLOAD: File:", req.file);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    // Authentication check
    const jwt = require("jsonwebtoken");
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }
    
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    
    if (!decoded.id) {
      return res.status(401).json({ message: "User not authenticated" });
    }
    
    const resumeUrl = `/uploads/profiles/${req.file.filename}`;

    // Extract structured resume intelligence (skills, roles, keywords).
    const analysis = await analyzeResume({
      absoluteFilePath: req.file.path,
      originalName: req.file.originalname
    });

    // Update user in database
    const User = require("./models/User");
    const updatedUser = await User.findByIdAndUpdate(
      decoded.id,
      {
        resumeUrl,
        skills: analysis.skills,
        resumeAnalysis: {
          roles: analysis.roles,
          keywords: analysis.keywords,
          extractedAt: analysis.extractedAt,
          source: analysis.source
        }
      },
      { new: true }
    );
    
    console.log("✅ SECURE UPLOAD: Resume uploaded successfully");
    console.log("🔒 SECURE UPLOAD: User ID:", decoded.id);
    
    res.json({
      success: true,
      message: "Resume uploaded successfully",
      resumeUrl,
      extracted: {
        skills: analysis.skills,
        roles: analysis.roles,
        keywords: analysis.keywords
      },
      user: updatedUser
    });
  } catch (error) {
    console.log("❌ SECURE UPLOAD: Error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

app.get("/", (req, res) => {
  res.send("Server + DB working");
});

app.get("/api/profile", authMiddleware, (req, res) => {
  res.json({ user: req.user });
});



const MONGO_RETRY_DELAY_MS = 5000;

const connectWithRetry = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log("MongoDB Connected");
  } catch (err) {
    console.error(`MongoDB connection failed. Retrying in ${MONGO_RETRY_DELAY_MS / 1000}s...`);
    console.error(err.message || err);
    setTimeout(connectWithRetry, MONGO_RETRY_DELAY_MS);
  }
};

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected. Attempting to reconnect...");
  setTimeout(connectWithRetry, MONGO_RETRY_DELAY_MS);
});

connectWithRetry();

app.use((err, req, res, next) => {
  console.error(err);
  const isUploadValidationError =
    err.name === "MulterError" ||
    String(err.message || "").includes("Unsupported file type");
  const status = err.status || (isUploadValidationError ? 400 : 500);
  res.status(status).json({
    message: status === 500 ? "Something went wrong" : err.message
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
