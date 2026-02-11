const jwt = require("jsonwebtoken");

// 1. Verifikasi apakah user sudah login (punya token)
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; 

    if (!token) {
        return res.status(401).json({ message: "❌ Akses ditolak! Token tidak ada." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_ukk');
        req.user = decoded; 
        next(); 
    } catch (err) {
        return res.status(403).json({ message: "❌ Token tidak valid atau sudah kadaluarsa!" });
    }
};

// 2. Middleware Khusus Admin
const isAdmin = (req, res, next) => {
    // Pastikan req.user ada dan role-nya admin
    if (req.user && req.user.role && req.user.role.toLowerCase() === 'admin') {
        next();
    } else {
        return res.status(403).json({ message: "❌ Akses ditolak! Hanya Admin yang diizinkan." });
    }
};

// 3. Middleware Khusus Petugas atau Admin
const isPetugas = (req, res, next) => {
    if (req.user && req.user.role) {
        const role = req.user.role.toLowerCase();
        if (role === 'petugas' || role === 'admin') {
            return next();
        }
    }
    return res.status(403).json({ message: "❌ Akses ditolak! Hanya Petugas/Admin yang diizinkan." });
};

// EKSPOR SEMUA
module.exports = {
    verifyToken,
    isAdmin,
    isPetugas,
};