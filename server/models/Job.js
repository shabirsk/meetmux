const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    default: "Remote"
  },
  type: {
    type: String,
    enum: ["Internship", "Full-time", "Part-time", "Contract"],
    default: "Internship"
  },
  description: {
    type: String,
    required: true
  },
  skills: [String],
  applicants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    status: {
      type: String,
      enum: ["applied", "shortlisted"],
      default: "applied"
    },
    matchScore: {
      type: Number,
      default: 0
    },
    instantShortlisted: {
      type: Boolean,
      default: false
    },
    appliedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, { timestamps: true });

module.exports = mongoose.model("Job", jobSchema);
