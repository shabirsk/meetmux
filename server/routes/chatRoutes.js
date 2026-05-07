const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const { getConversation, sendMessage } = require("../controllers/chatController");
const uploadChatFile = require("../middleware/chatUploadMiddleware");

router.get("/:userId", authMiddleware, getConversation);
router.post("/:userId", authMiddleware, uploadChatFile.single("file"), sendMessage);

module.exports = router;
