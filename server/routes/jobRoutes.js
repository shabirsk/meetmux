const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const { createJob, getJobs, applyJob } = require("../controllers/jobController");

router.get("/", authMiddleware, getJobs);
router.post("/", authMiddleware, createJob);
router.post("/:id/apply", authMiddleware, applyJob);

module.exports = router;
