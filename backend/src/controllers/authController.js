const db = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require("bcryptjs");

exports.login = (req, res) => {
    console.log('\n=== LOGIN REQUEST ===');
    const { username, password } = req.body || {};
    
    console.log('Username:', username);
    console.log('Password:', password ? '***' : 'EMPTY');

    // Validasi input
    if (!username || !password) {
        console.log('❌ Username atau password kosong!');
        return res.status(400).json({ 
            message: "Username dan password harus diisi!" 
        });
    }

    // Cari user di database
    const sql = "SELECT * FROM pengguna WHERE username = ?";
    console.log('🔍 Query:', sql, 'Param:', username);
    
    db.query(sql, [username], (err, results) => {
        if (err) {
            console.error('❌ DB Error:', err.message);
            return res.status(500).json({ 
                message: "Kesalahan server" 
            });
        }
        
        console.log('📊 Found:', results.length, 'users');
        
        if (!results || results.length === 0) {
            console.log('❌ User tidak ditemukan');
            return res.status(401).json({ 
                message: "Username atau password salah!" 
            });
        }

        const user = results[0];
        console.log('✅ User found:', {
            id: user.id_user,
            username: user.username,
            role: user.role
        });

        // Cek password - simple approach
        console.log('🔐 Checking password...');
        console.log('  DB Password:', user.password);
        console.log('  Input Password:', password);
        
        let isPasswordValid = false;
        
        // Try direct comparison first (plain text)
        if (password === user.password) {
            isPasswordValid = true;
            console.log('✅ Password matched (plain text)');
        }
        // Try bcrypt if starts with $2
        else if (user.password.startsWith('$2')) {
            try {
                isPasswordValid = bcrypt.compareSync(password, user.password);
                console.log('✅ Password matched (bcrypt)');
            } catch (e) {
                console.log('❌ Bcrypt compare error:', e.message);
            }
        }
        
        if (!isPasswordValid) {
            console.log('❌ Password tidak cocok!');
            return res.status(401).json({ 
                message: "Username atau password salah!" 
            });
        }

        // Generate token
        try {
            const token = jwt.sign(
                { 
                    id: user.id_user, 
                    role: user.role 
                },
                process.env.JWT_SECRET || 'secret_key_ukk',
                { expiresIn: '24h' }
            );
            
            console.log('✅ Token generated');
            console.log('🎉 Login successful!\n');
            
            return res.status(200).json({
                message: "🎉 Login berhasil!",
                token: token,
                user: {
                    id: user.id_user,
                    username: user.username,
                    nama: user.nama,
                    role: user.role
                }
            });
        } catch (tokenErr) {
            console.error('❌ Token error:', tokenErr.message);
            return res.status(500).json({
                message: "Kesalahan saat membuat token"
            });
        }
    });
};