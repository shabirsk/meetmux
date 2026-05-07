const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getCurrentUser,
  updateCurrentUser,
  getNearbyUsers,
  getSearchResults,
  getSuggestedUsers,
  getGlobalSearch
} = require("../controllers/userController");

router.get("/me", authMiddleware, getCurrentUser);
router.put("/me", authMiddleware, updateCurrentUser);
router.get("/search", authMiddleware, getSearchResults);
router.get("/search/global", authMiddleware, getGlobalSearch);
router.get("/nearby", authMiddleware, getNearbyUsers);
router.get("/suggested", authMiddleware, getSuggestedUsers);

module.exports = router;
