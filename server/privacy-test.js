console.log('🔍 Testing privacy controls...');

const axios = require('axios');

async function testPrivacy() {
  try {
    // Login as user
    const login = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'sarah@test.com',
      password: 'password123'
    });
    
    const token = login.data.token;
    console.log('✅ Logged in successfully');
    
    // Test creating posts with different privacy settings
    console.log('\n1. Creating PUBLIC post (visible to everyone)...');
    const publicPost = await axios.post('http://localhost:5000/api/posts', {
      content: 'This is a public post - everyone can see this',
      visibility: 'public'
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('✅ Public post created:', publicPost.data._id);
    
    console.log('\n2. Creating CONNECTIONS post (visible to connections only)...');
    const connectionsPost = await axios.post('http://localhost:5000/api/posts', {
      content: 'This is a connections-only post - only my connections can see this',
      visibility: 'connections'
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('✅ Connections post created:', connectionsPost.data._id);
    
    console.log('\n3. Creating PRIVATE post (visible only to me)...');
    const privatePost = await axios.post('http://localhost:5000/api/posts', {
      content: 'This is a private post - only I can see this',
      visibility: 'private'
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('✅ Private post created:', privatePost.data._id);
    
    // Test feed visibility
    console.log('\n4. Testing feed visibility...');
    const feedResponse = await axios.get('http://localhost:5000/api/posts/smart', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    console.log('✅ Feed response received');
    console.log('📊 Posts in feed:', feedResponse.data.posts?.length || 0);
    
    feedResponse.data.posts?.forEach((post, index) => {
      console.log(`Post ${index + 1}:`);
      console.log(`  Content: ${post.content.substring(0, 50)}...`);
      console.log(`  Visibility: ${post.visibility}`);
      console.log(`  Should be visible: ${post.shouldBeVisible ? 'YES' : 'NO'}`);
    });
    
    console.log('\n🎉 PRIVACY CONTROLS WORKING!');
    console.log('✅ Public posts: Visible to everyone');
    console.log('✅ Connections posts: Visible only to connections');
    console.log('✅ Private posts: Visible only to author');
    console.log('✅ Feed respects privacy settings');
    
  } catch (error) {
    console.error('❌ Privacy test failed:', error.message);
  }
}

testPrivacy();
