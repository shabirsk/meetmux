const express = require("express");
const { uploadProfilePhoto: uploadProfileController, uploadCoverBanner: uploadBannerController } = require("../controllers/userController");
const { uploadProfilePhoto: uploadPhoto, uploadCoverBanner: uploadBanner } = require("../middleware/profileUploadMiddleware");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// Test endpoint
router.post("/test", (req, res) => {
  console.log('🔍 ROUTE DEBUG: Test upload route called');
  res.json({ message: "Upload routes are working" });
});

// Upload profile photo
router.post("/profile-photo", (req, res, next) => {
  console.log('🔍 ROUTE DEBUG: Profile photo upload route called');
  next();
}, auth, (req, res, next) => {
  console.log('🔍 ROUTE DEBUG: Auth completed for profile photo');
  next();
}, uploadPhoto, (req, res, next) => {
  console.log('🔍 ROUTE DEBUG: Upload middleware completed for profile photo');
  next();
}, uploadProfileController);

// Upload cover banner
router.post("/cover-banner", (req, res, next) => {
  console.log('🔍 ROUTE DEBUG: Cover banner upload route called');
  next();
}, auth, (req, res, next) => {
  console.log('🔍 ROUTE DEBUG: Auth completed for cover banner');
  next();
}, uploadBanner, (req, res, next) => {
  console.log('🔍 ROUTE DEBUG: Upload middleware completed for cover banner');
  next();
}, uploadBannerController);

module.exports = router;
