const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  text: {
    type: String,
    default: "",
    trim: true,
    maxlength: 2000
  },
  attachment: {
    name: {
      type: String,
      trim: true,
      maxlength: 120
    },
    url: {
      type: String,
      trim: true,
      maxlength: 2000
    },
    type: {
      type: String,
      enum: ["resume", "document", "image", "link", "other"],
      default: "other"
    }
  }
}, { timestamps: true });

messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, sender: 1, createdAt: -1 });

module.exports = mongoose.model("Message", messageSchema);
