const db = require("../config/db");

// 1. Ambil Semua Kategori
exports.getAllKategori = (req, res) => {
    db.query("SELECT * FROM kategori ORDER BY id_kategori DESC", (err, results) => {
        if (err) {
            console.error("Error Fetch Kategori:", err.message);
            return res.status(500).json({ error: "Gagal mengambil data kategori" });
        }
        return res.json(results);
    });
};

// 2. Tambah Kategori
exports.createKategori = (req, res) => {
    const { nama_kategori } = req.body;
    const query = "INSERT INTO kategori (nama_kategori) VALUES (?)";
    
    db.query(query, [nama_kategori], (err, result) => {
        if (err) {
            console.error("Error Create Kategori:", err.message);
            return res.status(500).json({ error: "Gagal menambah kategori. Pastikan nama tidak duplikat." });
        }
        // Log aktivitas
        const userId = req.user ? req.user.id : null;
        if (userId) {
            db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)",
                [userId, `Menambah kategori: ${nama_kategori}`], (logErr) => {
                    if (logErr) console.error("Gagal simpan log kategori:", logErr.message);
                });
        }

        return res.json({ 
            message: "Kategori berhasil ditambahkan", 
            id: result.insertId 
        });
    });
};

// 3. Update Kategori
exports.updateKategori = (req, res) => {
    const { id } = req.params;
    const { nama_kategori } = req.body;
    const query = "UPDATE kategori SET nama_kategori = ? WHERE id_kategori = ?";

    db.query(query, [nama_kategori, id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: "Kategori tidak ditemukan" });
        // Log aktivitas
        const userId = req.user ? req.user.id : null;
        if (userId) {
            db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)",
                [userId, `Mengubah kategori: ${nama_kategori} (id:${id})`], (logErr) => {
                    if (logErr) console.error("Gagal simpan log kategori:", logErr.message);
                });
        }

        return res.json({ message: "Kategori berhasil diperbarui" });
    });
};

// 4. Hapus Kategori
exports.deleteKategori = (req, res) => {
    const { id } = req.params;
    
    // Catatan: Kategori tidak bisa dihapus jika masih ada alat yang menggunakannya (Restriksi Database)
    db.query("DELETE FROM kategori WHERE id_kategori = ?", [id], (err, result) => {
        if (err) {
            return res.status(400).json({ 
                error: "Kategori tidak bisa dihapus karena masih digunakan oleh beberapa data alat." 
            });
        }
        if (result.affectedRows === 0) return res.status(404).json({ message: "Kategori tidak ditemukan" });
        // Log aktivitas
        const userId = req.user ? req.user.id : null;
        if (userId) {
            db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)",
                [userId, `Menghapus kategori: id:${id}`], (logErr) => {
                    if (logErr) console.error("Gagal simpan log kategori:", logErr.message);
                });
        }

        return res.json({ message: "Kategori berhasil dihapus" });
    });
};

// 5. Ambil Riwayat Kategori (log terkait kategori)
exports.getKategoriHistory = (req, res) => {
    const query = `SELECT log_aktivitas.*, pengguna.username FROM log_aktivitas LEFT JOIN pengguna ON log_aktivitas.id_user = pengguna.id_user WHERE log_aktivitas.aksi LIKE ? OR log_aktivitas.aksi LIKE ? ORDER BY log_aktivitas.waktu DESC`;
    db.query(query, ['%kategori%', '%Kategori%'], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json(results);
    });
};