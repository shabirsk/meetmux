const Post = require("../models/Post");
const User = require("../models/User");
const Notification = require("../models/Notification");

const populatePost = (query) =>
  query
    .populate("user", "name email interests")
    .populate("comments.user", "name email");

exports.createPost = async (req, res, next) => {
  try {
    const { content, image, video, mediaUrl, mediaType, location } = req.body || {};
    const uploadedFile = req.file;
    const uploadedMediaType = uploadedFile?.mimetype?.startsWith("video/") ? "video" : uploadedFile ? "image" : "";
    const uploadedMediaUrl = uploadedFile
      ? `${req.protocol}://${req.get("host")}/uploads/posts/${uploadedFile.filename}`
      : "";
    const normalizedContent = String(content || "").trim();
    const resolvedMediaType = mediaType || uploadedMediaType || (video ? "video" : image || mediaUrl ? "image" : "");
    const resolvedImage = resolvedMediaType === "image" ? (uploadedMediaType === "image" ? uploadedMediaUrl : image || mediaUrl || "") : "";
    const resolvedVideo = resolvedMediaType === "video" ? (uploadedMediaType === "video" ? uploadedMediaUrl : video || mediaUrl || "") : "";
    const rawInterests = req.body?.interests;
    const interests = Array.isArray(rawInterests)
      ? rawInterests
      : typeof rawInterests === "string" && rawInterests.trim()
        ? rawInterests.split(",").map((item) => item.trim()).filter(Boolean)
        : [];

    if (!normalizedContent && !resolvedImage && !resolvedVideo) {
      return res.status(400).json({ message: "Add text or media before publishing." });
    }

    const newPost = await Post.create({
      user: req.user.id,
      content: normalizedContent,
      image: resolvedImage,
      video: resolvedVideo,
      mediaType: resolvedMediaType,
      location,
      interests,
      visibility: req.body.visibility || "public",
      allowedConnections: req.body.allowedConnections || []
    });

    const post = await populatePost(Post.findById(newPost._id));
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
};

exports.getPosts = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);
    const skip = (page - 1) * limit;

    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    let query = {};
    let personalized = false;
    let resumeRequired = false;
    let hasResume = false;

    if (token) {
      try {
        const jwt = require("jsonwebtoken");
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
        const currentUser = await User.findById(decoded.id).select("skills interests resumeUrl");
        if (currentUser) {
          hasResume = Boolean(currentUser.resumeUrl) || (currentUser.skills || []).length > 0;
          if (hasResume) {
            personalized = true;
            const userSkills = (currentUser.skills || []).map((s) => String(s).trim()).filter(Boolean);
            const userInterests = (currentUser.interests || []).map((s) => String(s).trim()).filter(Boolean);
            const keywordRegex = [...userSkills, ...userInterests].map((item) => new RegExp(item, "i"));
            if (keywordRegex.length) {
              query = {
                $or: [
                  { interests: { $in: userInterests } },
                  { content: { $in: keywordRegex } }
                ]
              };
            } else {
              query = { _id: { $exists: true } };
            }
          } else {
            resumeRequired = true;
          }
        }
      } catch (error) {
        // treat as public request
      }
    }

    const [posts, total] = await Promise.all([
      populatePost(Post.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit)),
      Post.countDocuments(query)
    ]);

    res.json({
      posts,
      page,
      total,
      hasMore: skip + posts.length < total,
      personalized,
      resumeRequired,
      hasResume
    });
  } catch (err) {
    next(err);
  }
};

