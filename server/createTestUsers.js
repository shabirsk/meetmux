const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const testUsers = [
  {
    name: "Sarah Johnson",
    email: "sarah@test.com",
    password: "password123",
    role: "student",
    headline: "Computer Science Student | Software Developer",
    company: "University",
    skills: ["JavaScript", "React", "Node.js", "Python", "MongoDB", "HTML", "CSS"],
    interests: ["Web Development", "Machine Learning", "UI/UX Design", "Open Source"],
    location: { lat: 40.7128, lng: -74.0060 },
    about: "Passionate computer science student with experience in full-stack development. Looking for internship opportunities and networking with fellow developers.",
    resumeUrl: "/uploads/profiles/sarah_resume.pdf"
  },
  {
    name: "Michael Chen",
    email: "michael@test.com", 
    password: "password123",
    role: "student",
    headline: "Data Science Major | AI Enthusiast",
    company: "Tech University",
    skills: ["Python", "Machine Learning", "Data Analysis", "TensorFlow", "SQL", "R", "Tableau"],
    interests: ["Artificial Intelligence", "Data Science", "Research", "Neural Networks", "Big Data"],
    location: { lat: 40.7580, lng: -73.9855 },
    about: "Data science student focused on machine learning and AI. Experienced in building predictive models and data visualization.",
    resumeUrl: "/uploads/profiles/michael_resume.pdf"
  },
  {
    name: "Emily Rodriguez",
    email: "emily@test.com",
    password: "password123", 
    role: "student",
    headline: "Product Design Student | UX Research",
    company: "Design Institute",
    skills: ["UI Design", "UX Research", "Figma", "Adobe XD", "Prototyping", "User Testing", "Design Systems"],
    interests: ["User Experience", "Product Design", "Research", "Design Thinking", "Accessibility"],
    location: { lat: 40.7489, lng: -73.9680 },
    about: "Design student passionate about creating user-centered experiences. Skilled in both UI design and UX research methodologies.",
    resumeUrl: "/uploads/profiles/emily_resume.pdf"
  },
  {
    name: "David Kim",
    email: "david@test.com",
    password: "password123",
    role: "student", 
    headline: "Software Engineering Student | Cloud Computing",
    company: "Engineering School",
    skills: ["Java", "Spring Boot", "AWS", "Docker", "Kubernetes", "Microservices", "PostgreSQL"],
    interests: ["Cloud Computing", "DevOps", "System Design", "Backend Development", "Architecture"],
    location: { lat: 40.7614, lng: -73.9776 },
    about: "Software engineering student with focus on cloud-native applications and distributed systems. Experienced with AWS and containerization.",
    resumeUrl: "/uploads/profiles/david_resume.pdf"
  },
  {
    name: "Lisa Thompson",
    email: "lisa@test.com",
    password: "password123",
    role: "student",
    headline: "Marketing Student | Digital Strategy",
    company: "Business School",
    skills: ["Digital Marketing", "SEO", "Content Strategy", "Social Media", "Analytics", "Google Ads", "Email Marketing"],
    interests: ["Marketing Technology", "Growth Hacking", "Content Creation", "Brand Strategy", "Data Analytics"],
    location: { lat: 40.7831, lng: -73.9712 },
    about: "Marketing student specializing in digital strategies and data-driven campaigns. Passionate about the intersection of technology and marketing.",
    resumeUrl: "/uploads/profiles/lisa_resume.pdf"
  }
];

async function createTestUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🔗 Connected to MongoDB');

    // Clear existing test users
    await User.deleteMany({ email: { $in: testUsers.map(u => u.email) } });
    console.log('🧹 Cleared existing test users');

    // Hash passwords for test users
    const usersWithHashedPasswords = await Promise.all(
      testUsers.map(async (user) => {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        return { ...user, password: hashedPassword };
      })
    );

    // Create new test users
    const createdUsers = await User.insertMany(usersWithHashedPasswords);
    console.log(`✅ Created ${createdUsers.length} test users:`);
    
    createdUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name} (${user.email}) - Skills: ${user.skills.length}, Interests: ${user.interests.length}`);
    });

    console.log('\n🎉 Test users created successfully!');
    console.log('📧 You can now login with any of these test accounts:');
    console.log('   Email: sarah@test.com, michael@test.com, emily@test.com, david@test.com, lisa@test.com');
    console.log('   Password: password123');

  } catch (error) {
    console.error('❌ Error creating test users:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

createTestUsers();
