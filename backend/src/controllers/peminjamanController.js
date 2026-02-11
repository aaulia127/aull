const db = require("../config/db");

// ==========================================
// HELPER FUNCTION: BUAT DENDA OTOMATIS
// ==========================================
const createDendaHelper = (id_peminjaman, id_pengguna, tgl_pinjam, tgl_kembali) => {
    // Tentukan masa pinjam standar (7 hari)
    const tglJatuhTempo = new Date(tgl_pinjam);
    tglJatuhTempo.setDate(tglJatuhTempo.getDate() + 7);
    
    const tglDikembalikan = new Date(tgl_kembali);
    
    // Hitung hari terlambat
    const hariTerlambat = Math.max(0, Math.ceil((tglDikembalikan - tglJatuhTempo) / (1000 * 60 * 60 * 24)));
    
    if (hariTerlambat > 0) {
        const tarifPerHari = 10000;
        const nominalDenda = hariTerlambat * tarifPerHari;
        
        // Format tanggal untuk MySQL
        const tglJatuhTempoStr = tglJatuhTempo.toISOString().slice(0, 10);
        const tglDikembalikanStr = tglDikembalikan.toISOString().slice(0, 10);
        
        const sqlDenda = `INSERT INTO denda 
                         (id_peminjaman, id_pengguna, tgl_jatuh_tempo, tgl_dikembalikan, 
                          jumlah_hari_terlambat, tarif_per_hari, nominal_denda, status) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, 'belum dibayar')`;
        
        db.query(sqlDenda, 
            [id_peminjaman, id_pengguna, tglJatuhTempoStr, tglDikembalikanStr, 
             hariTerlambat, tarifPerHari, nominalDenda], 
            (err) => {
                if (err) {
                    console.error("Error saat membuat denda:", err.message);
                } else {
                    console.log(`Denda berhasil dibuat untuk peminjaman ID ${id_peminjaman}: Rp ${nominalDenda}`);
                }
            }
        );
    }
};

// ==========================================
// 1. LOG AKTIVITAS (History)
// ==========================================
exports.getLogAktivitas = (req, res) => {
    // Pastikan nama kolom 'id_user' sesuai dengan tabel log_aktivitas kamu
    const sql = `SELECT log_aktivitas.*, pengguna.username 
                 FROM log_aktivitas 
                 JOIN pengguna ON log_aktivitas.id_user = pengguna.id_user 
                 ORDER BY waktu DESC`;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

// ==========================================
// 2. PEMINJAMAN (Core Logic)
// ==========================================

// READ: Ambil Data Peminjaman (Role-based filtering)
// Admin/Petugas: Lihat semua
// Peminjam: Lihat hanya milik mereka sendiri
exports.getAllPeminjaman = (req, res) => {
    const role = req.user.role?.toLowerCase() || 'peminjam';
    const userId = req.user.id;
    
    let sql = `SELECT p.*, a.nama_alat, u.username, u.nama as nama_pengguna
               FROM peminjaman p
               JOIN alat a ON p.id_alat = a.id_alat 
               JOIN pengguna u ON p.id_pengguna = u.id_user`;

    // Jika role adalah peminjam, hanya tampilkan data milik mereka sendiri
    if (role === 'peminjam') {
        sql += ` WHERE p.id_pengguna = ?
                 ORDER BY p.tgl_pinjam DESC`;
        
        db.query(sql, [userId], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        });
    } else {
        // Admin dan Petugas bisa melihat semua
        sql += ` ORDER BY p.tgl_pinjam DESC`;
        
        db.query(sql, (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        });
    }
};

