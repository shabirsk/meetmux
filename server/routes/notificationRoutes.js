const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const { getNotifications, markNotificationsRead } = require("../controllers/notificationController");

router.get("/", authMiddleware, getNotifications);
router.put("/read", authMiddleware, markNotificationsRead);

module.exports = router;
