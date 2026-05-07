const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function clearAndFix() {
  console.log('🧹 Clearing old data and creating fresh connection...\n');

  try {
    // Create fresh users
    const user1Data = {
      name: 'Fresh User One',
      email: `fresh1${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    const user2Data = {
      name: 'Fresh User Two', 
      email: `fresh2${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    // Register users
    console.log('Creating fresh users...');
    await axios.post(`${API_BASE}/auth/register`, user1Data);
    await axios.post(`${API_BASE}/auth/register`, user2Data);

    // Login users
    console.log('Logging in fresh users...');
    const login1 = await axios.post(`${API_BASE}/auth/login`, {
      email: user1Data.email,
      password: 'password123'
    });

    const login2 = await axios.post(`${API_BASE}/auth/login`, {
      email: user2Data.email,
      password: 'password123'
    });

    console.log('✅ Fresh User1 ID:', login1.data.user._id);
    console.log('✅ Fresh User2 ID:', login2.data.user._id);

    // User 1 sends connection request to User 2
    console.log('🤝 User1 sending connection request to User2...');
    const sendResult = await axios.post(`${API_BASE}/connections/send/${login2.data.user._id}`, {}, {
      headers: { Authorization: `Bearer ${login1.data.token}` }
    });

    console.log('✅ Connection request sent!');

    // Check User 2's notifications
    console.log('🔔 Checking User2 notifications...');
    const notifications = await axios.get(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${login2.data.token}` }
    });

    const connectionRequests = notifications.data.notifications.filter(
      n => n.type === 'connection_request'
    );

    console.log('📊 Total notifications:', notifications.data.notifications.length);
    console.log('📊 Connection requests:', connectionRequests.length);

    if (connectionRequests.length > 0) {
      const request = connectionRequests[0];
      console.log('✅ Connection request found!');
      console.log('📋 Request details:');
      console.log('   Actor ID:', request.actor._id);
      console.log('   Actor Name:', request.actor.name);
      console.log('   User2 ID:', login2.data.user._id);
      console.log('   Message:', request.message);
      
      // Test accepting connection
      console.log('\n🧪 Testing accept connection...');
      try {
        const acceptResult = await axios.post(`${API_BASE}/connections/accept/${request.actor._id}`, {}, {
          headers: { Authorization: `Bearer ${login2.data.token}` }
        });
        console.log('🎉 SUCCESS! Connection accepted:', acceptResult.data.status);
        
        // Verify connection
        const connections = await axios.get(`${API_BASE}/connections`, {
          headers: { Authorization: `Bearer ${login2.data.token}` }
        });
        console.log('🔗 Connection verified:', connections.data.connected.length > 0 ? 'YES' : 'NO');
        
      } catch (acceptError) {
        console.log('❌ Accept failed:', acceptError.response?.data?.message);
        console.log('🔍 Full error:', JSON.stringify(acceptError.response?.data, null, 2));
      }
    } else {
      console.log('❌ No connection requests found');
      console.log('Available notifications:', notifications.data.notifications.map(n => ({
        type: n.type,
        message: n.message,
        actorId: n.actor?._id
      })));
    }

    console.log('\n🎯 BROWSER TEST READY:');
    console.log('================================');
    console.log('📱 Go to http://localhost:5173');
    console.log('🔐 Login as FRESH USER 2:');
    console.log(`   Email: ${user2Data.email}`);
    console.log('   Password: password123`);
    console.log('');
    console.log('🔔 Go to Notifications page');
    console.log('🖱️ Click ACCEPT button');
    console.log('🎵 Should hear sound and see animation!');
    console.log('================================');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

clearAndFix();
