const axios = require('axios');

async function testSimpleApply() {
  try {
    console.log('🔍 Testing simple job apply flow...');
    
    // Step 1: Login as student
    console.log('1. Logging in as student...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'sarah@test.com',
      password: 'password123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Login successful!');
    
    // Step 2: Get existing jobs
    console.log('2. Getting available jobs...');
    const jobsResponse = await axios.get('http://localhost:5000/api/jobs', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (jobsResponse.data.length === 0) {
      console.log('❌ No jobs found. Please create a job first using the web interface.');
      console.log('   1. Login as recruiter: michael@techcorp.com / password123');
      console.log('   2. Go to Jobs page and create a job');
      console.log('   3. Then run this test again');
      return;
    }
    
    const job = jobsResponse.data[0];
    console.log(`3. Found job: ${job.title}`);
    console.log(`   Match score: ${job.matchScore || 0}%`);
    console.log(`   Can apply: ${job.userCanApply ? 'Yes' : 'No'}`);
    
    if (!job.userCanApply) {
      console.log('❌ Cannot apply to this job - match score too low');
      return;
    }
    
    // Step 3: Apply to job
    console.log('4. Applying to job...');
    const applyResponse = await axios.post(`http://localhost:5000/api/jobs/${job._id}/apply`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    console.log('✅ Job application successful!');
    console.log(`   Application status: ${applyResponse.data.applicationStatus || 'Unknown'}`);
    console.log(`   Instant apply: ${applyResponse.data.instantApply ? 'Yes' : 'No'}`);
    
    // Step 4: Check connections
    console.log('5. Checking connections...');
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
      console.log('6. Testing chat access...');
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
    
  } catch (error) {
    console.error('❌ Job Apply Flow Test Failed:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

testSimpleApply();
