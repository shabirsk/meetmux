const User = require("../models/User");
const Post = require("../models/Post");
const Connection = require("../models/Connection");
const Job = require("../models/Job");

const toRadians = (value) => (value * Math.PI) / 180;
const normalizeTextArray = (value) =>
  Array.isArray(value)
    ? value.map((item) => String(item || "").trim().toLowerCase()).filter(Boolean)
    : [];

const getDistanceKm = (a, b) => {
  if (
    typeof a?.lat !== "number" ||
    typeof a?.lng !== "number" ||
    typeof b?.lat !== "number" ||
    typeof b?.lng !== "number"
  ) {
    return null;
  }

  const earthRadiusKm = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const value =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
};

const calculateMatchScore = (currentUser, targetUser) => {
  if (!currentUser || !targetUser) return 0;

  let score = 0;
  let factors = {
    skills: 0,
    interests: 0,
    location: 0
  };

  // SKILLS MATCH - 70% weight
  if (currentUser.skills && targetUser.skills) {
    const currentSkills = currentUser.skills.map(s => s.toLowerCase().trim());
    const targetSkills = targetUser.skills.map(s => s.toLowerCase().trim());
    
    const commonSkills = currentSkills.filter(skill => 
      targetSkills.some(targetSkill => 
        targetSkill.includes(skill) || skill.includes(targetSkill)
      )
    );
    
    const skillsMatch = targetSkills.length > 0 ? (commonSkills.length / targetSkills.length) * 70 : 0;
    factors.skills = Math.min(skillsMatch, 70);
  }

  // INTERESTS MATCH - 20% weight
  if (currentUser.interests && targetUser.interests) {
    const currentInterests = currentUser.interests.map(i => i.toLowerCase().trim());
    const targetInterests = targetUser.interests.map(i => i.toLowerCase().trim());
    
    const commonInterests = currentInterests.filter(interest => 
      targetInterests.some(targetInterest => 
        targetInterest.includes(interest) || interest.includes(targetInterest)
      )
    );
    
    const interestsMatch = targetInterests.length > 0 ? (commonInterests.length / targetInterests.length) * 20 : 0;
    factors.interests = Math.min(interestsMatch, 20);
  }

  // LOCATION PROXIMITY - 10% weight
  if (currentUser.location && targetUser.location) {
    const distanceKm = getDistanceKm(currentUser.location, targetUser.location);
    
    // Closer distance = higher score (within 100km = 10%, within 500km = 5%, beyond = 0%)
    if (distanceKm <= 100) {
      factors.location = 10;
    } else if (distanceKm <= 500) {
      factors.location = 5;
    } else {
      factors.location = 0;
    }
  }

  score = factors.skills + factors.interests + factors.location;
  
  return {
    score: Math.round(score),
    factors,
    breakdown: {
      skills: `${Math.round(factors.skills)}%`,
      interests: `${Math.round(factors.interests)}%`,
      location: `${Math.round(factors.location)}%`
    }
  };
};

const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password").lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const [postsCount, connectionsCount, profileViews] = await Promise.all([
      Post.countDocuments({ user: req.user.id }),
      Connection.countDocuments({
        status: "accepted",
        $or: [{ requester: req.user.id }, { recipient: req.user.id }]
      }),
      Post.countDocuments({ likes: req.user.id })
    ]);

    res.json({
      ...user,
      stats: {
        postsCount,
        connectionsCount,
        profileViews,
        profileStrength: calculateProfileStrength(user, { postsCount, connectionsCount })
      },
      ai: buildAiInsights(user)
    });
  } catch (err) {
    next(err);
  }
};

