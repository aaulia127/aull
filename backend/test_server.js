require('dotenv').config();
const express = require('express');
const http = require('http');

const app = express();

// Test CORS & routing
app.use(express.json());

console.log('✅ Server starting with test routes...\n');

// Test route 1: Simple GET
app.get('/test', (req, res) => {
    console.log('✓ GET /test called');
    res.json({ message: 'GET test OK', time: new Date() });
});

// Test route 2: Login with detailed log
app.post('/api/auth/login', (req, res) => {
    console.log('\n========== LOGIN ENDPOINT HIT ==========');
    console.log('Time:', new Date().toISOString());
    console.log('Body:', JSON.stringify(req.body, null, 2));
    console.log('=====================================\n');
    
    const { username, password } = req.body;
    
    if (username === 'petugas' && password === 'petugas123') {
        res.json({ message: 'Login OK!', user: { username, nama: 'Petugas' } });
    } else {
        res.status(401).json({ message: 'Username atau password salah!' });
    }
});

const server = http.createServer(app);
const PORT = 3000;

server.listen(PORT, () => {
    console.log(`🚀 Test server running on http://localhost:${PORT}`);
    console.log('POST http://localhost:3000/api/auth/login');
    console.log('Wait 2 seconds then test it...\n');
});

// Auto-test after 2 seconds
setTimeout(async () => {
    try {
        const axios = require('axios');
        const response = await axios.post('http://localhost:3000/api/auth/login', {
            username: 'petugas',
            password: 'petugas123'
        });
        console.log('\n✅ TEST PASSED!');
        console.log('Response:', response.data);
        process.exit(0);
    } catch (err) {
        console.log('\n❌ TEST FAILED!');
        console.log('Error:', err.response?.data || err.message);
        process.exit(1);
    }
}, 2000);
