const express = require('express');
const router = express.Router();
const alatController = require('../controllers/alatController');

// Ambil fungsi dari Controller & Middleware menggunakan { }
const { getAllAlat, createAlat, updateAlat, deleteAlat, getAlatById } = require('../controllers/alatController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Route Daftar Alat (Bisa diakses semua yang sudah login)
router.get('/', verifyToken, alatController.getAllAlat);

// Route CRUD Alat (Hanya Admin)
router.post('/', verifyToken, isAdmin, createAlat);
router.put('/:id', verifyToken, isAdmin, updateAlat);
router.delete('/:id', verifyToken, isAdmin, deleteAlat);

module.exports = router;