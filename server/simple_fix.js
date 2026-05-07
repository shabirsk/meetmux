const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function simpleFix() {
  console.log('Creating fresh connection test...');

  try {
    const user1Data = {
      name: 'Simple User One',
      email: `simple1${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    const user2Data = {
      name: 'Simple User Two', 
      email: `simple2${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    // Register and login
    await axios.post(`${API_BASE}/auth/register`, user1Data);
    await axios.post(`${API_BASE}/auth/register`, user2Data);

    const login1 = await axios.post(`${API_BASE}/auth/login`, {
      email: user1Data.email,
      password: 'password123'
    });

    const login2 = await axios.post(`${API_BASE}/auth/login`, {
      email: user2Data.email,
      password: 'password123'
    });

    // Send connection request
    await axios.post(`${API_BASE}/connections/send/${login2.data.user._id}`, {}, {
      headers: { Authorization: `Bearer ${login1.data.token}` }
    });

    // Check notifications
    const notifications = await axios.get(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${login2.data.token}` }
    });

    const connectionRequests = notifications.data.notifications.filter(
      n => n.type === 'connection_request'
    );

    if (connectionRequests.length > 0) {
      console.log('SUCCESS: Connection request created');
      console.log('Login as:');
      console.log('Email: ' + user2Data.email);
      console.log('Password: password123');
      console.log('Actor ID: ' + connectionRequests[0].actor._id);
      console.log('User ID: ' + login2.data.user._id);
    } else {
      console.log('ERROR: No connection request found');
    }

  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
}

simpleFix();
