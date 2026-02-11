import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation(); 
  
  // Ambil data dari localStorage
  const role = localStorage.getItem('role'); 
  const username = localStorage.getItem('username');
  const nama = localStorage.getItem('nama');

  // SVG Logo untuk Sidebar
  const logoSVG = `
    <svg width="45" height="45" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" rx="12" fill="#1a5f3f" opacity="0.15"/>
      <path d="M40 15L55 30V60C55 65.5228 50.5228 70 45 70H35C29.4772 70 25 65.5228 25 60V30L40 15Z" fill="#1a5f3f" stroke="#1a5f3f" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="40" cy="45" r="6" fill="#ffffff"/>
      <path d="M35 55H45" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

  // Fungsi untuk mengatur style menu yang sedang aktif
  const getStyle = (path) => ({
    ...menuStyle,
    backgroundColor: location.pathname === path ? '#f0fdf4' : 'transparent',
    color: location.pathname === path ? '#1a5f3f' : '#555',
    fontWeight: location.pathname === path ? 'bold' : 'normal',
    borderLeft: location.pathname === path ? '4px solid #2d8659' : '4px solid transparent',
  });

  // Fungsi untuk mendapatkan badge color berdasarkan role
  const getRoleBadgeStyle = (userRole) => {
    const colors = {
      'admin': { bg: '#dcfce7', color: '#15803d', icon: '👨‍💼' },
      'petugas': { bg: '#dbeafe', color: '#0369a1', icon: '👨‍🔧' },
      'peminjam': { bg: '#f0fdf4', color: '#1a5f3f', icon: '👤' }
    };
    return colors[userRole] || { bg: '#f3f4f6', color: '#6b7280', icon: '❓' };
  };

  const roleBadge = getRoleBadgeStyle(role);

  return (
    <div style={sidebarContainerStyle}>
      {/* BRANDING SECTION */}
      <div style={{ marginBottom: '30px', paddingBottom: '20px', borderBottom: '2px solid #e0e5f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', justifyContent: 'center' }}>
          <div style={{ flex: 'shrink' }} dangerouslySetInnerHTML={{ __html: logoSVG }} />
          <div>
            <h3 style={{ color: '#1a5f3f', margin: '0', fontSize: '0.9rem', fontWeight: '700', lineHeight: '1.2' }}>
              Sudut Alam
            </h3>
            <p style={{ color: '#2d8659', margin: '2px 0 0 0', fontSize: '0.75rem', fontWeight: '600' }}>
              Adventure
            </p>
          </div>
        </div>
      </div>

      {/* Header Profile Section */}
      <div style={{ marginBottom: '30px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '10px' }}>
        <h2 style={{ color: '#1a5f3f', margin: '0 0 15px 0', fontSize: '16px', textAlign: 'center', fontWeight: '700' }}>
          🏕️ Sistem Peminjaman
        </h2>
        
        {/* User Info Card */}
        <div style={{ 
          backgroundColor: 'white', 
          padding: '12px', 
          borderRadius: '8px', 
          border: '2px solid #eee',
          marginBottom: '10px'
        }}>
          <p style={{ margin: '5px 0', fontSize: '13px', color: '#666' }}>
            <strong>👤 Pengguna</strong>
          </p>
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#333', fontWeight: 'bold' }}>
            {nama || username || 'Guest'}
          </p>
          <p style={{ margin: '5px 0', fontSize: '11px', color: '#999' }}>
            @{username}
          </p>
        </div>

        {/* Role Badge */}
        <div style={{
          backgroundColor: roleBadge.bg,
          color: roleBadge.color,
          padding: '10px 12px',
          borderRadius: '8px',
          textAlign: 'center',
          fontWeight: 'bold',
          fontSize: '13px',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          boxShadow: `0 2px 8px ${roleBadge.bg}40`
        }}>
          {roleBadge.icon} {role?.toUpperCase() || 'NO ROLE'}
        </div>
      </div>
      
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '5px', flex: 1 }}>
        {role === 'admin' ? (
          <Link to="/dashboard-admin" style={getStyle('/dashboard-admin')}>📊 Dashboard Admin</Link>
        ) : role === 'petugas' ? (
          <Link to="/dashboard-petugas" style={getStyle('/dashboard-petugas')}>📊 Dashboard Petugas</Link>
        ) : role === 'peminjam' ? (
          <Link to="/dashboard-peminjam" style={getStyle('/dashboard-peminjam')}>🏕️ Portal Saya</Link>
        ) : (
          <Link to="/dashboard" style={getStyle('/dashboard')}>📊 Dashboard</Link>
        )}

        {/* MENU KHUSUS ADMIN (Users, Kategori, Alat) */}
        {role === 'admin' && (
          <>
            <div style={sectionLabelStyle}>Manajemen Data</div>
            <Link to="/users" style={getStyle('/users')}>👤 Pengguna</Link>
            <Link to="/kategori" style={getStyle('/kategori')}>📁 Kategori</Link>
            <Link to="/alat" style={getStyle('/alat')}>🛠️ Data Alat</Link>
          </>
        )}

        {/* MENU ADMIN & PETUGAS */}
        {(role === 'admin' || role === 'petugas') && (
          <>
            <div style={sectionLabelStyle}>Laporan & Validasi</div>
            <Link to="/peminjaman" style={getStyle('/peminjaman')}>📊 Kelola Peminjaman</Link>
            <Link to="/cetak-laporan" style={getStyle('/cetak-laporan')}>📊 Cetak Laporan</Link>
            <Link to="/log-aktivitas" style={getStyle('/log-aktivitas')}>📜 Log Aktivitas</Link>
          </>
        )}

        {/* MENU PEMINJAM SAJA */}
        {role === 'peminjam' && (
          <>
            <div style={sectionLabelStyle}>Menu Saya</div>
            <Link to="/dashboard-peminjam" style={getStyle('/dashboard-peminjam')}>🏕️ Portal Peminjam</Link>
          </>
        )}
      </nav>
    </div>
  );
};

/* --- STYLING --- */
const sidebarContainerStyle = {
  width: '260px',
  height: '100vh',
  backgroundColor: '#fff',
  borderRight: '1px solid #e0e5f0',
  padding: '20px 15px',
  position: 'fixed',
  display: 'flex',
  flexDirection: 'column',
  left: 0,
  top: 0,
  boxShadow: '2px 0 4px rgba(26, 95, 63, 0.05)'
};

const sectionLabelStyle = {
  fontSize: '11px',
  color: '#bbb',
  textTransform: 'uppercase',
  letterSpacing: '1px',
  margin: '15px 0 8px 12px',
  fontWeight: 'bold'
};

const menuStyle = {
  textDecoration: 'none',
  padding: '12px 15px',
  borderRadius: '0 8px 8px 0',
  transition: '0.3s',
  display: 'block',
  fontSize: '14px'
};

export default Sidebar;