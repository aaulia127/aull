const db = require("../config/db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs"); // Tambahkan ini untuk keamanan password

// 1. LOGIN USER
exports.loginUser = (req, res) => {
    const { username, password } = req.body;

    // Ambil user berdasarkan username saja dulu untuk dicek passwordnya
    const query = "SELECT * FROM pengguna WHERE username = ?";
    db.query(query, [username], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results.length === 0) {
            return res.status(401).json({ message: "Username tidak ditemukan" });
        }

        const user = results[0];

        // Bandingkan password - support plain text & bcrypt hash
        let passwordMatch = false;
        
        // Cek apakah password ter-hash (dimulai dengan $2a$, $2b$, $2y$)
        if (user.password.startsWith('$2')) {
            // Password ter-hash, gunakan bcrypt compare
            passwordMatch = await bcrypt.compare(password, user.password);
        } else {
            // Password plain text
            passwordMatch = (password === user.password);
        }

        if (!passwordMatch) {
            return res.status(401).json({ message: "Username atau password salah!" });
        }

        // Generate Token JWT
        const token = jwt.sign(
            { id: user.id_user, role: user.role },
            process.env.JWT_SECRET || 'secret_key_ukk',
            { expiresIn: '24h' }
        );

        return res.json({
            message: "🎉 Login berhasil!",
            token,
            user: {
                id: user.id_user,
                username: user.username,
                nama: user.nama,
                role: user.role
            }
        });
    });
};

// 2. LOGOUT USER
exports.logoutUser = (req, res) => {
    return res.json({ message: "✅ Logout berhasil! Silakan hapus token di sistem Anda." });
};

// 3. GET ALL USERS (Admin Only)
exports.getAllUsers = (req, res) => {
    // Menampilkan semua user termasuk akun admin kamu
    db.query("SELECT id_user, username, nama, role FROM pengguna ORDER BY id_user DESC", (err, results) => {
        if (err) return res.status(500).json({ error: "❌ Gagal mengambil data pengguna" });
        return res.json(results);
    });
};

// 4. CREATE USER (+ Log Aktivitas with password hashing)
exports.createUser = (req, res) => {
    const { username, password, nama, role } = req.body;
    
    // Validate required fields
    if (!username || !password || !nama || !role) {
        return res.status(400).json({ error: "❌ Semua field wajib diisi (username, password, nama, role)" });
    }
    
    // Hash password untuk security
    const hashedPassword = bcrypt.hashSync(password, 10);
    const query = "INSERT INTO pengguna (username, password, nama, role) VALUES (?, ?, ?, ?)";
    
    db.query(query, [username, hashedPassword, nama, role], (err, result) => {
        if (err) return res.status(500).json({ error: "❌ Gagal membuat user. Username mungkin sudah terdaftar!" });
        
        // Log Aktivitas 
        const adminId = req.user ? req.user.id : result.insertId;
        db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)", 
            [adminId, `Menambah user baru: ${username} (${role})`], (logErr) => {
                if (logErr) console.error("Gagal simpan log:", logErr.message);
            });
        
        return res.json({ message: "✅ User berhasil dibuat", id: result.insertId });
    });
};

// 5. UPDATE USER (with optional password update)
exports.updateUser = (req, res) => {
    const { id } = req.params;
    const { username, nama, role, password } = req.body;
    
    // If password is provided and not empty, update it; otherwise keep existing password
    if (password && password.trim()) {
        // Hash password secara aman
        const hashedPassword = bcrypt.hashSync(password, 10);
        const query = "UPDATE pengguna SET username = ?, nama = ?, role = ?, password = ? WHERE id_user = ?";
        
        db.query(query, [username, nama, role, hashedPassword, id], (err, result) => {
            if (err) return res.status(500).json({ error: "❌ Gagal memperbarui user" });
            if (result.affectedRows === 0) return res.status(404).json({ message: "❌ User tidak ditemukan" });
            
            // Log activity
            const adminId = req.user ? req.user.id : id;
            db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)", 
                [adminId, `Update user: ${username} (password diubah)`], (logErr) => {
                    if (logErr) console.error("Gagal simpan log:", logErr.message);
                });
            
            return res.json({ message: "✅ Data user berhasil diperbarui" });
        });
    } else {
        // Update without password
        const query = "UPDATE pengguna SET username = ?, nama = ?, role = ? WHERE id_user = ?";
        
        db.query(query, [username, nama, role, id], (err, result) => {
            if (err) return res.status(500).json({ error: "❌ Gagal memperbarui user" });
            if (result.affectedRows === 0) return res.status(404).json({ message: "❌ User tidak ditemukan" });
            
            // Log activity
            const adminId = req.user ? req.user.id : id;
            db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)", 
                [adminId, `Update user: ${username}`], (logErr) => {
                    if (logErr) console.error("Gagal simpan log:", logErr.message);
                });
            
            return res.json({ message: "✅ Data user berhasil diperbarui" });
        });
    }
};

// 6. DELETE USER
exports.deleteUser = (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM pengguna WHERE id_user = ?", [id], (err, result) => {
        if (err) return res.status(500).json({ error: "❌ Gagal menghapus user. User mungkin masih terkait dengan data lain." });
        if (result.affectedRows === 0) return res.status(404).json({ message: "❌ User tidak ditemukan" });
        return res.json({ message: "✅ User berhasil dihapus" });
    });
};