const fs = require('fs');

const base = 'http://localhost:5000';
const fetch = global.fetch;

const log = (t, v) => console.log('==', t, '==', v ? JSON.stringify(v, null, 2) : '');

async function regOrLogin(email, name) {
  let r = await fetch(base + '/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password: 'TestPass123!', location: { lat: 15.374349, lng: 80.110983 } })
  });
  if (r.status === 201) return await r.json();
  if (r.status === 400) {
    r = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'TestPass123!' })
    });
    return await r.json();
  }
  const txt = await r.text();
  throw new Error('reg failed ' + r.status + ' ' + txt);
}

(async () => {
  try {
    // userA login / register
    const userALogin = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'cli-tester+1@meetmux.test', password: 'TestPass123!' })
    });
    let userA;
    if (userALogin.status === 200) userA = await userALogin.json();
    else userA = await regOrLogin('cli-tester+1@meetmux.test', 'cli tester');
    log('userA', userA.user ? { id: userA.user._id, email: userA.user.email } : userA);

    // userB register/login
    const userB = await regOrLogin('cli-tester+2@meetmux.test', 'cli tester 2');
    log('userB', userB.user ? { id: userB.user._id, email: userB.user.email } : userB);

    // Create post with media as userA
    const form = new FormData();
    form.append('content', 'Automated video upload test');
    const mediaPath = 'uploads/posts/1777444147142-925374902.mp4';
    if (fs.existsSync(mediaPath)) {
      form.append('media', fs.createReadStream(mediaPath));
      form.append('mediaType', 'video');
    } else {
      form.append('mediaUrl', 'https://example.com/video.mp4');
      form.append('mediaType', 'video');
    }

    let r = await fetch(base + '/api/posts', { method: 'POST', headers: { 'Authorization': 'Bearer ' + userA.token }, body: form });
    log('createPost status', { status: r.status });
    log('createPost body', await r.text());

    // Send connection from A to B
    r = await fetch(base + `/api/connections/send/${userB.user._id}`, { method: 'POST', headers: { 'Authorization': 'Bearer ' + userA.token } });
    log('sendConnection status', { status: r.status });
    log('sendConnection body', await r.text());

    // Accept connection as B
    r = await fetch(base + `/api/connections/accept/${userA.user._id}`, { method: 'POST', headers: { 'Authorization': 'Bearer ' + userB.token } });
    log('acceptConnection status', { status: r.status });
    log('acceptConnection body', await r.text());

    // Send chat message from A to B
    const fm = new FormData();
    fm.append('text', 'Hello from A to B');
    r = await fetch(base + `/api/chat/${userB.user._id}`, { method: 'POST', headers: { 'Authorization': 'Bearer ' + userA.token }, body: fm });
    log('sendMessage status', { status: r.status });
    log('sendMessage body', await r.text());

    // Update profile A
    r = await fetch(base + '/api/users/me', { method: 'PUT', headers: { 'Authorization': 'Bearer ' + userA.token, 'Content-Type': 'application/json' }, body: JSON.stringify({ headline: 'Automated tester', interests: ['automation', 'testing'] }) });
    log('updateMe status', { status: r.status });
    log('updateMe body', await r.text());

    // Get nearby matches
    r = await fetch(base + '/api/users/nearby', { headers: { 'Authorization': 'Bearer ' + userA.token } });
    log('nearby status', { status: r.status });
    const nearby = await r.json();
    log('nearby sample', Array.isArray(nearby) ? nearby.slice(0, 3) : nearby);

    console.log('SMOKE TESTS COMPLETE');
  } catch (e) {
    console.error('ERROR', e);
    process.exit(1);
  }
})();
