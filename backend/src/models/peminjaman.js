const db = require("../config/db");

const Peminjaman = {
  // Ambil semua data untuk laporan (Admin/Petugas)
  getAll: (callback) => {
    const query = `
      SELECT peminjaman.*, users.nama_lengkap, alat.nama_alat 
      FROM peminjaman 
      JOIN users ON peminjaman.id_user = users.id_user 
      JOIN alat ON peminjaman.id_alat = alat.id_alat`;
    return db.query(query, callback);
  },

  // Tambah pengajuan (Peminjam)
  create: (data, callback) => {
    return db.query("INSERT INTO peminjaman SET ?", data, callback);
  },

  // Update status (Petugas)
  updateStatus: (id, status, callback) => {
    return db.query("UPDATE peminjaman SET status = ? WHERE id_peminjaman = ?", [status, id], callback);
  }
};

module.exports = Peminjaman;