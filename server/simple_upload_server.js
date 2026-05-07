const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const User = require("./models/User");

// Create uploads directory
if (!fs.existsSync("uploads/profiles")) {
  fs.mkdirSync("uploads/profiles", { recursive: true });
}

// Configure multer
const storage = multer.diskStorage({
  destination: "uploads/profiles/",
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

const app = express();

// Simple CORS middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.use(express.json());

// Simple auth middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "No token provided" });
  }
  
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// Profile photo upload
app.post("/upload-profile", authMiddleware, upload.single("profilePhoto"), async (req, res) => {
  try {
    console.log("📸 UPLOAD: Profile photo upload started");
    console.log("📸 UPLOAD: User ID:", req.user.id);
    console.log("📸 UPLOAD: File:", req.file);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    const profilePhotoUrl = `/uploads/profiles/${req.file.filename}`;
    
    // Update user in database
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { profilePhoto: profilePhotoUrl },
      { new: true }
    );
    
    console.log("✅ UPLOAD: Profile photo uploaded successfully");
    
    res.json({
      success: true,
      message: "Profile photo uploaded successfully",
      profilePhoto: profilePhotoUrl,
      user: updatedUser
    });
  } catch (error) {
    console.log("❌ UPLOAD: Error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// Banner upload
app.post("/upload-banner", authMiddleware, upload.single("coverBanner"), async (req, res) => {
  try {
    console.log("📸 UPLOAD: Banner upload started");
    console.log("📸 UPLOAD: User ID:", req.user.id);
    console.log("📸 UPLOAD: File:", req.file);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    const coverBannerUrl = `/uploads/profiles/${req.file.filename}`;
    
    // Update user in database
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { coverBanner: coverBannerUrl },
      { new: true }
    );
    
    console.log("✅ UPLOAD: Banner uploaded successfully");
    
    res.json({
      success: true,
      message: "Cover banner uploaded successfully",
      coverBanner: coverBannerUrl,
      user: updatedUser
    });
  } catch (error) {
    console.log("❌ UPLOAD: Error:", error.message);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// Test endpoint
app.get("/test", (req, res) => {
  res.json({ message: "Upload server is working" });
});

app.listen(3003, () => {
  console.log("📸 UPLOAD SERVER: Running on port 3003");
  console.log("📸 UPLOAD SERVER: Try POST /upload-profile");
  console.log("📸 UPLOAD SERVER: Try POST /upload-banner");
  console.log("📸 UPLOAD SERVER: Test with GET /test");
});
