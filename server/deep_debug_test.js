const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function deepDebugConnectionIssue() {
  console.log('🔍 DEEP DEBUG: Connection Request Issue\n');

  let user1Token, user2Token, user1Id, user2Id;

  try {
    // Step 1: Create fresh users
    console.log('👥 Step 1: Creating fresh test users...');
    const user1Data = {
      name: 'Debug User One',
      email: `debug1${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['debugging'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    const user2Data = {
      name: 'Debug User Two', 
      email: `debug2${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['debugging'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    const user1 = await axios.post(`${API_BASE}/auth/register`, user1Data);
    const user2 = await axios.post(`${API_BASE}/auth/register`, user2Data);
    
    // Login
    const login1 = await axios.post(`${API_BASE}/auth/login`, {
      email: user1Data.email,
      password: 'password123'
    });
    const login2 = await axios.post(`${API_BASE}/auth/login`, {
      email: user2Data.email,
      password: 'password123'
    });

    user1Token = login1.data.token;
    user2Token = login2.data.token;
    user1Id = login1.data.user._id;
    user2Id = login2.data.user._id;

    console.log(`✅ User1 ID: ${user1Id}`);
    console.log(`✅ User2 ID: ${user2Id}`);

    // Step 2: Check initial connections
    console.log('\n🔗 Step 2: Checking initial connections...');
    const initialConnections1 = await axios.get(`${API_BASE}/connections`, {
      headers: { Authorization: `Bearer ${user1Token}` }
    });
    const initialConnections2 = await axios.get(`${API_BASE}/connections`, {
      headers: { Authorization: `Bearer ${user2Token}` }
    });
    console.log('📊 User1 initial connections:', JSON.stringify(initialConnections1.data, null, 2));
    console.log('📊 User2 initial connections:', JSON.stringify(initialConnections2.data, null, 2));

    // Step 3: Send connection request
    console.log('\n🤝 Step 3: User1 sending connection request to User2...');
    const sendResult = await axios.post(`${API_BASE}/connections/send/${user2Id}`, {}, {
      headers: { Authorization: `Bearer ${user1Token}` }
    });
    console.log('✅ Send result:', JSON.stringify(sendResult.data, null, 2));

    // Step 4: Check connections after sending
    console.log('\n🔗 Step 4: Checking connections after sending...');
    const afterSendConnections1 = await axios.get(`${API_BASE}/connections`, {
      headers: { Authorization: `Bearer ${user1Token}` }
    });
    const afterSendConnections2 = await axios.get(`${API_BASE}/connections`, {
      headers: { Authorization: `Bearer ${user2Token}` }
    });
    console.log('📊 User1 connections after send:', JSON.stringify(afterSendConnections1.data, null, 2));
    console.log('📊 User2 connections after send:', JSON.stringify(afterSendConnections2.data, null, 2));

    // Step 5: Check notifications
    console.log('\n🔔 Step 5: Checking User2 notifications...');
    const notifications = await axios.get(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${user2Token}` }
    });
    console.log('📊 User2 notifications:', JSON.stringify(notifications.data, null, 2));

    const connectionRequests = notifications.data.notifications.filter(
      n => n.type === 'connection_request'
    );

    if (connectionRequests.length > 0) {
      const notification = connectionRequests[0];
      console.log('\n🎯 Found connection request notification:');
      console.log(`   Actor ID: ${notification.actor._id}`);
      console.log(`   Actor Name: ${notification.actor.name}`);
      console.log(`   Message: ${notification.message}`);
      console.log(`   Notification ID: ${notification._id}`);

      // Step 6: Test acceptance with detailed logging
      console.log('\n✅ Step 6: Testing connection acceptance...');
      console.log(`   Current User ID: ${user2Id}`);
      console.log(`   Actor ID from notification: ${notification.actor._id}`);
      
      try {
        const acceptResult = await axios.post(`${API_BASE}/connections/accept/${notification.actor._id}`, {}, {
          headers: { Authorization: `Bearer ${user2Token}` }
        });
        console.log('🎉 ACCEPT SUCCESSFUL:', JSON.stringify(acceptResult.data, null, 2));

        // Step 7: Final verification
        console.log('\n🔍 Step 7: Final verification...');
        const finalConnections1 = await axios.get(`${API_BASE}/connections`, {
          headers: { Authorization: `Bearer ${user1Token}` }
        });
        const finalConnections2 = await axios.get(`${API_BASE}/connections`, {
          headers: { Authorization: `Bearer ${user2Token}` }
        });
        console.log('📊 User1 final connections:', JSON.stringify(finalConnections1.data, null, 2));
        console.log('📊 User2 final connections:', JSON.stringify(finalConnections2.data, null, 2));

      } catch (acceptError) {
        console.log('❌ ACCEPT FAILED:', acceptError.response?.data?.message);
        console.log('🔍 Full error:', JSON.stringify(acceptError.response?.data, null, 2));
        
        // Step 8: Debug database state
        console.log('\n🔍 Step 8: Debugging database state...');
        try {
          // Check all connections for both users
          const debugConnections1 = await axios.get(`${API_BASE}/connections`, {
            headers: { Authorization: `Bearer ${user1Token}` }
          });
          const debugConnections2 = await axios.get(`${API_BASE}/connections`, {
            headers: { Authorization: `Bearer ${user2Token}` }
          });
          
          console.log('🔍 DEBUG - User1 all connections:', JSON.stringify(debugConnections1.data, null, 2));
          console.log('🔍 DEBUG - User2 all connections:', JSON.stringify(debugConnections2.data, null, 2));
          
        } catch (debugError) {
          console.log('❌ Debug failed:', debugError.message);
        }
      }

    } else {
      console.log('❌ NO CONNECTION REQUESTS FOUND');
      console.log('Available notifications:', notifications.data.notifications.map(n => ({
        type: n.type,
        message: n.message,
        actorId: n.actor?._id,
        actorName: n.actor?.name
      })));
    }

  } catch (error) {
    console.error('❌ DEBUG TEST FAILED:', error.response?.data || error.message);
    console.log('🔍 Full error:', JSON.stringify(error.response?.data, null, 2));
  }
}

deepDebugConnectionIssue();
