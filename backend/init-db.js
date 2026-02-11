const mysql = require('mysql2');

// Koneksi langsung ke MySQL tanpa database dulu
const conn = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: ''
});

conn.connect((err) => {
    if (err) {
        console.error('❌ Koneksi MySQL gagal:', err.message);
        process.exit(1);
    }
    console.log('✅ Terhubung ke MySQL');

    // 1. Buat database
    conn.query('CREATE DATABASE IF NOT EXISTS galeriaulia_db', (err) => {
        if (err) {
            console.error('❌ Error create database:', err.message);
            conn.end();
            process.exit(1);
        }
        console.log('✅ Database galeriaulia_db ok');

        // 2. Gunakan database
        conn.query('USE galeriaulia_db', (err) => {
            if (err) {
                console.error('❌ Error use database:', err.message);
                conn.end();
                process.exit(1);
            }
            console.log('✅ Menggunakan database galeriaulia_db');

            // 3. Buat semua tabel
            const tables = [
                `CREATE TABLE IF NOT EXISTS pengguna (
                    id_user INT PRIMARY KEY AUTO_INCREMENT,
                    username VARCHAR(100) NOT NULL UNIQUE,
                    password VARCHAR(255) NOT NULL,
                    nama VARCHAR(100) NOT NULL,
                    role VARCHAR(50) DEFAULT 'peminjam',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`,

                `CREATE TABLE IF NOT EXISTS kategori (
                    id_kategori INT PRIMARY KEY AUTO_INCREMENT,
                    nama_kategori VARCHAR(255) NOT NULL UNIQUE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )`,

                `CREATE TABLE IF NOT EXISTS alat (
                    id_alat INT PRIMARY KEY AUTO_INCREMENT,
                    nama_alat VARCHAR(255) NOT NULL,
                    id_kategori INT,
                    stok INT DEFAULT 0,
                    lokasi VARCHAR(255),
                    deskripsi TEXT,
                    harga INT DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori)
                )`,

                `CREATE TABLE IF NOT EXISTS peminjaman (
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
                )`,

                `CREATE TABLE IF NOT EXISTS log_aktivitas (
                    id_log INT PRIMARY KEY AUTO_INCREMENT,
                    id_user INT,
                    aksi TEXT,
                    waktu TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (id_user) REFERENCES pengguna(id_user)
                )`,

                `CREATE TABLE IF NOT EXISTS denda (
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
                )`
            ];

            let count = 0;
            tables.forEach((sql, index) => {
                conn.query(sql, (err) => {
                    if (err) {
                        console.error(`❌ Error tabel ${index + 1}:`, err.message);
                    } else {
                        count++;
                        console.log(`✅ Tabel ${index + 1}/${tables.length} jadi`);
                    }

                    // Jika semua tabel selesai
                    if (count === tables.length) {
                        console.log('\n✅✅✅ SEMUA TABEL BERHASIL DIBUAT! ✅✅✅\n');

                        // Insert data contoh
                        const inserts = [
                            `INSERT INTO pengguna (username, password, nama, role) 
                             VALUES ('admin', 'admin123', 'Administrator', 'admin'),
                                    ('petugas', 'petugas123', 'Staff Petugas', 'petugas'),
                                    ('peminjam', 'peminjam123', 'Budi Peminjam', 'peminjam')
                             ON DUPLICATE KEY UPDATE id_user=id_user`,

                            `INSERT INTO kategori (nama_kategori) 
                             VALUES ('Peralatan Outdoor'),
                                    ('Peralatan Camping'),
                                    ('Tips Paket'),
                                    ('Elektronik')
                             ON DUPLICATE KEY UPDATE id_kategori=id_kategori`
                        ];

                        let insertCount = 0;
                        inserts.forEach((sql, idx) => {
                            conn.query(sql, (err) => {
                                if (err && err.code !== 'ER_DUP_ENTRY') {
                                    console.error(`❌ Error insert ${idx + 1}:`, err.message);
                                } else {
                                    insertCount++;
                                    console.log(`✅ Insert ${idx + 1}/${inserts.length} selesai`);
                                }

                                if (insertCount === inserts.length) {
                                    console.log('\n✅ DATA CONTOH BERHASIL DITAMBAHKAN!\n');
                                    console.log('LOGIN CREDENTIALS:');
                                    console.log('  Admin: admin / admin123');
                                    console.log('  Petugas: petugas / petugas123');
                                    console.log('  Peminjam: peminjam / peminjam123\n');
                                    conn.end();
                                    process.exit(0);
                                }
                            });
                        });
                    }
                });
            });
        });
    });
});
