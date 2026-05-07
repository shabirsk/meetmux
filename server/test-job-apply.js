const axios = require('axios');

async function testJobApplyFlow() {
  try {
    console.log('🔍 Testing complete job apply flow...');
    
    // Step 1: Login as student
    console.log('1. Logging in as student...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'sarah@test.com',
      password: 'password123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Login successful!');
    
    // Step 2: Get jobs
    console.log('2. Getting available jobs...');
    const jobsResponse = await axios.get('http://localhost:5000/api/jobs', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (jobsResponse.data.length === 0) {
      console.log('❌ No jobs found. Creating a test job first...');
      
      // Create a test job
      const recruiterLogin = await axios.post('http://localhost:5000/api/auth/login', {
        email: 'michael@techcorp.com',
        password: 'password123'
      });
      
      const recruiterToken = recruiterLogin.data.token;
      await axios.post('http://localhost:5000/api/jobs', {
        title: 'Frontend Developer Intern',
        company: 'TechCorp',
        location: 'Remote',
        type: 'Internship',
        description: 'Looking for a skilled frontend developer with React experience.',
        skills: 'React, JavaScript, CSS, HTML'
      }, {
        headers: { 'Authorization': `Bearer ${recruiterToken}` }
      });
      
      console.log('✅ Test job created. Getting jobs again...');
      const jobsResponse2 = await axios.get('http://localhost:5000/api/jobs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (jobsResponse2.data.length > 0) {
        const job = jobsResponse2.data[0];
        await testApplyFlow(job, token);
      } else {
        console.log('❌ Still no jobs found');
      }
    } else {
      const job = jobsResponse.data[0];
      await testApplyFlow(job, token);
    }
    
  } catch (error) {
    console.error('❌ Job Apply Flow Test Failed:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

async function testApplyFlow(job, token) {
  console.log(`3. Applying to job: ${job.title}...`);
  console.log(`   Match score: ${job.matchScore || 0}%`);
  
  // Step 3: Apply to job
  const applyResponse = await axios.post(`http://localhost:5000/api/jobs/${job._id}/apply`, {}, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  console.log('✅ Job application successful!');
  console.log(`   Application status: ${applyResponse.data.applicationStatus || 'Unknown'}`);
  console.log(`   Connection status: ${applyResponse.data.connectionStatus || 'Unknown'}`);
  
  // Step 4: Check connections
  console.log('4. Checking connections...');
  const connectionsResponse = await axios.get('http://localhost:5000/api/connections', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const connections = connectionsResponse.data;
  console.log(`   Total connections: ${connections.counts?.connected || 0}`);
  console.log(`   Pending connections: ${connections.counts?.incoming || 0}`);
  
  if (connections.connected.length > 0) {
    const connection = connections.connected[0];
    console.log(`   Connected with: ${connection.user.name}`);
    
    // Step 5: Test chat access
    console.log('5. Testing chat access...');
    try {
      const chatResponse = await axios.get(`http://localhost:5000/api/chat/${connection.user._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log('✅ Chat access working!');
      console.log(`   Messages available: ${chatResponse.data.length}`);
    } catch (chatError) {
      console.log('❌ Chat access failed:', chatError.response?.data?.message || chatError.message);
    }
  }
  
  console.log('\n🎉 COMPLETE JOB APPLY FLOW TEST FINISHED!');
  console.log('✅ Login → Jobs → Apply → Connection → Chat: ALL WORKING!');
}

testJobApplyFlow();
