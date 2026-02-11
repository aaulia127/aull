const express = require('express');
const router = express.Router();
const dendaController = require('../controllers/dendaController');

// Impor middleware
const { verifyToken, isPetugas, isAdmin } = require('../middleware/authMiddleware');

// ==========================================
// ROUTE DENDA
// ==========================================

// READ: Ambil data denda (semua role bisa akses, tapi data di-filter berdasarkan role)
// Peminjam: hanya lihat denda milik mereka
// Petugas/Admin: lihat semua denda
router.get('/', verifyToken, dendaController.getAllDenda);

// READ: Ambil denda berdasarkan id_peminjaman
router.get('/peminjaman/:id_peminjaman', verifyToken, dendaController.getDendaByPeminjaman);

// CREATE: Hitung dan buat denda otomatis (Hanya Petugas/Admin)
router.post('/', verifyToken, isPetugas, dendaController.hitungDenda);

// UPDATE: Update denda (Hanya Petugas/Admin)
router.put('/:id', verifyToken, isPetugas, dendaController.updateDenda);

// DELETE: Hapus denda (Hanya Admin)
router.delete('/:id', verifyToken, isAdmin, dendaController.deleteDenda);

module.exports = router;
