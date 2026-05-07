const generatePersonalizedFeed = async (currentUser, allUsers, allJobs, allPosts) => {
  if (!currentUser) return [];

  const feed = [];
  const userSkills = currentUser.skills || [];
  const userInterests = currentUser.interests || [];
  const userRole = currentUser.role || "student";

  // 1. JOB RECOMMENDATIONS (Based on skills)
  const jobRecommendations = allJobs
    .filter(job => {
      if (userRole !== "student") return false;
      
      const jobSkills = job.skills || [];
      const skillMatch = jobSkills.some(jobSkill => 
        userSkills.some(userSkill => 
          jobSkill.toLowerCase().includes(userSkill.toLowerCase()) || 
          userSkill.toLowerCase().includes(jobSkill.toLowerCase())
        )
      );
      
      return skillMatch;
    })
    .map(job => {
      const matchScore = calculateJobMatchScore(currentUser, job);
      return {
        type: "job_recommendation",
        id: job._id,
        title: job.title,
        company: job.company,
        location: job.location,
        description: job.description,
        skills: job.skills,
        matchScore: matchScore.score,
        matchLabel: getMatchLabel(matchScore.score),
        postedBy: job.recruiter?.name,
        postedAt: job.createdAt,
        relevance: "high"
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5); // Top 5 job recommendations

  feed.push(...jobRecommendations);

  // 2. CONTENT RECOMMENDATIONS (Based on interests)
  const relevantPosts = allPosts
    .filter(post => {
      const postInterests = post.interests || [];
      const postTags = post.tags || [];
      
      const interestMatch = postInterests.some(interest => 
        userInterests.some(userInterest => 
          interest.toLowerCase().includes(userInterest.toLowerCase()) || 
          userInterest.toLowerCase().includes(interest.toLowerCase())
        )
      ) || postTags.some(tag => 
        userInterests.some(userInterest => 
          tag.toLowerCase().includes(userInterest.toLowerCase()) || 
          userInterest.toLowerCase().includes(tag.toLowerCase())
        )
      );
      
      return interestMatch;
    })
    .map(post => ({
      type: "content_recommendation",
      id: post._id,
      title: post.content?.substring(0, 100) + "...",
      author: post.user?.name,
      content: post.content,
      interests: post.interests,
      tags: post.tags,
      likes: post.likes?.length || 0,
      comments: post.comments?.length || 0,
      relevance: "medium",
      postedAt: post.createdAt
    }))
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 3); // Top 3 content recommendations

  feed.push(...relevantPosts);

  // 3. SKILL-BASED OPPORTUNITIES
  const skillOpportunities = generateSkillBasedOpportunities(userSkills, userInterests);
  feed.push(...skillOpportunities);

  // 4. NETWORK GROWTH SUGGESTIONS
  const networkSuggestions = generateNetworkSuggestions(currentUser, allUsers);
  feed.push(...networkSuggestions);

  // 5. LEARNING RECOMMENDATIONS
  const learningRecommendations = generateLearningRecommendations(userSkills, userInterests);
  feed.push(...learningRecommendations);

  return feed.sort((a, b) => {
    // Sort by relevance and recency
    const relevanceOrder = { high: 3, medium: 2, low: 1 };
    const scoreA = relevanceOrder[a.relevance] || 0;
    const scoreB = relevanceOrder[b.relevance] || 0;
    
    if (scoreA !== scoreB) return scoreB - scoreA;
    return new Date(b.postedAt) - new Date(a.postedAt);
  });
};

const generateSkillBasedOpportunities = (skills, interests) => {
  const opportunities = [];
  
  // Skill-based opportunities
  const skillOpportunities = [
    {
      title: "Advanced JavaScript Course",
      description: "Master modern JavaScript frameworks and libraries",
      skills: ["JavaScript", "React", "Node.js"],
      type: "learning",
      relevance: "high"
    },
    {
      title: "Full-Stack Development Workshop",
      description: "Build end-to-end applications with modern stack",
      skills: ["React", "Node.js", "MongoDB"],
      type: "workshop",
      relevance: "high"
    },
    {
      title: "Remote JavaScript Developer Positions",
      description: "Companies hiring developers with your skill set",
      skills: ["JavaScript", "React", "TypeScript"],
      type: "job",
      relevance: "high"
    }
  ];

  // Filter based on user skills
  const relevantOpportunities = skillOpportunities.filter(opp => 
    opp.skills.some(oppSkill => 
      skills.some(userSkill => 
        userSkill.toLowerCase().includes(oppSkill.toLowerCase()) || 
        oppSkill.toLowerCase().includes(userSkill.toLowerCase())
      )
    )
  );

  return relevantOpportunities.map(opp => ({
    ...opp,
    type: "skill_opportunity",
    id: `skill_${opp.title.replace(/\s+/g, '_').toLowerCase()}`,
    postedAt: new Date()
  }));
};

const generateNetworkSuggestions = (currentUser, allUsers) => {
  const suggestions = [];
  
  // Find users with similar skills
  const similarUsers = allUsers
    .filter(user => {
      if (user._id.toString() === currentUser._id.toString()) return false;
      
      const userSkills = user.skills || [];
      const currentUserSkills = currentUser.skills || [];
      
      const commonSkills = userSkills.filter(skill => 
        currentUserSkills.some(currentUserSkill => 
          skill.toLowerCase().includes(currentUserSkill.toLowerCase()) || 
          currentUserSkill.toLowerCase().includes(skill.toLowerCase())
        )
      );
      
      return commonSkills.length >= 2; // At least 2 common skills
    })
    .slice(0, 3);

  similarUsers.forEach(user => {
    suggestions.push({
      type: "network_suggestion",
      id: user._id,
      name: user.name,
      headline: user.headline,
      company: user.company,
      skills: user.skills,
      connectionStatus: "none",
      reason: "Similar skills and interests",
      relevance: "medium"
    });
  });

  return suggestions;
};

const generateLearningRecommendations = (skills, interests) => {
  const recommendations = [];
  
  // Skill-based learning
  const learningPaths = {
    "JavaScript": ["Advanced JavaScript", "TypeScript", "React Patterns"],
    "React": ["React Native", "Next.js", "React Performance"],
    "Node.js": ["Microservices", "GraphQL", "Node.js Security"],
    "Python": ["Django", "FastAPI", "Data Science"],
    "Design": ["UI/UX Principles", "Figma Advanced", "Design Systems"]
  };

  skills.forEach(skill => {
    const path = learningPaths[skill];
    if (path) {
      path.forEach(course => {
        recommendations.push({
          type: "learning_recommendation",
          id: `learn_${skill}_${course.replace(/\s+/g, '_').toLowerCase()}`,
          title: course,
          description: `Advance your ${skill} skills with this ${course}`,
          skill: skill,
          category: "learning",
          relevance: "medium",
          postedAt: new Date()
        });
      });
    }
  });

  // Interest-based learning
  const interestLearning = {
    "technology": ["AI/ML Basics", "Blockchain Fundamentals", "Cloud Computing"],
    "business": ["Entrepreneurship", "Product Management", "Business Analytics"],
    "design": ["Advanced Design Techniques", "Portfolio Building", "Design Thinking"]
  };

  interests.forEach(interest => {
    const category = Object.keys(interestLearning).find(cat => 
      interest.toLowerCase().includes(cat.toLowerCase())
    );
    
    if (category) {
      interestLearning[category].forEach(course => {
        recommendations.push({
          type: "learning_recommendation",
          id: `interest_${interest}_${course.replace(/\s+/g, '_').toLowerCase()}`,
          title: course,
          description: `Learn ${course} related to ${interest}`,
          interest: interest,
          category: "interest_based",
          relevance: "low",
          postedAt: new Date()
        });
      });
    }
  });

  return recommendations;
};

const getMatchLabel = (score) => {
  if (score >= 80) return "Best Match";
  if (score >= 60) return "Good Match";
  return "Low Match";
};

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

  // INTERESTS MATCH - 20% weight
  if (user.interests && job.description) {
    const userInterests = user.interests.map(i => i.toLowerCase().trim());
    const jobDesc = job.description.toLowerCase();
    
    const matchingInterests = userInterests.filter(interest => 
      jobDesc.includes(interest)
    );
    
    const interestsMatch = userInterests.length > 0 ? (matchingInterests.length / userInterests.length) * 20 : 0;
    factors.interests = Math.min(interestsMatch, 20);
  }

  // LOCATION PROXIMITY - 10% weight
  if (user.location && job.location) {
    const jobLocation = job.location.toLowerCase();
    
    // Check if job location contains remote/hybrid keywords
    const hasLocationMatch = jobLocation.includes('remote') || 
                           jobLocation.includes('hybrid') || 
                           jobLocation.includes('onsite');
    
    factors.location = hasLocationMatch ? 10 : 5;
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

module.exports = {
  generatePersonalizedFeed,
  generateSkillBasedOpportunities,
  generateNetworkSuggestions,
  generateLearningRecommendations
};
