import React from "react";
import Sidebar from "../components/Sidebar";
import Laporan from "../components/Laporan";

export default function LaporanPage() {
  const role = localStorage.getItem('role');
  
  // Cek akses - hanya Petugas/Admin yang bisa akses halaman laporan
  if (role !== 'admin' && role !== 'petugas') {
    return (
      <div style={{ display: 'flex', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
        <Sidebar />
        <div style={{ marginLeft: '260px', padding: '30px', width: 'calc(100% - 260px)' }}>
          <h2 style={{ color: '#e74c3c' }}>❌ Akses Ditolak</h2>
          <p>Hanya Admin dan Petugas yang bisa mengakses laporan.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ marginLeft: '260px', padding: '30px', width: 'calc(100% - 260px)' }}>
        <h2 style={{ color: '#2c3e50', marginBottom: '5px' }}>📊 Laporan Peminjaman Alat</h2>
        <p style={{ color: '#7f8c8d', marginBottom: '25px' }}>
          {role === 'admin' ? 'Laporan lengkap semua peminjaman' : 'Pantau dan cetak laporan peminjaman'}
        </p>
        <Laporan />
      </div>
    </div>
  );
}
