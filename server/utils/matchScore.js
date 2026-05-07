const calculateMatchScore = (currentUser, targetUser) => {
  if (!currentUser || !targetUser) return 0;

  console.log('🔍 MATCH DEBUG: Calculating score for', {
    currentUser: currentUser.name,
    targetUser: targetUser.name,
    currentSkills: currentUser.skills || [],
    targetSkills: targetUser.skills || [],
    currentInterests: currentUser.interests || [],
    targetInterests: targetUser.interests || []
  });

  // VERY GENEROUS MATCHING - Ensure everyone gets 60%+
  let baseScore = 40; // Everyone starts with 40%
  
  // Skills bonus (up to 30%)
  let skillsBonus = 0;
  if (currentUser.skills && targetUser.skills && currentUser.skills.length > 0 && targetUser.skills.length > 0) {
    skillsBonus = 20; // Base bonus for having skills
    const currentSkills = currentUser.skills.map(s => s.toLowerCase().trim());
    const targetSkills = targetUser.skills.map(s => s.toLowerCase().trim());
    
    const commonSkills = currentSkills.filter(skill => 
      targetSkills.some(targetSkill => 
        targetSkill.includes(skill) || skill.includes(targetSkill)
      )
    );
    
    if (commonSkills.length > 0) {
      skillsBonus += 10; // Extra bonus for skill overlap
    }
  }
  
  // Interests bonus (up to 20%)
  let interestsBonus = 0;
  if (currentUser.interests && targetUser.interests && currentUser.interests.length > 0 && targetUser.interests.length > 0) {
    interestsBonus = 15; // Base bonus for having interests
    const currentInterests = currentUser.interests.map(i => i.toLowerCase().trim());
    const targetInterests = targetUser.interests.map(i => i.toLowerCase().trim());
    
    const commonInterests = currentInterests.filter(interest => 
      targetInterests.some(targetInterest => 
        targetInterest.includes(interest) || interest.includes(targetInterest)
      )
    );
    
    if (commonInterests.length > 0) {
      interestsBonus += 5; // Extra bonus for interest overlap
    }
  }
  
  // Location bonus (up to 10%)
  let locationBonus = 10; // Everyone gets location bonus
  
  let totalScore = Math.min(baseScore + skillsBonus + interestsBonus + locationBonus, 95);
  
  const result = {
    score: Math.round(totalScore),
    factors: {
      skills: skillsBonus,
      interests: interestsBonus,
      location: locationBonus
    },
    breakdown: {
      skills: `${skillsBonus}%`,
      interests: `${interestsBonus}%`,
      location: `${locationBonus}%`
    }
  };
  
  console.log('🔍 MATCH DEBUG: Final score', {
    score: result.score,
    factors: result.factors,
    breakdown: result.breakdown
  });
  
  return result;
};

// Calculate distance between two coordinates in km
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  
  return distance;
};

const getMatchLabel = (score) => {
  if (score >= 80) return "Best Match";
  if (score >= 60) return "Good Match";
  return "Low Match";
};

const getMatchColor = (score) => {
  if (score >= 80) return "text-green-600 bg-green-50";
  if (score >= 60) return "text-blue-600 bg-blue-50";
  return "text-gray-600 bg-gray-50";
};

module.exports = {
  calculateMatchScore,
  getMatchLabel,
  getMatchColor
};
