const express = require("express");
const router = express.Router();
const kategoriController = require("../controllers/kategoriController");
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

// Endpoint: GET /api/kategori (atau /api/categories)
router.get("/", verifyToken, kategoriController.getAllKategori);

// Riwayat kategori (log) - Admin
router.get("/riwayat", verifyToken, isAdmin, kategoriController.getKategoriHistory);

// Endpoint khusus Admin sesuai tabel fitur UKK
router.post("/", verifyToken, isAdmin, kategoriController.createKategori);
router.put("/:id", verifyToken, isAdmin, kategoriController.updateKategori);
router.delete("/:id", verifyToken, isAdmin, kategoriController.deleteKategori);

module.exports = router;