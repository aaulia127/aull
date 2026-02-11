const db = require("../config/db");

// Ambil semua histori aktivitas untuk halaman Dashboard Admin
exports.getAllLogs = (req, res) => {
    const query = `
        SELECT log_aktivitas.*, pengguna.username, pengguna.role 
        FROM log_aktivitas 
        JOIN pengguna ON log_aktivitas.id_user = pengguna.id_user 
        ORDER BY log_aktivitas.waktu DESC`;

    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(results);
    });
};