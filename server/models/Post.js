const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  content: {
    type: String,
    default: "",
    maxLength: 500
  },

  image: {
    type: String,
    default: ""
  },

  video: {
    type: String,
    default: ""
  },

  mediaType: {
    type: String,
    enum: ["image", "video", ""],
    default: ""
  },

  // ✅ ADD HERE
  interests: [String],

  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  ],

  comments: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      text: String,
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],

  location: {
    type: String,
    default: ""
  },
  // Privacy controls - who can see this post
  visibility: {
    type: String,
    enum: ["public", "connections", "private"],
    default: "public"
  },
  // For connection-based posts, specify which connections can see
  allowedConnections: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }]
}, { timestamps: true });

module.exports = mongoose.model("Post", postSchema);
