const multer = require("multer");
const path = require("path");

// Storage configuration for profile uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log('🔍 UPLOAD DEBUG: Saving file to uploads/profiles/');
    cb(null, "uploads/profiles/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    const filename = file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname);
    console.log('🔍 UPLOAD DEBUG: Generated filename:', filename);
    cb(null, filename);
  }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  console.log('🔍 UPLOAD DEBUG: File filter called');
  console.log('🔍 UPLOAD DEBUG: File:', file);
  console.log('🔍 UPLOAD DEBUG: Original name:', file.originalname);
  console.log('🔍 UPLOAD DEBUG: MIME type:', file.mimetype);
  
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  console.log('🔍 UPLOAD DEBUG: Extension valid:', extname);
  console.log('🔍 UPLOAD DEBUG: MIME type valid:', mimetype);

  if (mimetype && extname) {
    console.log('🔍 UPLOAD DEBUG: File accepted');
    return cb(null, true);
  } else {
    console.log('🔍 UPLOAD DEBUG: File rejected');
    cb(new Error("Only image files are allowed (jpeg, jpg, png, gif, webp)"));
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter
});

// Single file upload for profile photo
const uploadProfilePhoto = upload.single("profilePhoto");

// Single file upload for cover banner
const uploadCoverBanner = upload.single("coverBanner");

module.exports = {
  uploadProfilePhoto,
  uploadCoverBanner
};
