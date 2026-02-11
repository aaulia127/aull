import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DashboardAdmin from './pages/DashboardAdmin.jsx';
import DashboardPetugas from './pages/DashboardPetugas.jsx';
import DashboardPeminjam from './pages/DashboardPeminjam.jsx';
import DataAlat from './pages/DataAlat.jsx'; 

import Peminjaman from './pages/Peminjaman.jsx';
import AlatTersedia from './pages/AlatTersedia.jsx';
import KategoriPage from './pages/KategoriPage.jsx'; 
import UsersPage from './pages/UsersPage.jsx'; 
import LogAktivitas from './pages/LogAktivitas.jsx';
import AlatPage from './pages/AlatPage.jsx';
import LaporanPage from './pages/LaporanPage.jsx';
import DendaPage from './pages/DendaPage.jsx';

import AddPeminjaman from "./components/AddPeminjaman.jsx";
import RiwayatPeminjaman from "./pages/RiwayatPeminjaman.jsx";
import PersetujuanPetugas from "./pages/PersetujuanPetugas.jsx"; 

function App() {
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* Route Login */}
        <Route path="/login" element={<Login />} />
        
        {/* Route Terproteksi (Hanya bisa dibuka jika sudah Login) */}
        <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/dashboard-admin" element={isAuthenticated ? <DashboardAdmin /> : <Navigate to="/login" />} />
        <Route path="/dashboard-petugas" element={isAuthenticated ? <DashboardPetugas /> : <Navigate to="/login" />} />
        <Route path="/dashboard-peminjam" element={isAuthenticated ? <DashboardPeminjam /> : <Navigate to="/login" />} />
        <Route path="/users" element={isAuthenticated ? <UsersPage /> : <Navigate to="/login" />} />
        <Route path="/alat" element={isAuthenticated ? <DataAlat /> : <Navigate to="/login" />} />
        <Route path="/alat-tersedia" element={isAuthenticated ? <AlatTersedia /> : <Navigate to="/login" />} />
        <Route path="/kategori" element={isAuthenticated ? <KategoriPage /> : <Navigate to="/login" />} />
        <Route path="/peminjaman" element={isAuthenticated ? <Peminjaman /> : <Navigate to="/login" />} />
        <Route path="/denda" element={isAuthenticated ? <DendaPage /> : <Navigate to="/login" />} />
        <Route path="/log-aktivitas" element={isAuthenticated ? <LogAktivitas /> : <Navigate to="/login" />} />
        <Route path="/cetak-laporan" element={isAuthenticated ? <LaporanPage /> : <Navigate to="/login" />} />
        <Route path="/riwayat-peminjaman" element={<RiwayatPeminjaman />} />
        <Route path="/peminjaman/tambah" element={<AddPeminjaman />} />
         {/*halaman kusus petugas*/}
  <Route path="/persetujuan-petugas" element={<PersetujuanPetugas />} />

        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
        <Route path="/riwayat-peminjaman" element={<RiwayatPeminjaman />} />
       
      </Routes>
    </Router>
  );
}

export default App;