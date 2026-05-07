const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const uploadPostMedia = require("../middleware/postUploadMiddleware");

const {
  createPost,
  getPosts,
  likePost,
  addComment,
  deletePost,
  getSmartFeed,
  getTrendingPosts
} = require("../controllers/postController");

router.post("/", authMiddleware, uploadPostMedia.single("media"), createPost);
router.put("/:id/like", authMiddleware, likePost);
router.post("/:id/comment", authMiddleware, addComment);
router.delete("/:id", authMiddleware, deletePost);
router.get("/smart", authMiddleware, getSmartFeed);
router.get("/trending", authMiddleware, getTrendingPosts);
router.get("/", getPosts);

module.exports = router;
