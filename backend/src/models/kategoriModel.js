const db = require("../config/db");

const Kategori = {
    // 1. Mengambil semua data kategori
    getAll: (callback) => {
        const query = "SELECT * FROM kategori";
        return db.query(query, callback);
    },

    // 2. Mengambil satu kategori berdasarkan ID
    getById: (id, callback) => {
        const query = "SELECT * FROM kategori WHERE id_kategori = ?";
        return db.query(query, [id], callback);
    },

    // 3. Menambah kategori baru
    create: (data, callback) => {
        const query = "INSERT INTO kategori (nama_kategori) VALUES (?)";
        return db.query(query, [data.nama_kategori], callback);
    },

    // 4. Memperbarui data kategori
    update: (id, data, callback) => {
        const query = "UPDATE kategori SET nama_kategori = ? WHERE id_kategori = ?";
        return db.query(query, [data.nama_kategori, id], callback);
    },

    // 5. Menghapus kategori
    delete: (id, callback) => {
        const query = "DELETE FROM kategori WHERE id_kategori = ?";
        return db.query(query, [id], callback);
    }
};

module.exports = Kategori;