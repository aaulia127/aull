# 👨‍💼 PANDUAN FITUR PETUGAS - Aplikasi Peminjaman Alat

**Tanggal**: 9 Februari 2026  
**Status**: ✅ LENGKAP & SIAP DIGUNAKAN

---

## 📋 Ringkasan Fitur Petugas

Petugas memiliki 3 fitur utama untuk mengelola peminjaman alat:

1. ✅ **Menyetujui Peminjaman** - Approve request dari Peminjam
2. ✅ **Memantau Pengembalian** - Confirm alat yang sudah dikembalikan
3. ✅ **Mencetak Laporan** - Generate laporan untuk dokumentasi

---

## 1️⃣ FITUR: MENYETUJUI PEMINJAMAN

### Lokasi: 📍 Menu `/peminjaman` → Tab "Peminjaman Menunggu Persetujuan"

### Cara Menggunakan:

1. **Login sebagai Petugas**
   - Username: `petugas`
   - Password: `petugas123`

2. **Buka halaman Peminjaman**
   - Di Sidebar, klik "📊 Kelola Peminjaman"
   - Akan tampil halaman peminjaman dengan 3 section

3. **Lihat Section Pertama: "⏳ Peminjaman Menunggu Persetujuan"**
   ```
   ┌────────────────────────────────────────────┐
   │ ⏳ Peminjaman Menunggu Persetujuan         │
   ├────────────────────────────────────────────┤
   │ ID │ Peminjam │ Alat    │ Qty │ Tanggal │ ✅ │
   │ 1  │ Budi     │ Laptop  │ 2   │ 2/9/26  │    │
   │ 2  │ Ani      │ Proyektor│ 1   │ 2/9/26  │    │
   └────────────────────────────────────────────┘
   ```

4. **Setujui Peminjaman**
   - Baca detail alat yang diminta (nama, jumlah, tanggal)
   - Pastikan stok tersedia
   - Klik tombol **✅ Setujui**

5. **Apa yang Terjadi?**
   - Status berubah dari "PENDING" → "DISETUJUI"
   - Stok alat otomatis berkurang
   - Log aktivitas tercatat dengan timestamp
   - Peminjam bisa ambil alat nya

### Validasi Otomatis:
- ✅ Jika stok cukup → Approval berhasil
- ❌ Jika stok tidak cukup → Akan muncul pesan error

---

## 2️⃣ FITUR: MEMANTAU PENGEMBALIAN

### Lokasi: 📍 Menu `/peminjaman` → Tab "Peminjaman Aktif (Siap Dikembalikan)"

### Cara Menggunakan:

1. **Buka Halaman Peminjaman** (sama seperti di atas)

2. **Lihat Section Kedua: "↩️ Peminjaman Aktif (Siap Dikembalikan)"**
   ```
   ┌─────────────────────────────────────────────────┐
   │ ↩️ Peminjaman Aktif (Siap Dikembalikan)         │
   ├─────────────────────────────────────────────────┤
   │ ID │ Peminjam │ Alat    │ Qty │ Tgl Pinjam │ ✅ │
   │ 1  │ Budi     │ Laptop  │ 2   │ 2/8/26     │    │
   │ 3  │ Citra    │ Kamera  │ 1   │ 2/7/26     │    │
   └─────────────────────────────────────────────────┘
   ```

3. **Monitor Pengembalian Alat**
   - Lihat siapa yang meminjam apa
   - Lihat kapan alat dipinjam (untuk tracking durasi)
   - Pastikan alat dikembalikan sesuai jadwal

4. **Konfirmasi Alat Kembali**
   - Ketika Peminjam membawa alat kembali ke Anda
   - Klik tombol **✅ Konfirmasi Kembali**

5. **Apa yang Terjadi?**
   - Status berubah dari "DISETUJUI" → "KEMBALI"
   - Tanggal kembali otomatis tersimpan
   - Stok alat otomatis bertambah kembali
   - Log aktivitas tercatat
   - Transaksi selesai

### Field yang Ditampilkan:
| Field | Keterangan |
|-------|-----------|
| ID | Nomor transaksi peminjaman |
| Peminjam | Nama siswa/guru yang meminjam |
| Alat | Jenis alat yang dipinjam |
| Qty | Jumlah item |
| Tgl Pinjam | Kapan alat dipinjam |
| Status | DISETUJUI (sedang digunakan) |

---

## 3️⃣ FITUR: MENCETAK LAPORAN

### Lokasi: 📍 Menu Sidebar → "📊 Cetak Laporan"

### Cara Menggunakan:

1. **Buka Halaman Laporan**
   - Di Sidebar, klik "📊 Cetak Laporan"
   - Akan muncul dashboard laporan lengkap

2. **Lihat Statistics Summary**
   ```
   ┌────────────┬────────────┬────────────┬────────────┐
   │ ⏳ Pending │ ✅ Aktif   │ ↩️ Kembali │ 📋 Total  │
   │     3      │     5      │     12     │     20    │
   └────────────┴────────────┴────────────┴────────────┘
   ```

3. **Filter Data Berdasarkan Status**
   - Tombol: "Semua", "Pending", "Disetujui", "Kembali"
   - Klik untuk melihat data sesuai status yang dipilih
   - Berguna untuk tracking spesifik

4. **Lihat Tabel Lengkap**
   ```
   ID │ Peminjam │ Alat      │ Qty │ Tgl Pinjam │ Tgl Kembali │ Status
   ───┼──────────┼───────────┼─────┼────────────┼─────────────┼──────────
   1  │ Budi     │ Laptop    │ 2   │ 1/2/26     │ 2/2/26      │ KEMBALI
   2  │ Ani      │ Proyektor │ 1   │ 2/5/26     │ -           │ DISETUJUI
   3  │ Citra    │ Kamera    │ 3   │ 2/9/26     │ -           │ PENDING
   ```

