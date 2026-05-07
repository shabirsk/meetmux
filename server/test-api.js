const axios = require('axios');

async function testAPI() {
  try {
    console.log('🔍 Testing API connection...');
    
    // Test login
    console.log('1. Testing login...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'sarah@test.com',
      password: 'password123'
    });
    
    console.log('✅ Login successful!');
    console.log('Token:', loginResponse.data.token ? 'Present' : 'Missing');
    console.log('User:', loginResponse.data.user?.name || 'Missing');
    
    // Test authenticated request
    console.log('\n2. Testing authenticated request...');
    const userResponse = await axios.get('http://localhost:5000/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${loginResponse.data.token}`
      }
    });
    
    console.log('✅ Authenticated request successful!');
    console.log('User data:', userResponse.data?.name || 'Missing');
    
    // Test jobs endpoint
    console.log('\n3. Testing jobs endpoint...');
    const jobsResponse = await axios.get('http://localhost:5000/api/jobs', {
      headers: {
        'Authorization': `Bearer ${loginResponse.data.token}`
      }
    });
    
    console.log('✅ Jobs endpoint working!');
    console.log('Jobs found:', jobsResponse.data?.length || 0);
    
    console.log('\n🎉 All API tests passed!');
    
  } catch (error) {
    console.error('❌ API Test Failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testAPI();
