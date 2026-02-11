const mysql = require("mysql2");
const konekMysql = mysql.createConnection({
    host: "localhost",
    user: "root", 
    password: "", 
});

const createUserTable = (koneksi) => {
    const q = `CREATE TABLE IF NOT EXISTS users (
    id INT(11) PRIMARY KEY AUTO_INCREMENT,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(100) NOT NULL

);`;
    koneksi.query(q, (err, result) => {
        if (err) {
            console.error("error buat table user", err.stack);
            return;
        }
        console.log("table user berhasil di buat");
    });
};

const createAlatTable = (koneksi) => {
    const q = `CREATE TABLE IF NOT EXISTS alat (
        id_alat INT PRIMARY KEY AUTO_INCREMENT,
        nama_alat VARCHAR(255) NOT NULL,
        id_kategori INT,
        stok INT DEFAULT 0,
        lokasi VARCHAR(255),
        deskripsi TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`;
    koneksi.query(q, (err, result) => {
        if (err) {
            console.error("error buat table alat", err.stack);
            return;
        }
        console.log("table alat berhasil di buat atau sudah ada");

        // Ensure 'lokasi' column exists (in case table existed before)
        koneksi.query("SHOW COLUMNS FROM alat LIKE 'lokasi'", (err2, results) => {
            if (err2) {
                console.error("error cek kolom lokasi", err2.stack);
                return;
            }
            if (!results || results.length === 0) {
                koneksi.query("ALTER TABLE alat ADD COLUMN lokasi VARCHAR(255) AFTER stok", (err3) => {
                    if (err3) {
                        console.error("error menambahkan kolom lokasi", err3.stack);
                        return;
                    }
                    console.log("kolom lokasi berhasil ditambahkan ke tabel alat");
                });
            }

            // Ensure 'harga' column exists
            koneksi.query("SHOW COLUMNS FROM alat LIKE 'harga'", (err4, results4) => {
                if (err4) {
                    console.error("error cek kolom harga", err4.stack);
                    return;
                }
                if (!results4 || results4.length === 0) {
                    koneksi.query("ALTER TABLE alat ADD COLUMN harga INT DEFAULT 0 AFTER lokasi", (err5) => {
                        if (err5) {
                            console.error("error menambahkan kolom harga", err5.stack);
                            return;
                        }
                        console.log("kolom harga berhasil ditambahkan ke tabel alat");
                    });
                }
            });
        });
    });
};

const createDendaTable = (koneksi) => {
    const q = `CREATE TABLE IF NOT EXISTS denda (
        id_denda INT PRIMARY KEY AUTO_INCREMENT,
        id_peminjaman INT NOT NULL,
        id_pengguna INT NOT NULL,
        tgl_jatuh_tempo DATE,
        tgl_dikembalikan DATE,
        jumlah_hari_terlambat INT DEFAULT 0,
        tarif_per_hari INT DEFAULT 10000,
        nominal_denda INT DEFAULT 0,
        status VARCHAR(50) DEFAULT 'belum dibayar',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (id_peminjaman) REFERENCES peminjaman(id_peminjaman),
        FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_user)
    );`;
    koneksi.query(q, (err, result) => {
        if (err) {
            console.error("error buat table denda", err.stack);
            return;
        }
        console.log("table denda berhasil di buat atau sudah ada");
    });
};

const migration = () => {
    konekMysql.connect((err) => {
        if (err) {
            console.error("Error koneksi ke database", err.stack);
            return;
        }
        console.log("berhasil konek mysql");
        konekMysql.query(
            "CREATE DATABASE IF NOT EXISTS galeriaulia_db",
            (err, result) => {
                if (err) {
                    console.error("Error membuat database", err.stack);
                    return;
                }
                console.log("Database berhasil dibuat atau sudah ada.");
                

                const koneksi = require("../config/db");
                createUserTable(koneksi);
                createAlatTable(koneksi);
                createDendaTable(koneksi);

                konekMysql.end();
            }
        );
    });
};

module.exports = migration;