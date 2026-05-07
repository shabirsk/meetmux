const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const { saveSwipe, getMySwipes } = require("../controllers/swipeController");

router.get("/", authMiddleware, getMySwipes);
router.post("/", authMiddleware, saveSwipe);

module.exports = router;
