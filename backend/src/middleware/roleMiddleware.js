const jwt = require("jsonwebtoken");

// 1. Fungsi Utama: Verifikasi Token
exports.verifyToken = (req, res, next) => {
    // Mengambil token dari header Authorization (format: Bearer <token>)
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Akses ditolak, token tidak ada!" });
    }

    try {
        // Verifikasi token menggunakan secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_ukk');
        
        // Simpan data user ke objek req agar bisa diakses di controller
        req.user = decoded; 
        next();
    } catch (err) {
        return res.status(403).json({ message: "Token tidak valid atau kadaluarsa!" });
    }
};

// 2. Middleware Khusus Admin
// Digunakan untuk: CRUD User, CRUD Alat, CRUD Kategori, Log Aktivitas
exports.isAdmin = (req, res, next) => {
    if (req.user && req.user.role === "Admin") {
        next();
    } else {
        return res.status(403).json({ message: "Akses Terlarang: Hanya Admin yang diizinkan!" });
    }
};

// 3. Middleware Khusus Petugas atau Admin
// Digunakan untuk: Menyetujui Peminjaman, Memantau Pengembalian, Cetak Laporan
exports.isPetugas = (req, res, next) => {
    if (req.user && (req.user.role === "Petugas" || req.user.role === "Admin")) {
        next();
    } else {
        return res.status(403).json({ message: "Akses Terlarang: Hanya Petugas atau Admin yang diizinkan!" });
    }
};

// 4. Middleware Khusus Peminjam
// Digunakan untuk: Mengajukan Peminjaman & Mengembalikan alat
exports.isPeminjam = (req, res, next) => {
    if (req.user && req.user.role === "Peminjam") {
        next();
    } else {
        return res.status(403).json({ message: "Akses Terlarang: Hanya Peminjam yang diizinkan!" });
    }
};