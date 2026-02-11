const db = require('./src/config/db');

const sampleAlat = [
  { nama_alat: 'Tenda 4 Orang', kategori: 'Peralatan Camping', stok: 5, lokasi: 'Gudang A', deskripsi: 'Tenda tahan air, muat 4 orang', harga: 50000 },
  { nama_alat: 'Matras', kategori: 'Peralatan Camping', stok: 10, lokasi: 'Gudang A', deskripsi: 'Matras untuk tidur', harga: 10000 },
  { nama_alat: 'Kompor Portable', kategori: 'Peralatan Outdoor', stok: 4, lokasi: 'Gudang B', deskripsi: 'Kompor gas portable', harga: 30000 },
  { nama_alat: 'Headlamp', kategori: 'Peralatan Outdoor', stok: 8, lokasi: 'Gudang B', deskripsi: 'Lampu kepala, baterai included', harga: 8000 }
];

async function seed() {
  db.getConnection((err, conn) => {
    if (err) {
      console.error('Koneksi DB gagal:', err);
      process.exit(1);
    }

    const promises = sampleAlat.map(item => new Promise((resolve, reject) => {
      // cari id_kategori
      conn.query('SELECT id_kategori FROM kategori WHERE nama_kategori = ? LIMIT 1', [item.kategori], (err, results) => {
        if (err) return reject(err);
        const id_kategori = results[0]?.id_kategori || null;
        const sql = `INSERT INTO alat (nama_alat, id_kategori, stok, lokasi, deskripsi, harga) VALUES (?, ?, ?, ?, ?, ?)`;
        conn.query(sql, [item.nama_alat, id_kategori, item.stok, item.lokasi, item.deskripsi, item.harga], (err2, res2) => {
          if (err2) return reject(err2);
          resolve(res2.insertId);
        });
      });
    }));

    Promise.all(promises)
      .then(ids => {
        console.log('Seeder selesai, inserted ids:', ids);
        conn.release();
        process.exit(0);
      })
      .catch(err => {
        console.error('Seeder error:', err);
        conn.release();
        process.exit(1);
      });
  });
}

seed();