const updateCurrentUser = async (req, res, next) => {
  try {
    const {
      name,
      role,
      headline,
      about,
      company,
      profilePhoto,
      coverBanner,
      resumeUrl,
      skills,
      interests,
      location,
      experience,
      education,
      projects
    } = req.body;
    const update = {};

    if (typeof name === "string") update.name = name.trim();
    if (["student", "recruiter"].includes(role)) update.role = role;
    if (typeof headline === "string") update.headline = headline.trim();
    if (typeof about === "string") update.about = about.trim();
    if (typeof company === "string") update.company = company.trim();
    if (typeof profilePhoto === "string") update.profilePhoto = profilePhoto.trim();
    if (typeof coverBanner === "string") update.coverBanner = coverBanner.trim();
    if (typeof resumeUrl === "string") update.resumeUrl = resumeUrl.trim();
    if (Array.isArray(skills)) update.skills = skills.map((item) => String(item).trim()).filter(Boolean);
    if (Array.isArray(interests)) update.interests = interests.map((item) => String(item).trim()).filter(Boolean);
    if (Array.isArray(experience)) update.experience = experience;
    if (Array.isArray(education)) update.education = education;
    if (Array.isArray(projects)) update.projects = projects;
    if (
      location &&
      typeof location.lat === "number" &&
      typeof location.lng === "number"
    ) {
      update.location = location;
    }

    const user = await User.findByIdAndUpdate(req.user.id, update, {
      new: true,
      runValidators: true
    }).select("-password").lean();

    if (!user) return res.status(404).json({ message: "User not found" });

    const [postsCount, connectionsCount, profileViews] = await Promise.all([
      Post.countDocuments({ user: req.user.id }),
      Connection.countDocuments({
        status: "accepted",
        $or: [{ requester: req.user.id }, { recipient: req.user.id }]
      }),
      Post.countDocuments({ likes: req.user.id })
    ]);

    res.json({
      ...user,
      stats: {
        postsCount,
        connectionsCount,
        profileViews,
        profileStrength: calculateProfileStrength(user, { postsCount, connectionsCount })
      },
      ai: buildAiInsights(user)
    });
  } catch (err) {
    next(err);
  }
};

