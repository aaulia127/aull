const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
    host: "localhost",
    user: "root", 
    password: "",
    database: "galeriaulia_db"
});

db.connect((err) => {
    if (err) {
        console.error("❌ Koneksi gagal:", err.message);
        process.exit(1);
    }
    console.log("✅ Terhubung ke database");

    // 1. Create TABLE pengguna
    const createPenggunaSQL = `CREATE TABLE IF NOT EXISTS pengguna (
        id_user INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        nama VARCHAR(100) NOT NULL,
        role VARCHAR(50) DEFAULT 'peminjam',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`;

    // 2. Create TABLE kategori
    const createKategoriSQL = `CREATE TABLE IF NOT EXISTS kategori (
        id_kategori INT PRIMARY KEY AUTO_INCREMENT,
        nama_kategori VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`;

    // 3. Create TABLE alat
    const createAlatSQL = `CREATE TABLE IF NOT EXISTS alat (
        id_alat INT PRIMARY KEY AUTO_INCREMENT,
        nama_alat VARCHAR(255) NOT NULL,
        id_kategori INT,
        stok INT DEFAULT 0,
        lokasi VARCHAR(255),
        deskripsi TEXT,
        harga INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori)
    );`;

    // 4. Create TABLE peminjaman
    const createPeminjamanSQL = `CREATE TABLE IF NOT EXISTS peminjaman (
        id_peminjaman INT PRIMARY KEY AUTO_INCREMENT,
        id_pengguna INT NOT NULL,
        id_alat INT NOT NULL,
        tgl_pinjam DATE NOT NULL,
        tgl_kembali DATE,
        jumlah_pinjam INT DEFAULT 1,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_user),
        FOREIGN KEY (id_alat) REFERENCES alat(id_alat)
    );`;

    // 5. Create TABLE log_aktivitas
    const createLogSQL = `CREATE TABLE IF NOT EXISTS log_aktivitas (
        id_log INT PRIMARY KEY AUTO_INCREMENT,
        id_user INT,
        aksi TEXT,
        waktu TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_user) REFERENCES pengguna(id_user)
    );`;

    // 6. Create TABLE denda
    const createDendaSQL = `CREATE TABLE IF NOT EXISTS denda (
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

    // Execute semua SQL
    db.query(createPenggunaSQL, (err) => {
        if (err) console.error("❌ Error create pengguna:", err.message);
        else console.log("✅ Table pengguna ready");
    });

    db.query(createKategoriSQL, (err) => {
        if (err) console.error("❌ Error create kategori:", err.message);
        else console.log("✅ Table kategori ready");
    });

    db.query(createAlatSQL, (err) => {
        if (err) console.error("❌ Error create alat:", err.message);
        else console.log("✅ Table alat ready");
    });

    db.query(createPeminjamanSQL, (err) => {
        if (err) console.error("❌ Error create peminjaman:", err.message);
        else console.log("✅ Table peminjaman ready");
    });

    db.query(createLogSQL, (err) => {
        if (err) console.error("❌ Error create log_aktivitas:", err.message);
        else console.log("✅ Table log_aktivitas ready");
    });

    db.query(createDendaSQL, (err) => {
        if (err) console.error("❌ Error create denda:", err.message);
        else console.log("✅ Table denda ready");

        setTimeout(() => {
            console.log("\n✅ SEMUA TABEL BERHASIL DIBUAT!");
            db.end();
            process.exit(0);
        }, 1000);
    });
});