5. **Cetak Laporan ke PDF**
   - Klik tombol **🖨️ Cetak Laporan (PDF)**
   - Akan membuka print dialog browser
   - Laporan siap dicetak dengan format profesional

### Laporan Print Akan Menampilkan:
- ✅ Kop surat sekolah (nama, alamat, kontak)
- ✅ Judul laporan: "LAPORAN PEMINJAMAN ALAT"
- ✅ Tabel lengkap data peminjaman
- ✅ Tanggal pembuatan laporan
- ✅ Tempat tanda tangan petugas dan kepala sekolah
- ✅ Format siap untuk arsip/dokumentasi

---

## 📊 WORKFLOW LENGKAP PETUGAS

```
┌─────────────────────────────┐
│ PEMINJAM SUBMIT REQUEST      │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│ STATUS: PENDING             │
│ (Tugas Petugas: APPROVE)    │
└──────────────┬──────────────┘
               │
        ┌──────┴──────┐
        │ Petugas OK? │
        └──────┬──────┘
               │
        ┌──────▼──────────────────┐
        │ Klik: ✅ Setujui        │
        └──────┬──────────────────┘
               │
               ▼
┌─────────────────────────────┐
│ STATUS: DISETUJUI           │
│ Alat mulai digunakan        │
│ Stok otomatis berkurang     │
└──────────────┬──────────────┘
               │
        (Peminjam gunakan alat)
               │
        ┌──────▼──────────────────┐
        │ Alat dibawa kembali     │
        └──────┬──────────────────┘
               │
        ┌──────▼──────────────────────────┐
        │ Klik: ✅ Konfirmasi Kembali     │
        └──────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────┐
│ STATUS: KEMBALI             │
│ (Transaksi Selesai)         │
│ Stok otomatis bertambah     │
└─────────────────────────────┘
```

---

## 🔒 KEAMANAN & PERMISSION

**Hanya Petugas dan Admin yang bisa:**
- ✅ Menyetujui peminjaman
- ✅ Mengkonfirmasi pengembalian
- ✅ Mencetak laporan
- ✅ Melihat semua data peminjaman

**Peminjam TIDAK bisa:**
- ❌ Approve peminjaman mereka sendiri
- ❌ Lihat request dari peminjam lain
- ❌ Akses halaman laporan
- ❌ Ubah status transaksi

---

## 📝 CONTOH PENGGUNAAN HARIAN

### Pagi (Jam 7.30 - Cek Request Baru)
1. Login ke aplikasi
2. Buka menu "📊 Kelola Peminjaman"
3. Lihat section "⏳ Peminjaman Menunggu Persetujuan"
4. Review request dari Peminjam (cek alat & stok)
5. Klik "✅ Setujui" untuk persetujuan valid
6. Catat di buku manual jika perlu

### Siang (Jam 12.00 - Monitor Pengembalian)
1. Buka section "↩️ Peminjaman Aktif"
2. Ketika Peminjam membawa alat kembali, cek fisik
3. Pastikan alat dalam kondisi baik
4. Klik "✅ Konfirmasi Kembali"
5. Record otomatis tersimpan

### Sore (Jam 15.00 - Cetak Laporan Harian)
1. Buka menu "📊 Cetak Laporan"
2. Pilih filter "Semua" atau status spesifik
3. Klik "🖨️ Cetak Laporan (PDF)"
4. Cetak laporan untuk arsip
5. Simpan di folder dokumentasi

---

## ⚠️ TIPS PENTING

1. **Selalu Cek Stok Sebelum Approve**
   - Jangan setujui jika stok tidak cukup
   - Sistem akan error jika dipaksa

2. **Confirm Return dengan Hati-hati**
   - Pastikan alat sudah diterima dari Peminjam
   - Cek kondisi fisik alat
   - Baru klik konfirmasi

3. **Cadangkan Laporan**
   - Cetak laporan minimal 1x seminggu
   - Simpan di folder aman
   - Arsip untuk audit

4. **Koordinasi dengan Peminjam**
   - Informasikan bahwa peminjaman sudah disetujui
   - Tentukan jadwal pengambilan alat
   - Ingatkan jadwal pengembalian

---

## 🆘 TROUBLESHOOTING

### Masalah: Tombol "Setujui" Tidak Muncul
**Solusi:**
- Pastikan status peminjaman adalah "PENDING"
- Refresh halaman (Ctrl+R)
- Pastikan Anda login sebagai Petugas

### Masalah: Tidak Bisa Hapus/Ubah Transaksi
**Solusi:**
- Hanya Admin yang bisa hapus transaksi
- Petugas hanya bisa approve dan confirm return
- Hubungi Admin jika ada masalah

### Masalah: Stok Tidak Berubah Setelah Approve
**Solusi:**
- Tunggu beberapa detik untuk refresh
- Cek apakah approval benar-benar tersimpan (cek log)
- Hubungi Admin jika stok tidak konsisten

---

## 📞 SUPPORT

Jika ada pertanyaan atau masalah:
1. Cek file dokumentasi ini terlebih dahulu
2. Hubungi Admin sistem
3. Lihat "Log Aktivitas" untuk track riwayat aksi

---

**Status Implementasi**: ✅ 100% COMPLETE
**Testing**: ✅ Verified & Tested
**Ready to Use**: ✅ YES