const getNearbyUsers = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ message: "User not found" });

    // Always calculate match scores - skills-based matching works even without resume
    const hasResume = true; // Enable match calculation for all users
    
    const hasLocation =
      typeof currentUser.location?.lat === "number" &&
      typeof currentUser.location?.lng === "number";

    const locationQuery = hasLocation
      ? {
          "location.lat": {
            $gte: currentUser.location.lat - 0.25,
            $lte: currentUser.location.lat + 0.25
          },
          "location.lng": {
            $gte: currentUser.location.lng - 0.25,
            $lte: currentUser.location.lng + 0.25
          }
        }
      : {};

    console.log("🔍 Current user location:", currentUser.location);
    console.log("🔍 Location query:", locationQuery);
    
    // First, check total users in database
    const totalUsers = await User.countDocuments();
    const allOtherUsers = await User.find({ _id: { $ne: currentUser._id } })
      .select("name email role headline company skills interests location profilePhoto");
    
    console.log("🔍 Total users in database:", totalUsers);
    console.log("🔍 Other users (excluding current):", allOtherUsers.length);
    console.log("🔍 Other users list:", allOtherUsers.map(u => ({ name: u.name, id: u._id })));
    
    const [users, connections] = await Promise.all([
      User.find({
      _id: { $ne: currentUser._id },
      ...locationQuery
      }).select("name email role headline company skills interests location profilePhoto"),
      Connection.find({
        $or: [{ requester: currentUser._id }, { recipient: currentUser._id }]
      })
    ]);
    
    console.log("🔍 Found users after location filter:", users.length);
    console.log("🔍 User locations:", users.map(u => ({ name: u.name, location: u.location })));

    // If no nearby users found, get all users as fallback
    let finalUsers = users;
    if (users.length === 0) {
      console.log("🔍 No nearby users found, getting all users as fallback");
      finalUsers = allOtherUsers; // Use the already fetched users
      console.log("🔍 Fallback users found:", finalUsers.length);
    }

    const statusMap = new Map();
    const acceptedIds = [];
    connections.forEach((connection) => {
      const requesterId = connection.requester.toString();
      const recipientId = connection.recipient.toString();
      const otherId = requesterId === req.user.id ? recipientId : requesterId;
      const direction = requesterId === req.user.id ? "outgoing" : "incoming";
      if (connection.status === "accepted") acceptedIds.push(otherId);
      statusMap.set(otherId, {
        connectionId: connection._id,
        connectionStatus: connection.status,
        connectionDirection: direction
      });
    });

    const secondDegreeConnections = acceptedIds.length
      ? await Connection.find({
          status: "accepted",
          $or: [{ requester: { $in: acceptedIds } }, { recipient: { $in: acceptedIds } }]
        })
      : [];

    const secondDegreeSet = new Set();
    const mutualMap = new Map();
    secondDegreeConnections.forEach((connection) => {
      const ids = [connection.requester.toString(), connection.recipient.toString()];
      const mutual = ids.find((id) => acceptedIds.includes(id));
      const other = ids.find((id) => id !== mutual);
      if (other && other !== req.user.id && !acceptedIds.includes(other)) {
        secondDegreeSet.add(other);
        mutualMap.set(other, (mutualMap.get(other) || 0) + 1);
      }
    });

    const matches = finalUsers
      .map((user) => {
        let matchScore = { score: 0, factors: { skills: 0, interests: 0, location: 0 } };
        
        // Only calculate match score if user has resume
        if (hasResume) {
          matchScore = calculateMatchScore(currentUser, user);
        }
        
        return {
          ...user.toObject(),
          distanceKm: getDistanceKm(currentUser.location, user.location),
          matchScore: matchScore.score,
          matchLabel: hasResume ? (
            matchScore.score >= 80
              ? "Best Match"
              : matchScore.score >= 60
                ? "Good Match"
                : "Low Match"
          ) : "No Resume",
          ...(statusMap.get(user._id.toString()) || {
            connectionStatus: "none",
            connectionDirection: ""
          }),
          connectionLevel: acceptedIds.includes(user._id.toString())
            ? "1st"
            : secondDegreeSet.has(user._id.toString())
              ? "2nd"
              : "Suggested",
          mutualConnections: mutualMap.get(user._id.toString()) || 0,
          hasResume: Boolean(user.resumeUrl) || (user.skills || []).length > 0
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json(matches);
  } catch (err) {
    next(err);
  }
};

const calculateProfileStrength = (user, stats = {}) => {
  const hasResume = Boolean(user.resumeUrl) || (user.skills || []).length > 0;
  const checks = [
    user.name,
    user.headline,
    user.about,
    user.profilePhoto,
    user.coverBanner,
    hasResume,
    user.skills?.length,
    user.interests?.length,
    user.experience?.length,
    user.education?.length,
    user.projects?.length,
    typeof user.location?.lat === "number",
    (stats.postsCount || 0) > 0,
    (stats.connectionsCount || 0) > 0
  ];

  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
};

const buildAiInsights = (user) => {
  const skills = normalizeTextArray(user?.skills);
  const role = user.role || "student";
  const commonCareerSkills = role === "recruiter"
    ? ["Talent sourcing", "Employer branding", "Interviewing"]
    : ["Communication", "Portfolio", "Interview preparation"];
  const missing = commonCareerSkills.filter((skill) => !skills.includes(skill.toLowerCase()));

  return {
    suggestedHeadline: user.headline || `${role === "recruiter" ? "Recruiter" : "Student"} open to meaningful connections`,
    skillGaps: missing,
    resumeAnalyzer: user.resumeUrl ? "Resume linked. Add measurable impact to improve recruiter response." : "Upload a resume URL to unlock stronger profile recommendations."
  };
};

const getSearchResults = async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) return res.json([]);

    const currentUserId = req.user.id;
    const directConnections = await Connection.find({
      status: "accepted",
      $or: [{ requester: currentUserId }, { recipient: currentUserId }]
    });

    const firstDegreeIds = directConnections.map((connection) =>
      connection.requester.toString() === currentUserId
        ? connection.recipient.toString()
        : connection.requester.toString()
    );

    const secondConnections = await Connection.find({
      status: "accepted",
      $or: [
        { requester: { $in: firstDegreeIds } },
        { recipient: { $in: firstDegreeIds } }
      ]
    });
    const secondDegreeIds = new Set();
    secondConnections.forEach((connection) => {
      [connection.requester.toString(), connection.recipient.toString()].forEach((id) => {
        if (id !== currentUserId && !firstDegreeIds.includes(id)) secondDegreeIds.add(id);
      });
    });

    const allowedIds = [...new Set([...firstDegreeIds, ...secondDegreeIds, currentUserId])];
    const users = await User.find({
      _id: { $in: allowedIds },
      $or: [
        { name: new RegExp(q, "i") },
        { skills: new RegExp(q, "i") },
        { company: new RegExp(q, "i") },
        { headline: new RegExp(q, "i") }
      ]
    }).select("-password");

    res.json(users.map((user) => {
      const id = user._id.toString();
      return {
        ...user.toObject(),
        connectionLevel: id === currentUserId ? "You" : firstDegreeIds.includes(id) ? "1st" : "2nd"
      };
    }));
  } catch (err) {
    next(err);
  }
};