exports.getSmartFeed = async (req, res, next) => {
  try {
    console.log("🔍 Smart feed request for user:", req.user.id);
    const user = await User.findById(req.user.id);
    const hasResume = Boolean(user?.resumeUrl) || (user?.skills || []).length > 0;
    
    console.log("🔍 User has resume:", hasResume);
    console.log("🔍 User skills:", user?.skills || []);
    console.log("🔍 User interests:", user?.interests || []);
    
    if (!hasResume) {
      console.log("🔍 No resume, showing limited posts");
      const limited = await populatePost(Post.find().sort({ createdAt: -1 }).limit(8));
      console.log("🔍 Limited posts found:", limited.length);
      return res.json({
        posts: limited,
        personalized: false,
        message: "Upload your resume to unlock full experience"
      });
    }
    
    const keywords = [...(user?.skills || []), ...(user?.interests || [])].filter(Boolean);
    const regexList = keywords.map((item) => new RegExp(String(item), "i"));
    
    console.log("🔍 Keywords for matching:", keywords);
    
    let posts = await populatePost(
      Post.find({
        $or: [
          { interests: { $in: user?.interests || [] } },
          { content: { $in: regexList } }
        ]
      }).sort({ createdAt: -1 })
    );

    // Filter posts based on privacy settings
    posts = posts.filter(post => {
      // Public posts are visible to everyone
      if (post.visibility === 'public') return true;
      
      // Private posts are visible only to the post author
      if (post.visibility === 'private') return post.user.toString() === req.user.id;
      
      // Connections-only posts are visible to user's connections
      if (post.visibility === 'connections') {
        // Check if current user is in allowed connections
        return post.allowedConnections.some(connId => connId.toString() === req.user.id);
      }
      
      return false;
    });

    console.log("🔍 Matching posts found:", posts.length);
    console.log("🔍 Post authors:", posts.map(p => ({ user: p.user?.name, id: p.user?._id })));

    // If no matching posts found, show all posts as fallback
    if (posts.length === 0) {
      console.log("🔍 No matching posts found, showing all posts as fallback");
      posts = await populatePost(Post.find().sort({ createdAt: -1 }).limit(20));
      console.log("🔍 Fallback posts found:", posts.length);
      console.log("🔍 Fallback post authors:", posts.map(p => ({ user: p.user?.name, id: p.user?._id })));
    }

    // Add visibility flag for each post
    const postsWithVisibility = posts.map(post => ({
      ...post.toObject(),
      shouldBeVisible: true // All posts in feed should be visible to current user
    }));

    res.json({ posts: postsWithVisibility, personalized: posts.length > 0, message: "" });
  } catch (err) {
    console.error("🔍 Smart feed error:", err);
    next(err);
  }
};

exports.likePost = async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;
    const post = await Post.findById(postId);

    if (!post) return res.status(404).json({ message: "Post not found" });

    const alreadyLiked = post.likes.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      post.likes.push(userId);
      if (post.user.toString() !== userId) {
        await Notification.create({
          user: post.user,
          actor: userId,
          post: post._id,
          type: "like",
          message: "liked your post"
        });
      }
    }

    await post.save();

    const populatedPost = await populatePost(Post.findById(postId));
    res.json({
      message: alreadyLiked ? "Unliked" : "Liked",
      likesCount: post.likes.length,
      post: populatedPost
    });
  } catch (err) {
    next(err);
  }
};

exports.addComment = async (req, res, next) => {
  try {
    const postId = req.params.id;
    const { text } = req.body;
    const post = await Post.findById(postId);

    if (!post) return res.status(404).json({ message: "Post not found" });
    if (!text?.trim()) return res.status(400).json({ message: "Comment is required" });

    post.comments.push({
      user: req.user.id,
      text: text.trim()
    });

    await post.save();
    if (post.user.toString() !== req.user.id) {
      await Notification.create({
        user: post.user,
        actor: req.user.id,
        post: post._id,
        type: "comment",
        message: "commented on your post"
      });
    }

    const populatedPost = await populatePost(Post.findById(postId));
    res.json(populatedPost);
  } catch (err) {
    next(err);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can delete only your own posts" });
    }

    await post.deleteOne();
    res.json({ message: "Post deleted", postId: req.params.id });
  } catch (err) {
    next(err);
  }
};

exports.getTrendingPosts = async (req, res, next) => {
  try {
    const posts = await populatePost(
      Post.find().sort({ createdAt: -1 }).limit(100)
    );

    const scored = posts
      .map((post) => ({
        ...post.toObject(),
        trendScore: (post.likes?.length || 0) * 2 + (post.comments?.length || 0)
      }))
      .sort((a, b) => b.trendScore - a.trendScore)
      .slice(0, 10);

    res.json(scored);
  } catch (err) {
    next(err);
  }
};
