const fs = require("fs");
const path = require("path");
const multer = require("multer");

const chatUploadDir = path.join(__dirname, "..", "uploads", "chat");
fs.mkdirSync(chatUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, chatUploadDir),
  filename: (req, file, cb) => {
    const safeExt = path.extname(file.originalname || "").toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`);
  }
});

const uploadChatFile = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }
});

module.exports = uploadChatFile;