const getSuggestedUsers = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ message: "User not found" });

    const nearby = await User.find({ _id: { $ne: currentUser._id } })
      .select("name email role headline company skills interests location profilePhoto")
      .limit(100);

    const suggestions = nearby
      .map((candidate) => ({
        ...candidate.toObject(),
        matchScore: calculateMatchScore(currentUser, candidate),
        distanceKm: getDistanceKm(currentUser.location, candidate.location)
      }))
      .sort((a, b) => (b.matchScore?.score || 0) - (a.matchScore?.score || 0))
      .slice(0, 12);

    res.json({
      bestMatch: suggestions[0] || null,
      suggestedUsers: suggestions
    });
  } catch (err) {
    next(err);
  }
};

const getGlobalSearch = async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) return res.json({ users: [], posts: [], jobs: [] });

    const regex = new RegExp(q, "i");
    const [users, posts, jobs] = await Promise.all([
      User.find({
        $or: [{ name: regex }, { headline: regex }, { company: regex }, { skills: regex }, { interests: regex }]
      })
        .select("name email role headline company skills interests profilePhoto")
        .limit(10),
      Post.find({
        $or: [{ content: regex }, { interests: regex }, { location: regex }]
      })
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(10),
      Job.find({
        $or: [{ title: regex }, { company: regex }, { description: regex }, { skills: regex }, { location: regex }]
      })
        .populate("recruiter", "name email company role")
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    res.json({ users, posts, jobs });
  } catch (err) {
    next(err);
  }
};

// Upload profile photo
const uploadProfilePhoto = async (req, res, next) => {
  try {
    console.log('🔍 BACKEND DEBUG: Profile photo upload started');
    console.log('🔍 BACKEND DEBUG: req.file:', req.file);
    console.log('🔍 BACKEND DEBUG: req.user:', req.user);
    
    if (!req.file) {
      console.log('🔍 BACKEND DEBUG: No file uploaded');
      return res.status(400).json({ message: "No file uploaded" });
    }

    const currentUser = req.user.id;
    const profilePhotoUrl = `/uploads/profiles/${req.file.filename}`;

    console.log('🔍 BACKEND DEBUG: Saving profile photo:', profilePhotoUrl);
    console.log('🔍 BACKEND DEBUG: User ID:', currentUser);

    const updatedUser = await User.findByIdAndUpdate(
      currentUser,
      { profilePhoto: profilePhotoUrl },
      { new: true, runValidators: true }
    );

    console.log('🔍 BACKEND DEBUG: User updated successfully');
    console.log('✅ Profile photo upload completed');

    res.json({ 
      message: "Profile photo uploaded successfully",
      profilePhoto: profilePhotoUrl,
      user: updatedUser
    });
  } catch (err) {
    console.log('🔍 BACKEND DEBUG: Profile photo upload error:', err);
    next(err);
  }
};

// Upload cover banner
const uploadCoverBanner = async (req, res, next) => {
  try {
    console.log('🔍 BACKEND DEBUG: Cover banner upload started');
    console.log('🔍 BACKEND DEBUG: req.file:', req.file);
    console.log('🔍 BACKEND DEBUG: req.user:', req.user);
    
    if (!req.file) {
      console.log('🔍 BACKEND DEBUG: No file uploaded');
      return res.status(400).json({ message: "No file uploaded" });
    }

    const currentUser = req.user.id;
    const coverBannerUrl = `/uploads/profiles/${req.file.filename}`;

    console.log('🔍 BACKEND DEBUG: Saving cover banner:', coverBannerUrl);
    console.log('🔍 BACKEND DEBUG: User ID:', currentUser);

    const updatedUser = await User.findByIdAndUpdate(
      currentUser,
      { coverBanner: coverBannerUrl },
      { new: true, runValidators: true }
    );

    console.log('🔍 BACKEND DEBUG: User updated successfully');
    console.log('✅ Cover banner upload completed');

    res.json({ 
      message: "Cover banner uploaded successfully",
      coverBanner: coverBannerUrl,
      user: updatedUser
    });
  } catch (err) {
    console.log('🔍 BACKEND DEBUG: Cover banner upload error:', err);
    next(err);
  }
};

module.exports = {
  getCurrentUser,
  updateCurrentUser,
  getNearbyUsers,
  getSearchResults,
  getSuggestedUsers,
  getGlobalSearch,
  uploadProfilePhoto,
  uploadCoverBanner
};
