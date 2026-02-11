const express = require('express');
const router = express.Router();
const peminjamanController = require('../controllers/peminjamanController');

// Impor middleware pastikan penamaannya sesuai dengan file authMiddleware.js kamu
const { verifyToken, isPetugas, isAdmin } = require('../middleware/authMiddleware');


router.get('/log', verifyToken, isPetugas, peminjamanController.getLogAktivitas);

// ==========================================
// 2. MANAJEMEN PEMINJAMAN
// ==========================================

// READ: Ambil data peminjaman (semua role bisa akses, tapi data di-filter berdasarkan role)
router.get('/', verifyToken, peminjamanController.getAllPeminjaman);

// CREATE: Tambah/Ajukan peminjaman
// Semua user yang login (verifyToken) boleh mengajukan pinjaman
router.post('/',verifyToken, peminjamanController.createPeminjaman);

// UPDATE: Setujui peminjaman (Hanya Petugas/Admin)
router.put('/setujui/:id', verifyToken, isPetugas, peminjamanController.setujuiPeminjaman);

// UPDATE: Konfirmasi Pengembalian (Hanya Petugas/Admin)
router.put('/kembali/:id', verifyToken, isPetugas, peminjamanController.kembalikanAlat);

// DELETE: Hapus Data Transaksi (Hanya Admin)
router.delete('/:id', verifyToken, isAdmin, peminjamanController.deletePeminjaman);

module.exports = router;