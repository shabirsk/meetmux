const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function fixConnectionTest() {
  console.log('🔧 Fixing connection test with same users...\n');

  try {
    // Create two users and keep track of them
    const user1Data = {
      name: 'Fix User One',
      email: `fix1${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    const user2Data = {
      name: 'Fix User Two', 
      email: `fix2${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    // Register users
    console.log('Creating users...');
    await axios.post(`${API_BASE}/auth/register`, user1Data);
    await axios.post(`${API_BASE}/auth/register`, user2Data);

    // Login users
    console.log('Logging in users...');
    const login1 = await axios.post(`${API_BASE}/auth/login`, {
      email: user1Data.email,
      password: 'password123'
    });

    const login2 = await axios.post(`${API_BASE}/auth/login`, {
      email: user2Data.email,
      password: 'password123'
    });

    console.log('User1 ID:', login1.data.user._id);
    console.log('User2 ID:', login2.data.user._id);

    // User 1 sends connection request to User 2
    console.log('User1 sending connection request to User2...');
    const sendResult = await axios.post(`${API_BASE}/connections/send/${login2.data.user._id}`, {}, {
      headers: { Authorization: `Bearer ${login1.data.token}` }
    });

    console.log('Connection request sent!');

    // Check User 2's notifications
    console.log('Checking User2 notifications...');
    const notifications = await axios.get(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${login2.data.token}` }
    });

    const connectionRequests = notifications.data.notifications.filter(
      n => n.type === 'connection_request'
    );

    if (connectionRequests.length > 0) {
      console.log('✅ Connection request found in notifications!');
      console.log('Actor ID:', connectionRequests[0].actor._id);
      console.log('User2 ID:', login2.data.user._id);
      
      // Test accepting connection
      console.log('Testing accept connection...');
      try {
        const acceptResult = await axios.post(`${API_BASE}/connections/accept/${connectionRequests[0].actor._id}`, {}, {
          headers: { Authorization: `Bearer ${login2.data.token}` }
        });
        console.log('🎉 SUCCESS! Connection accepted:', acceptResult.data.status);
        
      } catch (acceptError) {
        console.log('❌ Accept failed:', acceptError.response?.data?.message);
      }
    }

    console.log('\n🎯 TEST READY FOR BROWSER:');
    console.log('Login as User2:');
    console.log('Email:', user2Data.email);
    console.log('Password: password123');

  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
}

fixConnectionTest();
