const mongoose = require("mongoose");

const swipeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  target: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  direction: {
    type: String,
    enum: ["left", "right"],
    required: true
  }
}, { timestamps: true });

swipeSchema.index({ user: 1, target: 1 }, { unique: true });

module.exports = mongoose.model("Swipe", swipeSchema);
