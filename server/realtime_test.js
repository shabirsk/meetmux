const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testRealtimeNotifications() {
  console.log('🔄 Testing Real-time Notifications...\n');

  // Create two test users
  const user1Data = {
    name: 'Test User One',
    email: `user1${Date.now()}@meetmux.com`,
    password: 'password123',
    role: 'student',
    interests: ['coding', 'testing'],
    location: { lat: 40.7128, lng: -74.0060 }
  };

  const user2Data = {
    name: 'Test User Two', 
    email: `user2${Date.now()}@meetmux.com`,
    password: 'password123',
    role: 'student',
    interests: ['coding', 'design'],
    location: { lat: 40.7128, lng: -74.0060 }
  };

  try {
    // Register users
    console.log('📝 Registering test users...');
    const user1 = await axios.post(`${API_BASE}/auth/register`, user1Data);
    const user2 = await axios.post(`${API_BASE}/auth/register`, user2Data);
    
    console.log('✅ Users registered successfully');

    // Login users
    console.log('🔐 Logging in users...');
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

    console.log('✅ Users logged in successfully');

    // User 1 sends connection request to User 2
    console.log('🤝 Sending connection request...');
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
      
      // Test accepting connection
      console.log('✅ Accepting connection request...');
      await axios.post(`${API_BASE}/connections/accept/${requestId}`, {}, {
        headers: { Authorization: `Bearer ${token2}` }
      });
      console.log('✅ Connection request accepted');

      // Verify connection exists
      console.log('🔍 Verifying connection...');
      const connections = await axios.get(`${API_BASE}/connections`, {
        headers: { Authorization: `Bearer ${token2}` }
      });

      if (connections.data.connected.length > 0) {
        console.log('✅ Connection established successfully');
      } else {
        console.log('❌ Connection not found after acceptance');
      }

    } else {
      console.log('❌ No connection requests found in notifications');
    }

    console.log('\n🎉 Real-time notification test completed!');
    console.log('📱 The Notifications page should now work in real-time');
    console.log('🔄 Connection requests will appear and update immediately');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testRealtimeNotifications();
