const express = require('express');
const authRoutes = require('./routes/authRoutes');

const app = express();
app.use(express.json());

// Test the auth routes directly
app.use('/api/auth', authRoutes);

app.listen(5001, () => {
  console.log('Test server running on port 5001');
});

// Test the route
const axios = require('axios');

async function testAuthRoute() {
  try {
    // Test login first
    const loginResponse = await axios.post('http://localhost:5001/api/auth/login', {
      email: 'sarah@test.com',
      password: 'password123'
    });
    
    console.log('✅ Login successful on test server');
    console.log('Token:', loginResponse.data.token ? 'Present' : 'Missing');
    
    // Test me endpoint
    const meResponse = await axios.get('http://localhost:5001/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${loginResponse.data.token}`
      }
    });
    
    console.log('✅ ME endpoint working on test server');
    console.log('User:', meResponse.data.name);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
    process.exit(1);
  }
}

setTimeout(testAuthRoute, 1000);
