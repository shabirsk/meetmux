const User = require("../models/User");
const Post = require("../models/Post");
const Job = require("../models/Job");
const { generatePersonalizedFeed } = require("../utils/feedEngine");

const getPersonalizedFeed = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ message: "User not found" });

    // Get all data for feed generation
    const [allUsers, allJobs, allPosts] = await Promise.all([
      User.find({ _id: { $ne: currentUser._id } })
        .select("name headline company skills interests location profilePhoto")
        .limit(50),
      Job.find()
        .populate("recruiter", "name email company role")
        .sort({ createdAt: -1 })
        .limit(20),
      Post.find()
        .populate("user", "name email profilePhoto")
        .sort({ createdAt: -1 })
        .limit(30)
    ]);

    // Generate personalized feed
    const feed = generatePersonalizedFeed(currentUser, allUsers, allJobs, allPosts);

    res.json({
      feed,
      user: {
        ...currentUser,
        hasResume: currentUser.skills && currentUser.skills.length > 0
      },
      meta: {
        totalItems: feed.length,
        jobRecommendations: feed.filter(item => item.type === "job_recommendation").length,
        contentRecommendations: feed.filter(item => item.type === "content_recommendation").length,
        skillOpportunities: feed.filter(item => item.type === "skill_opportunity").length,
        networkSuggestions: feed.filter(item => item.type === "network_suggestion").length
      }
    });
  } catch (err) {
    next(err);
  }
};

const getFeedInsights = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ message: "User not found" });

    const insights = {
      skillGaps: analyzeSkillGaps(currentUser),
      careerSuggestions: generateCareerSuggestions(currentUser),
      learningPath: generateLearningPath(currentUser),
      marketTrends: await getMarketTrends()
    };

    res.json(insights);
  } catch (err) {
    next(err);
  }
};

const analyzeSkillGaps = (user) => {
  const userSkills = user.skills || [];
  const inDemandSkills = ["JavaScript", "React", "Node.js", "Python", "AWS", "Docker", "TypeScript", "MongoDB"];
  
  const gaps = inDemandSkills.filter(skill => 
    !userSkills.some(userSkill => 
      userSkill.toLowerCase().includes(skill.toLowerCase())
    )
  );

  return {
    missing: gaps,
    recommendations: gaps.map(skill => ({
      skill,
      importance: getSkillImportance(skill),
      learningResources: getLearningResources(skill)
    }))
  };
};

const generateCareerSuggestions = (user) => {
  const role = user.role || "student";
  const skills = user.skills || [];
  
  const suggestions = {
    student: [
      "Build portfolio projects with your skills",
      "Contribute to open source projects",
      "Get certifications in in-demand technologies",
      "Network with professionals in your field"
    ],
    recruiter: [
      "Post thought leadership content",
      "Share industry insights",
      "Engage with potential candidates"
    ]
  };

  return suggestions[role] || [];
};

const generateLearningPath = (user) => {
  const skills = user.skills || [];
  const interests = user.interests || [];
  
  return {
    currentLevel: assessSkillLevel(skills),
    nextSteps: generateNextSteps(skills, interests),
    estimatedTime: calculateLearningTime(skills),
    recommendedResources: getRecommendedResources(skills, interests)
  };
};

