const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// PASTIKAN HANYA ADA SATU BARIS IMPORT MIDDLEWARE SEPERTI INI
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Route Login tidak butuh token (Semua bisa akses)
router.post("/login", userController.loginUser);

// Route CRUD User (Hanya Admin yang bisa akses)
// Urutannya: verifyToken dulu, baru isAdmin
router.get("/", verifyToken, isAdmin, userController.getAllUsers);
router.post("/", verifyToken, isAdmin, userController.createUser);
router.put("/:id", verifyToken, isAdmin, userController.updateUser);
router.delete("/:id", verifyToken, isAdmin, userController.deleteUser);

module.exports = router;