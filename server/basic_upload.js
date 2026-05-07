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

// Very simple multer config
const upload = multer({
  dest: "uploads/profiles/",
  limits: { fileSize: 5 * 1024 * 1024 }
});

const app = express();

// Enable CORS for all origins
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.use(express.json());

// Very simple upload endpoint - no auth required for testing
app.post("/basic-upload", upload.single("profilePhoto"), async (req, res) => {
  try {
    console.log("🚀 BASIC UPLOAD: Request received");
    console.log("🚀 BASIC UPLOAD: File:", req.file);
    console.log("🚀 BASIC UPLOAD: Body:", req.body);
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    // For testing, just return success without database update
    const fileUrl = `/uploads/profiles/${req.file.filename}`;
    
    console.log("✅ BASIC UPLOAD: File saved successfully");
    
    res.json({
      success: true,
      message: "File uploaded successfully",
      file: req.file,
      url: fileUrl
    });
  } catch (error) {
    console.log("❌ BASIC UPLOAD: Error:", error);
    res.status(500).json({ 
      success: false,
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// Test endpoint
app.get("/test", (req, res) => {
  res.json({ message: "Basic upload server is working" });
});

// List uploaded files
app.get("/files", (req, res) => {
  try {
    const files = fs.readdirSync("uploads/profiles");
    res.json({ files: files });
  } catch (error) {
    res.json({ files: [] });
  }
});

app.listen(3004, () => {
  console.log("🚀 BASIC UPLOAD: Server running on port 3004");
  console.log("🚀 BASIC UPLOAD: Try POST /basic-upload");
  console.log("🚀 BASIC UPLOAD: Test with GET /test");
  console.log("🚀 BASIC UPLOAD: List files with GET /files");
});
