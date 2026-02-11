const db = require("../config/db");

// ==========================================
// 1. GET DATA DENDA
// ==========================================

// Admin/Petugas: Lihat semua denda
// Peminjam: Lihat hanya milik mereka sendiri
exports.getAllDenda = (req, res) => {
    const role = req.user.role?.toLowerCase() || 'peminjam';
    const userId = req.user.id;
    
    let sql = `SELECT d.*, p.id_pengguna, u.username, u.nama as nama_pengguna, 
                      a.nama_alat, p.tgl_pinjam, p.status as status_peminjaman
               FROM denda d
               JOIN peminjaman p ON d.id_peminjaman = p.id_peminjaman
               JOIN pengguna u ON d.id_pengguna = u.id_user
               JOIN alat a ON p.id_alat = a.id_alat`;

    // Jika role adalah peminjam, hanya tampilkan denda milik mereka sendiri
    if (role === 'peminjam') {
        sql += ` WHERE d.id_pengguna = ?
                 ORDER BY d.created_at DESC`;
        
        db.query(sql, [userId], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        });
    } else {
        // Admin dan Petugas bisa melihat semua
        sql += ` ORDER BY d.created_at DESC`;
        
        db.query(sql, (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        });
    }
};

// Ambil denda berdasarkan id_peminjaman
exports.getDendaByPeminjaman = (req, res) => {
    const { id_peminjaman } = req.params;
    
    const sql = `SELECT d.*, u.nama as nama_pengguna, a.nama_alat, p.tgl_pinjam
                 FROM denda d
                 JOIN peminjaman p ON d.id_peminjaman = p.id_peminjaman
                 JOIN pengguna u ON d.id_pengguna = u.id_user
                 JOIN alat a ON p.id_alat = a.id_alat
                 WHERE d.id_peminjaman = ?`;
    
    db.query(sql, [id_peminjaman], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: "Denda tidak ditemukan" });
        res.json(results[0]);
    });
};

// ==========================================
// 2. CREATE DENDA OTOMATIS
// ==========================================

// Hitung dan buat denda ketika barang dikembalikan
exports.hitungDenda = (req, res) => {
    const { id_peminjaman, tgl_jatuh_tempo, tgl_dikembalikan } = req.body;
    
    if (!id_peminjaman || !tgl_jatuh_tempo || !tgl_dikembalikan) {
        return res.status(400).json({ message: "Data tidak lengkap" });
    }

    // Cek apakah denda sudah ada untuk peminjaman ini
    const sqlCek = "SELECT id_denda FROM denda WHERE id_peminjaman = ?";
    db.query(sqlCek, [id_peminjaman], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Jika sudah ada, update
        if (results.length > 0) {
            return exports.updateDenda(req, res);
        }

        // Ambil data peminjaman untuk mendapatkan id_pengguna
        const sqlPeminjaman = "SELECT id_pengguna FROM peminjaman WHERE id_peminjaman = ?";
        db.query(sqlPeminjaman, [id_peminjaman], (err, peminjamanResults) => {
            if (err) return res.status(500).json({ error: err.message });
            if (peminjamanResults.length === 0) return res.status(404).json({ message: "Peminjaman tidak ditemukan" });

            const id_pengguna = peminjamanResults[0].id_pengguna;

            // Hitung jumlah hari terlambat
            const tglJatuhTempo = new Date(tgl_jatuh_tempo);
            const tglDikembalikan = new Date(tgl_dikembalikan);
            const hariTerlambat = Math.max(0, Math.ceil((tglDikembalikan - tglJatuhTempo) / (1000 * 60 * 60 * 24)));

            const tarifPerHari = 10000;
            const nominalDenda = hariTerlambat * tarifPerHari;

            // Insert denda baru
            const sqlInsert = `INSERT INTO denda 
                               (id_peminjaman, id_pengguna, tgl_jatuh_tempo, tgl_dikembalikan, 
                                jumlah_hari_terlambat, tarif_per_hari, nominal_denda, status) 
                               VALUES (?, ?, ?, ?, ?, ?, ?, 'belum dibayar')`;

            db.query(sqlInsert, 
                [id_peminjaman, id_pengguna, tgl_jatuh_tempo, tgl_dikembalikan, 
                 hariTerlambat, tarifPerHari, nominalDenda], 
                (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    
                    res.status(201).json({ 
                        message: "Denda berhasil dihitung",
                        data: {
                            id_peminjaman,
                            tgl_jatuh_tempo,
                            tgl_dikembalikan,
                            jumlah_hari_terlambat: hariTerlambat,
                            nominal_denda: nominalDenda
                        }
                    });
                }
            );
        });
    });
};

// ==========================================
// 3. UPDATE DENDA
// ==========================================

// Update status denda menjadi dibayar
exports.updateDenda = (req, res) => {
    const { id_peminjaman, tgl_jatuh_tempo, tgl_dikembalikan } = req.body;
    const { id } = req.params;
    
    // Jika dari hitungDenda yang update
    if (id_peminjaman && tgl_jatuh_tempo && tgl_dikembalikan && !id) {
        const sqlGet = "SELECT id_denda FROM denda WHERE id_peminjaman = ?";
        db.query(sqlGet, [id_peminjaman], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            if (results.length === 0) return res.status(404).json({ message: "Denda tidak ditemukan" });

            const id_denda = results[0].id_denda;

            // Hitung ulang
            const tglJatuhTempo = new Date(tgl_jatuh_tempo);
            const tglDikembalikan = new Date(tgl_dikembalikan);
            const hariTerlambat = Math.max(0, Math.ceil((tglDikembalikan - tglJatuhTempo) / (1000 * 60 * 60 * 24)));
            const tarifPerHari = 10000;
            const nominalDenda = hariTerlambat * tarifPerHari;

            const sqlUpdate = `UPDATE denda SET 
                               tgl_jatuh_tempo = ?, 
                               tgl_dikembalikan = ?, 
                               jumlah_hari_terlambat = ?, 
                               nominal_denda = ? 
                               WHERE id_denda = ?`;

            db.query(sqlUpdate, 
                [tgl_jatuh_tempo, tgl_dikembalikan, hariTerlambat, nominalDenda, id_denda], 
                (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    return res.json({ message: "Denda berhasil diupdate" });
                }
            );
        });
    } else if (id) {
        // Update status dibayar
        const sqlUpdate = "UPDATE denda SET status = 'dibayar', updated_at = NOW() WHERE id_denda = ?";
        db.query(sqlUpdate, [id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Denda berhasil diupdate menjadi dibayar" });
        });
    }
};

// ==========================================
// 4. DELETE DENDA
// ==========================================

exports.deleteDenda = (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM denda WHERE id_denda = ?", [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: "Denda tidak ditemukan" });
        res.json({ message: "Denda berhasil dihapus" });
    });
};
