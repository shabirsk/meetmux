const express = require("express");
const router = express.Router();
const { getPersonalizedFeed, getFeedInsights } = require("../controllers/feedController");
const authMiddleware = require("../middleware/authMiddleware");

// Get personalized feed for logged-in user
router.get("/", authMiddleware, getPersonalizedFeed);

// Get feed insights and analytics
router.get("/insights", authMiddleware, getFeedInsights);

module.exports = router;
