const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  sendConnection,
  acceptConnection,
  rejectConnection,
  getConnections
} = require("../controllers/connectionController");

router.get("/", authMiddleware, getConnections);
router.post("/send/:userId", authMiddleware, sendConnection);
router.post("/accept/:userId", authMiddleware, acceptConnection);
router.post("/reject/:userId", authMiddleware, rejectConnection);

module.exports = router;
