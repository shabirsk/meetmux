const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  role: {
    type: String,
    enum: ["student", "recruiter"],
    default: "student"
  },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  headline: { type: String, default: "" },
  about: { type: String, default: "" },
  company: { type: String, default: "" },
  profilePhoto: { type: String, default: "" },
  coverBanner: { type: String, default: "" },
  resumeUrl: { type: String, default: "" },
  resumeAnalysis: {
    roles: [{ type: String }],
    keywords: [{ type: String }],
    extractedAt: Date,
    source: { type: String, default: "" }
  },
  skills: [{ type: String }],
  interests: [{ type: String }],
  experience: [{
    title: String,
    company: String,
    start: String,
    end: String,
    description: String
  }],
  education: [{
    school: String,
    degree: String,
    start: String,
    end: String
  }],
  projects: [{
    name: String,
    link: String,
    description: String
  }],
  location: {
    lat: Number,
    lng: Number
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
