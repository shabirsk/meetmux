const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function setupTest() {
  console.log('Setting up browser test...');

  try {
    const user1Data = {
      name: 'Test User One',
      email: `test1${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    const user2Data = {
      name: 'Test User Two', 
      email: `test2${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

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

    await axios.post(`${API_BASE}/connections/send/${login2.data.user._id}`, {}, {
      headers: { Authorization: `Bearer ${login1.data.token}` }
    });

    console.log('\nBROWSER TEST READY!');
    console.log('Go to http://localhost:5173');
    console.log('Login as:');
    console.log('Email: ' + user2Data.email);
    console.log('Password: password123');
    console.log('Open browser console (F12)');
    console.log('Go to Notifications page');
    console.log('Click ACCEPT button');
    console.log('Tell me what console shows!');

  } catch (error) {
    console.error('Setup failed:', error.response?.data || error.message);
  }
}

setupTest();
