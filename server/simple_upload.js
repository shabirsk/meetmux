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

// Simple multer config
const storage = multer.diskStorage({
  destination: "uploads/profiles/",
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    if (allowedTypes.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files allowed"));
    }
  }
});

const app = express();
app.use(express.json());

// Simple auth check
const simpleAuth = (req, res, next) => {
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

// Simple profile photo upload
app.post("/simple-profile-upload", simpleAuth, upload.single("profilePhoto"), async (req, res) => {
  try {
    console.log("🔍 SIMPLE UPLOAD: Request received");
    console.log("🔍 SIMPLE UPLOAD: User:", req.user.id);
    console.log("🔍 SIMPLE UPLOAD: File:", req.file);
    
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
    
    console.log("✅ SIMPLE UPLOAD: Success");
    
    res.json({
      message: "Profile photo uploaded successfully",
      profilePhoto: profilePhotoUrl,
      user: updatedUser
    });
  } catch (error) {
    console.log("🔍 SIMPLE UPLOAD: Error:", error);
    res.status(500).json({ message: "Upload failed", error: error.message });
  }
});

// Simple banner upload
app.post("/simple-banner-upload", simpleAuth, upload.single("coverBanner"), async (req, res) => {
  try {
    console.log("🔍 SIMPLE UPLOAD: Banner request received");
    console.log("🔍 SIMPLE UPLOAD: User:", req.user.id);
    console.log("🔍 SIMPLE UPLOAD: File:", req.file);
    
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
    
    console.log("✅ SIMPLE UPLOAD: Banner success");
    
    res.json({
      message: "Cover banner uploaded successfully",
      coverBanner: coverBannerUrl,
      user: updatedUser
    });
  } catch (error) {
    console.log("🔍 SIMPLE UPLOAD: Banner error:", error);
    res.status(500).json({ message: "Upload failed", error: error.message });
  }
});

app.listen(3002, () => {
  console.log("🔍 SIMPLE UPLOAD: Server running on port 3002");
  console.log("🔍 SIMPLE UPLOAD: Try: POST /simple-profile-upload");
  console.log("🔍 SIMPLE UPLOAD: Try: POST /simple-banner-upload");
});