const getMarketTrends = async () => {
  try {
    const Job = require("../models/Job");
    const User = require("../models/User");
    
    // Get all jobs to analyze real trends
    const jobs = await Job.find().select("skills title description createdAt");
    const users = await User.find().select("skills role");
    
    // Analyze trending skills from real job data
    const skillFrequency = {};
    const industryKeywords = {};
    
    jobs.forEach(job => {
      // Count skill frequency
      (job.skills || []).forEach(skill => {
        const normalizedSkill = skill.toLowerCase().trim();
        skillFrequency[normalizedSkill] = (skillFrequency[normalizedSkill] || 0) + 1;
      });
      
      // Extract industry from job description
      const desc = (job.description || "").toLowerCase();
      const industries = ["tech", "healthcare", "finance", "education", "retail", "manufacturing", "consulting"];
      industries.forEach(ind => {
        if (desc.includes(ind)) {
          industryKeywords[ind] = (industryKeywords[ind] || 0) + 1;
        }
      });
    });
    
    // Sort skills by frequency and get top 5
    const trendingSkills = Object.entries(skillFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([skill]) => skill.charAt(0).toUpperCase() + skill.slice(1));
    
    // Get growing industries
    const growingIndustries = Object.entries(industryKeywords)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([industry]) => industry.charAt(0).toUpperCase() + industry.slice(1));
    
    // Count job postings by category
    const techJobs = jobs.filter(j => 
      /software|developer|engineer|programming|coding|web|app/i.test(j.title || "")
    ).length;
    const dataJobs = jobs.filter(j => 
      /data|analytics|ml|ai|machine learning|scientist/i.test(j.title || "")
    ).length;
    
    return {
      trendingSkills: trendingSkills.length > 0 ? trendingSkills : ["JavaScript", "React", "Node.js", "Python", "MongoDB"],
      growingIndustries: growingIndustries.length > 0 ? growingIndustries : ["Tech", "Healthcare", "Finance", "Education"],
      salaryInsights: {
        tech: techJobs > 0 ? `${techJobs} Software Developer positions available` : "Software Developer roles in demand",
        data: dataJobs > 0 ? `${dataJobs} Data Science roles posted` : "Data Science roles in high demand"
      },
      totalJobsAnalyzed: jobs.length,
      totalProfessionals: users.length,
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    // Fallback to dynamic defaults if database query fails
    return {
      trendingSkills: ["JavaScript", "React", "Node.js", "Python", "MongoDB"],
      growingIndustries: ["Technology", "Healthcare", "Finance", "Education"],
      salaryInsights: {
        tech: "Software Developer roles actively hiring",
        data: "Data Science positions available"
      },
      totalJobsAnalyzed: 0,
      totalProfessionals: 0,
      lastUpdated: new Date().toISOString()
    };
  }
};

const getSkillImportance = (skill) => {
  const importanceMap = {
    "JavaScript": "critical",
    "React": "critical", 
    "Node.js": "high",
    "Python": "high",
    "AWS": "medium",
    "TypeScript": "high"
  };
  
  return importanceMap[skill] || "low";
};

const getLearningResources = (skill) => {
  const resources = {
    "JavaScript": [
      { type: "course", title: "Advanced JavaScript", provider: "Coursera" },
      { type: "tutorial", title: "MDN Web Docs", provider: "Mozilla" }
    ],
    "React": [
      { type: "course", title: "React Advanced Patterns", provider: "Udemy" },
      { type: "documentation", title: "React Official Docs", provider: "React" }
    ],
    "Python": [
      { type: "course", title: "Python for Data Science", provider: "edX" },
      { type: "book", title: "Python Cookbook", provider: "O'Reilly" }
    ]
  };
  
  return resources[skill] || [];
};

const assessSkillLevel = (skills) => {
  if (skills.length === 0) return "beginner";
  if (skills.length <= 2) return "beginner";
  if (skills.length <= 5) return "intermediate";
  return "advanced";
};

const generateNextSteps = (skills, interests) => {
  return [
    "Complete 2-3 portfolio projects",
    "Get first internship or freelance work",
    "Network with 5-10 professionals",
    "Learn one advanced framework"
  ];
};

const calculateLearningTime = (skills) => {
  const weeksPerSkill = 4; // Average learning time
  return `${skills.length * weeksPerSkill} weeks (part-time)`;
};

const getRecommendedResources = (skills, interests) => {
  const allResources = [];
  
  // Skill-based resources
  skills.forEach(skill => {
    const resources = getLearningResources(skill);
    resources.forEach(resource => {
      allResources.push({
        ...resource,
        category: "skill_based",
        priority: "high"
      });
    });
  });
  
  // Interest-based resources
  interests.forEach(interest => {
    allResources.push({
      type: "resource",
      title: `${interest} Learning Path`,
      description: `Personalized learning for ${interest}`,
      category: "interest_based",
      priority: "medium"
    });
  });
  
  return allResources.slice(0, 10);
};

module.exports = {
  getPersonalizedFeed,
  getFeedInsights,
  analyzeSkillGaps,
  generateCareerSuggestions,
  generateLearningPath
};
