const mysql = require('mysql2');

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'galeriaulia_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

db.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database Gagal Konek:', err.message);
  } else {
    console.log('✅ DATABASE TERHUBUNG (db_peminjaman_ukk)');
    connection.release();
  }
});

// UBAH JADI INI (Hapus .promise())
module.exports = db;