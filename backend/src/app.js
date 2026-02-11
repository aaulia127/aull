require("dotenv").config();
const express = require('express');
const cors = require('cors');
const db = require("./config/db"); 
// Run DB migrations (ensure tables/columns exist)
const runMigration = require("./migration/migration");
runMigration();

// --- 1. IMPORT ROUTES (Cukup Satu Kali) ---
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const alatRoutes = require("./routes/alatRoutes");
const kategoriRoutes = require("./routes/kategoriRoutes");
const peminjamanRoutes = require('./routes/peminjamanRoutes');
const dendaRoutes = require('./routes/dendaRoutes');

const app = express();

// --- 2. MIDDLEWARE ---
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'], // Support kedua port dev
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

// Simple request logger BEFORE routes to help debug login issues
app.use((req, res, next) => {
    if (req.method === 'POST' && req.path.includes('login')) {
        console.log(`\n[${req.method}] ${req.path}`);
        console.log('Body:', JSON.stringify(req.body));
    }
    
    // Capture response status for login requests
    const originalJson = res.json;
    res.json = function(data) {
        if (req.path.includes('login')) {
            console.log('Status:', res.statusCode);
            console.log('Response:', JSON.stringify(data).substring(0, 200));
        }
        return originalJson.call(this, data);
    };
    next();
});

// --- 3. DAFTARKAN ROUTES (Endpoints) ---
app.use("/api/auth", authRoutes);       // http://localhost:3000/api/auth/login
app.use("/api/users", userRoutes);      // http://localhost:3000/api/users
app.use("/api/alat", alatRoutes);       // http://localhost:3000/api/alat
app.use('/api/kategori', kategoriRoutes); // http://localhost:3000/api/kategori
app.use("/api/peminjaman", peminjamanRoutes); // http://localhost:3000/api/peminjaman dan /log
app.use("/api/denda", dendaRoutes);     // http://localhost:3000/api/denda

// Simple request logger to help debug login issues
app.use((req, res, next) => {
    try {
        const now = new Date().toISOString();
        console.log(`\n[REQUEST] ${now} - ${req.method} ${req.originalUrl}`);
        if (req.method === 'POST') {
            console.log('  Body:', JSON.stringify(req.body));
        }
    } catch (e) {
        console.log('Request logger error:', e.message);
    }
    next();
});

// --- 4. CEK KONEKSI DATABASE ---
db.getConnection((err, connection) => {
    if (err) {
        console.error("❌ DATABASE GAGAL TERHUBUNG:", err.message);
    } else {
        console.log("✅ DATABASE TERHUBUNG (db_peminjaman_ukk)");
        connection.release();
    }
});

// --- 5. RUN SERVER ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});