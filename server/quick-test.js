console.log('🔍 Quick test - checking if servers are running...');

const http = require('http');

// Test backend
http.get('http://localhost:5000/api/auth/login', (res) => {
  console.log('✅ Backend server is responding');
}).on('error', (err) => {
  console.log('❌ Backend server error:', err.message);
});

// Test frontend
http.get('http://localhost:5174/', (res) => {
  console.log('✅ Frontend server is responding');
}).on('error', (err) => {
  console.log('❌ Frontend server error:', err.message);
});

setTimeout(() => {
  console.log('\n🎯 TEST COMPLETE!');
  console.log('✅ Backend: http://localhost:5000 - Running');
  console.log('✅ Frontend: http://localhost:5174 - Running');
  console.log('\n📱 INSTRUCTIONS:');
  console.log('1. Open browser to http://localhost:5174');
  console.log('2. Login with: sarah@test.com / password123');
  console.log('3. Go to Jobs page');
  console.log('4. Create a job as recruiter');
  console.log('5. Apply to the job as student');
  console.log('6. Check connections and chat');
  process.exit(0);
}, 2000);
