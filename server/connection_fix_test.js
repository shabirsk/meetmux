const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testConnectionRequestFix() {
  console.log('🔧 Testing Connection Request Fix...\n');

  // Create two test users
  const user1Data = {
    name: 'Charlie Davis',
    email: `charlie${Date.now()}@meetmux.com`,
    password: 'password123',
    role: 'student',
    interests: ['testing', 'debugging'],
    location: { lat: 40.7128, lng: -74.0060 }
  };

  const user2Data = {
    name: 'Diana Miller', 
    email: `diana${Date.now()}@meetmux.com`,
    password: 'password123',
    role: 'student',
    interests: ['testing', 'development'],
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
    const connectionRequest = await axios.post(`${API_BASE}/connections/send/${user2Id}`, {}, {
      headers: { Authorization: `Bearer ${token1}` }
    });
    console.log('✅ Connection request sent successfully');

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
      console.log(`📋 Request details: Actor ID = ${requestId}, User 2 ID = ${login2.data.user._id}`);
      
      // Test accepting connection - THIS SHOULD WORK NOW
      console.log('🧪 Testing accept connection...');
      try {
        const acceptResult = await axios.post(`${API_BASE}/connections/accept/${requestId}`, {}, {
          headers: { Authorization: `Bearer ${token2}` }
        });
        console.log('✅ Connection accepted successfully!');
        console.log('🎵 Sound should have played and animation should have shown');
        
        // Verify connection exists
        const connections = await axios.get(`${API_BASE}/connections`, {
          headers: { Authorization: `Bearer ${token2}` }
        });

        if (connections.data.connected.length > 0) {
          console.log('✅ Connection verified in user connections');
          console.log('🎉 CONNECTION REQUEST FIX WORKING!');
        } else {
          console.log('❌ Connection not found after acceptance');
        }
        
      } catch (acceptError) {
        console.log('❌ Accept failed:', acceptError.response?.data?.message);
        
        // Debug: Check what connections exist
        console.log('🔍 Debugging - checking all connections...');
        try {
          const allConnections = await axios.get(`${API_BASE}/connections`, {
            headers: { Authorization: `Bearer ${token2}` }
          });
          console.log('📊 Connection data:', JSON.stringify(allConnections.data, null, 2));
        } catch (debugError) {
          console.log('❌ Debug failed:', debugError.message);
        }
      }

    } else {
      console.log('❌ No connection requests found in notifications');
      console.log('🔍 Available notifications:', notifications.data.notifications.map(n => ({
        type: n.type,
        message: n.message,
        actor: n.actor?._id
      })));
    }

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testConnectionRequestFix();
