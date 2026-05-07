const Job = require("../models/Job");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { calculateMatchScore } = require("../utils/matchScore");

// Calculate match score between user and job
const calculateJobMatchScore = (user, job) => {
  if (!user || !job) return { score: 0 };

  let score = 0;
  let factors = {
    skills: 0,
    interests: 0,
    location: 0
  };

  // SKILLS MATCH - 70% weight
  if (user.skills && job.skills) {
    const userSkills = user.skills.map(s => s.toLowerCase().trim());
    const jobSkills = job.skills.map(s => s.toLowerCase().trim());
    
    const commonSkills = userSkills.filter(skill => 
      jobSkills.some(jobSkill => 
        jobSkill.includes(skill) || skill.includes(jobSkill)
      )
    );
    
    const skillsMatch = jobSkills.length > 0 ? (commonSkills.length / jobSkills.length) * 70 : 0;
    factors.skills = Math.min(skillsMatch, 70);
  }

  // INTERESTS MATCH - 20% weight (based on job description)
  if (user.interests && job.description) {
    const userInterests = user.interests.map(i => i.toLowerCase().trim());
    const jobDesc = job.description.toLowerCase();
    
    const matchingInterests = userInterests.filter(interest => 
      jobDesc.includes(interest)
    );
    
    const interestsMatch = userInterests.length > 0 ? (matchingInterests.length / userInterests.length) * 20 : 0;
    factors.interests = Math.min(interestsMatch, 20);
  }

  // LOCATION PROXIMITY - 10% weight (if job location matches user location preference)
  if (user.location && job.location) {
    // Simple location match - if job location contains user's city/state
    const userLocation = `${user.location.lat},${user.location.lng}`; // Simplified for demo
    const jobLocation = job.location.toLowerCase();
    
    // Check if job location contains common location keywords
    const locationKeywords = ['remote', 'hybrid', 'onsite'];
    const hasLocationMatch = locationKeywords.some(keyword => jobLocation.includes(keyword)) || 
                           jobLocation.includes('remote') || 
                           jobLocation.includes('hybrid');
    
    factors.location = hasLocationMatch ? 10 : 5; // Partial match for onsite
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

const createJob = async (req, res, next) => {
  try {
    const recruiter = await User.findById(req.user.id);
    if (!recruiter) return res.status(404).json({ message: "User not found" });
    if (recruiter.role !== "recruiter") {
      return res.status(403).json({ message: "Only recruiters can post jobs" });
    }

    const { title, company, location, type, description, skills = [] } = req.body;
    const job = await Job.create({
      recruiter: req.user.id,
      title,
      company,
      location,
      type,
      description,
      skills
    });

    res.status(201).json(await job.populate("recruiter", "name email company role"));
  } catch (err) {
    next(err);
  }
};

const getJobs = async (req, res, next) => {
  try {
    const mode = String(req.query.mode || "").toLowerCase();
    const query = {};
    if (mode === "student") {
      query.type = { $in: ["Internship", "Part-time"] };
    }

    let jobs = await Job.find(query)
      .populate("recruiter", "name email company role")
      .sort({ createdAt: -1 });

    // Add match scores for student users
    if (req.user && req.user.role === "student") {
      const currentUser = await User.findById(req.user.id);
      const hasResume = Boolean(currentUser?.resumeUrl) || (currentUser?.skills || []).length > 0;
      const resumeSkills = (currentUser?.skills || []).map((skill) => String(skill).toLowerCase());

      jobs = jobs.map(job => {
        const matchScore = calculateJobMatchScore(currentUser, job);
        const normalizedJobSkills = (job.skills || []).map((skill) => String(skill).toLowerCase());
        const skillOverlap = normalizedJobSkills.some((jobSkill) =>
          resumeSkills.some((userSkill) => jobSkill.includes(userSkill) || userSkill.includes(jobSkill))
        );
        return {
          ...job.toObject(),
          matchScore: matchScore.score,
          userCanConnect: matchScore.score >= 60,
          userCanApply: matchScore.score >= 60,
          instantApply: matchScore.score >= 80,
          autoShortlisted: matchScore.score >= 80,
          hasResume,
          relevantToResume: hasResume ? skillOverlap : false
        };
      })
      .filter((job) => !job.hasResume || job.relevantToResume)
      .sort((a, b) => b.matchScore - a.matchScore);
    }

    res.json(jobs);
  } catch (err) {
    next(err);
  }
};

const applyJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const alreadyApplied = job.applicants.some((item) => item.user.toString() === req.user.id);
    const currentUser = await User.findById(req.user.id);
    const matchScore = calculateJobMatchScore(currentUser, job);
    const canConnect = matchScore.score >= 60;
    const canApply = matchScore.score >= 60;
    const instantApply = matchScore.score >= 80;

    if (!alreadyApplied) {
      if (!canApply) {
        return res.status(403).json({ 
          message: "Improve your skills to qualify for this opportunity",
          currentScore: matchScore.score,
          requiredScore: 60,
          missingSkills: matchScore.factors.skills < 70 ? "Skills need improvement" : null
        });
      }

      // Add applicant with match score
      job.applicants.push({ 
        user: req.user.id, 
        matchScore: matchScore.score,
        status: instantApply ? "shortlisted" : "applied",
        instantShortlisted: instantApply,
        appliedAt: new Date()
      });
      await job.save();
      
      // 🚀 CRITICAL: Create connection between applicant and recruiter
      const Connection = require("../models/Connection");
      const Message = require("../models/Message");
      
      let connection = await Connection.findOne({
        $or: [
          { requester: req.user.id, recipient: job.recruiter },
          { requester: job.recruiter, recipient: req.user.id }
        ]
      });

      if (!connection) {
        // Auto-connect applicant with recruiter
        connection = await Connection.create({
          requester: req.user.id,
          recipient: job.recruiter,
          status: instantApply ? "accepted" : "pending"
        });

        // 🚀 CRITICAL: Create chat room for accepted connections
        if (instantApply && connection.status === "accepted") {
          await Message.create({
            sender: req.user.id,
            receiver: job.recruiter,
            content: `Hi! I applied for the ${job.title} position and was instantly shortlisted. I'd love to discuss this opportunity further.`,
            type: "text"
          });
        }
      } else if (connection.status === "pending" && instantApply) {
        // Auto-accept connection for high matches
        connection.status = "accepted";
        await connection.save();
        
        // Create chat room for newly accepted connection
        await Message.create({
          sender: req.user.id,
          receiver: job.recruiter,
          content: `Hi! I applied for the ${job.title} position and was instantly shortlisted. I'd love to discuss this opportunity further.`,
          type: "text"
        });
      }
      
      await Notification.create({
        user: job.recruiter,
        actor: req.user.id,
        job: job._id,
        type: "job_application",
        message: instantApply
          ? `instantly shortlisted for ${job.title} with ${matchScore.score}% match`
          : `applied to ${job.title} with ${matchScore.score}% match`,
        matchScore: matchScore.score
      });

      // Notify about connection creation
      if (connection.status === "accepted") {
        await Notification.create({
          user: job.recruiter,
          actor: req.user.id,
          type: "connection_accepted",
          message: `You're now connected with ${currentUser.name} - chat enabled!`
        });
        
        await Notification.create({
          user: req.user.id,
          actor: job.recruiter,
          type: "connection_accepted",
          message: `You're now connected with the recruiter for ${job.title} - chat enabled!`
        });
      }
    }
    
    res.json({
      ...job.toObject(),
      matchScore: matchScore.score,
      userCanConnect: canConnect,
      userCanApply: canApply,
      instantApply,
      autoShortlisted: instantApply,
      applicationStatus: instantApply ? "shortlisted" : "applied",
      appliedAt: new Date(),
      message: instantApply ? "🎉 You are shortlisted instantly!" : "Application submitted successfully."
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createJob, getJobs, applyJob };
