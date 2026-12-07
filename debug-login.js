const http = require('http');
const data = JSON.stringify({ email: 'admin@example.com', password: '123456' });
const req = http.request({
  hostname: 'localhost',
  port: 5000,
  path: '/api/user/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
}, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('STATUS', res.statusCode);
    console.log(body);
    process.exit(0);
  });
});
req.on('error', (err) => {
  console.error(err.message);
  process.exit(1);
});
req.write(data);
req.end();
