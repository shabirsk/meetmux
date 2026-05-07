const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function setupBrowserTest() {
  console.log('🌐 Setting up browser test for connection requests...\n');

  try {
    // Create test users
    const user1Data = {
      name: 'Browser Test One',
      email: `browser1${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing', 'browser'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    const user2Data = {
      name: 'Browser Test Two', 
      email: `browser2${Date.now()}@meetmux.com`,
      password: 'password123',
      role: 'student',
      interests: ['testing', 'frontend'],
      location: { lat: 40.7128, lng: -74.0060 }
    };

    // Register users
    console.log('👤 Registering Browser Test User 1...');
    await axios.post(`${API_BASE}/auth/register`, user1Data);
    
    console.log('👤 Registering Browser Test User 2...');
    await axios.post(`${API_BASE}/auth/register`, user2Data);

    // Login users and get tokens
    console.log('🔐 Logging in Browser Test User 1...');
    const login1 = await axios.post(`${API_BASE}/auth/login`, {
      email: user1Data.email,
      password: 'password123'
    });

    console.log('🔐 Logging in Browser Test User 2...');
    const login2 = await axios.post(`${API_BASE}/auth/login`, {
      email: user2Data.email,
      password: 'password123'
    });

    // User 1 sends connection request to User 2
    console.log('🤝 User 1 sending connection request to User 2...');
    await axios.post(`${API_BASE}/connections/send/${login2.data.user._id}`, {}, {
      headers: { Authorization: `Bearer ${login1.data.token}` }
    });

    console.log('\n🎯 BROWSER TEST READY!');
    console.log('=====================================');
    console.log('📱 Go to http://localhost:5173');
    console.log('🔐 Login as BROWSER TEST USER 2:');
    console.log(`   Email: ${user2Data.email}`);
    console.log('   Password: password123`);
    console.log('');
    console.log('📋 Open browser console (F12) to see debug logs');
    console.log('🔔 Go to Notifications page');
    console.log('🖱️ Click the ACCEPT button');
    console.log('');
    console.log('🔍 You should see debug logs like:');
    console.log('   🔍 DEBUG: Button clicked');
    console.log('   🔍 DEBUG: item.actor._id = [some ID]');
    console.log('   🔍 DEBUG: Accept function called');
    console.log('   🔍 DEBUG: Calling connectionService.acceptConnection...');
    console.log('   🔍 DEBUG: Accept result = [response data]');
    console.log('');
    console.log('❌ If you see errors, tell me what the console shows!');
    console.log('=====================================');

  } catch (error) {
    console.error('❌ Setup failed:', error.response?.data || error.message);
  }
}

setupBrowserTest();
