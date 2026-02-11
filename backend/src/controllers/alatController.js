const db = require("../config/db");

// --- CRUD KATEGORI ---
// 1. Ambil Semua Kategori (Untuk dropdown di form Alat)
exports.getAllKategori = (req, res) => {
    db.query("SELECT * FROM kategori", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(results);
    });
};

// 2. Tambah Kategori
exports.createKategori = (req, res) => {
    const { nama_kategori } = req.body;
    db.query("INSERT INTO kategori (nama_kategori) VALUES (?)", [nama_kategori], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ message: "Kategori berhasil dibuat" });
    });
};

// --- CRUD ALAT ---

// 1. Ambil Semua Alat (dengan Nama Kategori)
// Pastikan strukturnya seperti ini:
exports.getAllAlat = (req, res) => {
    const query= `SELECT alat.*, kategori.nama_kategori 
                 FROM alat 
                 LEFT JOIN kategori ON alat.id_kategori = kategori.id_kategori`;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};
exports.tambahAlat = (req, res) => {
    const { nama_alat, id_kategori, stok, lokasi } = req.body;
    const query = "INSERT INTO alat (nama_alat, id_kategori, stok, lokasi) VALUES (?, ?, ?, ?)";
    
    db.query(query, [nama_alat, id_kategori, stok, lokasi], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Alat berhasil ditambahkan!" });
    });
};

// 2. Ambil Alat Berdasarkan ID
exports.getAlatById = (req, res) => {
    const { id } = req.params;
    db.query("SELECT * FROM alat WHERE id_alat = ?", [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.length === 0) return res.status(404).json({ message: "Alat tidak ditemukan" });
        return res.json(result[0]);
    });
};

// 3. Tambah Alat Baru (+ Log Aktivitas)
exports.createAlat = (req, res) => {
    const { nama_alat, stok, id_kategori, lokasi, harga } = req.body;
    const query = "INSERT INTO alat (nama_alat, stok, id_kategori, lokasi, harga) VALUES (?, ?, ?, ?, ?)";
    
    db.query(query, [nama_alat, stok, id_kategori, lokasi, harga || 0], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        // Ambil ID user dari middleware auth (verifyToken)
        const userId = req.user ? req.user.id : null; 
        
        if (userId) {
            db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)", 
                [userId, `Menambah alat: ${nama_alat}`], (logErr) => {
                    if (logErr) console.error("Gagal simpan log:", logErr.message);
                });
        }

        return res.json({ message: "Alat berhasil ditambahkan", id: result.insertId });
    });
};

// 4. Update Data Alat
exports.updateAlat = (req, res) => {
    const { id } = req.params;
    const { nama_alat, stok, id_kategori, deskripsi, lokasi, harga } = req.body;
    const query = "UPDATE alat SET nama_alat = ?, stok = ?, id_kategori = ?, deskripsi = ?, lokasi = ?, harga = ? WHERE id_alat = ?";

    db.query(query, [nama_alat, stok, id_kategori, deskripsi, lokasi, harga || 0, id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: "Alat tidak ditemukan" });
        
        return res.json({ message: "Data alat berhasil diperbarui" });
    });
};

// 5. Hapus Alat
exports.deleteAlat = (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM alat WHERE id_alat = ?", [id], (err, result) => {
        if (err) {
            // Error biasanya karena Foreign Key (masih ada di tabel peminjaman)
            return res.status(400).json({ 
                error: "Alat tidak bisa dihapus karena masih tercatat dalam transaksi peminjaman." 
            });
        }
        if (result.affectedRows === 0) return res.status(404).json({ message: "Alat tidak ditemukan" });
        
        return res.json({ message: "Alat berhasil dihapus" });
    });
};