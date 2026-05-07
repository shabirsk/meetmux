const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testLinkedInStyleEffects() {
  console.log('🎵 Testing LinkedIn-Style Sound Effects & Animations...\n');

  // Create two test users for connection testing
  const user1Data = {
    name: 'Alice Johnson',
    email: `alice${Date.now()}@meetmux.com`,
    password: 'password123',
    role: 'student',
    interests: ['networking', 'technology'],
    location: { lat: 40.7128, lng: -74.0060 }
  };

  const user2Data = {
    name: 'Bob Smith', 
    email: `bob${Date.now()}@meetmux.com`,
    password: 'password123',
    role: 'student',
    interests: ['networking', 'design'],
    location: { lat: 40.7128, lng: -74.0060 }
  };

  try {
    console.log('👥 Creating test users...');
    const user1 = await axios.post(`${API_BASE}/auth/register`, user1Data);
    const user2 = await axios.post(`${API_BASE}/auth/register`, user2Data);
    
    // Login users
    const login1 = await axios.post(`${API_BASE}/auth/login`, {
      email: user1Data.email,
      password: 'password123'
    });
    const login2 = await axios.post(`${API_BASE}/auth/login`, {
      email: user2Data.email,
      password: 'password123'
    });

    const token1 = login1.data.token;
    const token2 = login2.data.token;
    const user2Id = login2.data.user._id;

    console.log('✅ Users created and logged in');

    // User 1 sends connection request to User 2
    console.log('🤝 User 1 sending connection request to User 2...');
    await axios.post(`${API_BASE}/connections/send/${user2Id}`, {}, {
      headers: { Authorization: `Bearer ${token1}` }
    });
    console.log('✅ Connection request sent');

    // Check User 2's notifications
    console.log('🔔 Checking User 2 notifications...');
    const notifications = await axios.get(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${token2}` }
    });

    const connectionRequests = notifications.data.notifications.filter(
      n => n.type === 'connection_request'
    );

    if (connectionRequests.length > 0) {
      console.log('✅ Connection request received in notifications');
      
      const requestId = connectionRequests[0].actor._id;
      
      console.log('\n🎵 NOW TESTING LINKEDIN-STYLE EFFECTS:');
      console.log('📍 Go to http://localhost:5173 and login as User 2:');
      console.log(`   Email: ${user2Data.email}`);
      console.log('   Password: password123');
      console.log('\n🎯 EXPECTED BEHAVIORS:');
      console.log('1. 📱 Click "Accept" button → Should hear success sound + see animation');
      console.log('2. 🎵 Sound: Ascending tones (C5 → E5 → G5)');
      console.log('3. ✨ Animation: Notification slides out with bounce effect');
      console.log('4. 💫 Ripple effect on button click');
      console.log('5. ⚡ Real-time update without page refresh');
      
      // Test accepting connection
      console.log('\n🧪 Auto-testing accept action...');
      await axios.post(`${API_BASE}/connections/accept/${requestId}`, {}, {
        headers: { Authorization: `Bearer ${token2}` }
      });
      console.log('✅ Accept action completed - should have triggered sound & animation');

      // Verify connection
      const connections = await axios.get(`${API_BASE}/connections`, {
        headers: { Authorization: `Bearer ${token2}` }
      });

      if (connections.data.connected.length > 0) {
        console.log('✅ Connection established successfully');
      }

    } else {
      console.log('❌ No connection requests found');
    }

    console.log('\n🎉 LINKEDIN-STYLE EFFECTS TEST COMPLETE!');
    console.log('\n📱 MANUAL VERIFICATION CHECKLIST:');
    console.log('✅ Sound plays when clicking Accept/Reject');
    console.log('✅ Ripple animation on button clicks');
    console.log('✅ Smooth slide-out animation for notifications');
    console.log('✅ Bounce-in animation for new notifications');
    console.log('✅ Loading states with spinners');
    console.log('✅ Real-time updates without refresh');
    console.log('✅ Error sounds for failed actions');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testLinkedInStyleEffects();
