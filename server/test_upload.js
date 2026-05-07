const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Create test upload directory
if (!fs.existsSync("uploads/test")) {
  fs.mkdirSync("uploads/test", { recursive: true });
}

// Test upload middleware
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/test/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

const app = express();
app.use(express.json());

// Test upload endpoint
app.post("/test-upload", upload.single("testFile"), (req, res) => {
  console.log("🔍 TEST UPLOAD: Request received");
  console.log("🔍 TEST UPLOAD: File:", req.file);
  console.log("🔍 TEST UPLOAD: Body:", req.body);
  
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }
  
  res.json({
    message: "Test upload successful",
    file: req.file,
    url: `/uploads/test/${req.file.filename}`
  });
});

app.listen(3001, () => {
  console.log("🔍 TEST UPLOAD: Test server running on port 3001");
  console.log("🔍 TEST UPLOAD: Test with: curl -X POST -F 'testFile=@/path/to/image.jpg' http://localhost:3001/test-upload");
});
