require('dotenv').config();
const axios = require('axios');

const testLogin = async () => {
    try {
        console.log('🔐 Testing peminjam login...\n');
        console.log('📤 Sending: {username: "peminjam", password: "peminjam123"}');
        
        const response = await axios.post('http://localhost:3000/api/auth/login', {
            username: 'peminjam',
            password: 'peminjam123'
        });
        
        console.log('\n✅ LOGIN BERHASIL!\n');
        console.log('Response:', JSON.stringify(response.data, null, 2));
        
    } catch (error) {
        console.log('\n❌ LOGIN GAGAL!\n');
        if (error.response) {
            console.log('Status:', error.response.status);
            console.log('Response:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.log('Error:', error.message);
        }
    }
    process.exit(0);
};

testLogin();