// CREATE: Mengajukan Peminjaman Baru
exports.createPeminjaman = async (req, res) => {
    try {
        const { id_alat, tgl_pinjam, jumlah_pinjam } = req.body;

        // Proteksi jika verifyToken gagal/tidak mengirim data user
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Sesi login tidak valid, silakan login ulang." });
        }

        const id_pengguna = req.user.id; 

        if (!id_alat || !tgl_pinjam || !jumlah_pinjam) {
            return res.status(400).json({ message: "Data tidak lengkap (id_alat, tgl_pinjam, jumlah_pinjam wajib diisi)" });
        }

        const sql = `INSERT INTO peminjaman (id_pengguna, id_alat, tgl_pinjam, jumlah_pinjam, status) 
                     VALUES (?, ?, ?, ?, 'pending')`;

        db.query(sql, [id_pengguna, id_alat, tgl_pinjam, jumlah_pinjam], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });

            // Catat Log (Gunakan id_user atau id_pengguna sesuai kolom di tabel log_aktivitas)
            db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)", 
                [id_pengguna, `Mengajukan peminjaman alat ID ${id_alat}`]);

            res.status(201).json({ 
                message: "Peminjaman berhasil diajukan!",
                id_peminjaman: result.insertId 
            });
        });
    } catch (error) {
        res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
    }
};

// UPDATE: Menyetujui Peminjaman (Admin/Petugas)
exports.setujuiPeminjaman = (req, res) => {
    const { id } = req.params;

    const sqlCek = `
        SELECT p.id_alat, p.jumlah_pinjam, a.stok, a.nama_alat 
        FROM peminjaman p 
        JOIN alat a ON p.id_alat = a.id_alat 
        WHERE p.id_peminjaman = ?`;

    db.query(sqlCek, [id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: "Data tidak ditemukan" });

        const { id_alat, jumlah_pinjam, stok, nama_alat } = results[0];

        if (stok < jumlah_pinjam) {
            return res.status(400).json({ message: `Stok ${nama_alat} tidak cukup! Sisa stok: ${stok}` });
        }

        // Update status ke 'disetujui'
        db.query("UPDATE peminjaman SET status = 'disetujui' WHERE id_peminjaman = ?", [id], (err) => {
            if (err) return res.status(500).json({ error: err.message });

            // Kurangi stok barang
            db.query("UPDATE alat SET stok = stok - ? WHERE id_alat = ?", [jumlah_pinjam, id_alat], (err) => {
                if (err) return res.status(500).json({ error: err.message });

                // Catat Log
                db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)", 
                    [req.user.id, `MENYETUJUI pinjaman ID ${id}`]);

                return res.json({ message: "Peminjaman disetujui, stok berkurang." });
            });
        });
    });
};

// UPDATE: Konfirmasi Pengembalian
exports.kembalikanAlat = (req, res) => {
    const { id } = req.params;
    // Format tanggal yang aman untuk MySQL
    const tgl_kembali = new Date().toISOString().slice(0, 19).replace('T', ' ');

    const sqlCek = "SELECT id_alat, id_pengguna, jumlah_pinjam, status, tgl_pinjam FROM peminjaman WHERE id_peminjaman = ?";

    db.query(sqlCek, [id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: "Data tidak ditemukan" });
        if (results[0].status === 'kembali') return res.status(400).json({ message: "Sudah dikembalikan sebelumnya." });

        const { id_alat, id_pengguna, jumlah_pinjam, tgl_pinjam } = results[0];

        db.query("UPDATE peminjaman SET status = 'kembali', tgl_kembali = ? WHERE id_peminjaman = ?", [tgl_kembali, id], (err) => {
            if (err) return res.status(500).json({ error: err.message });

            // Tambahkan kembali stok barang
            db.query("UPDATE alat SET stok = stok + ? WHERE id_alat = ?", [jumlah_pinjam, id_alat], (err) => {
                if (err) return res.status(500).json({ error: err.message });

                // HITUNG DENDA OTOMATIS JIKA TERLAMBAT
                createDendaHelper(id, id_pengguna, tgl_pinjam, tgl_kembali);

                db.query("INSERT INTO log_aktivitas (id_user, aksi) VALUES (?, ?)", 
                    [req.user.id, `MENGONFIRMASI pengembalian ID ${id}`]);

                return res.json({ message: "Barang dikembalikan, stok bertambah." });
            });
        });
    });
};

// DELETE: Hapus Data
exports.deletePeminjaman = (req, res) => {
    const { id } = req.params;
    db.query("DELETE FROM peminjaman WHERE id_peminjaman = ?", [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: "Data tidak ditemukan." });
        return res.json({ message: "Data berhasil dihapus." });
    });
};