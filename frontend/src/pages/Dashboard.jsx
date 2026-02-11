import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; 
import Sidebar from '../components/Sidebar';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalAlat: 0,
        pinjamMenunggu: 0,
        pinjamAktif: 0,
        totalUser: 0
    });
    const [loading, setLoading] = useState(true);

    // Ambil data user dari localStorage
    const user = JSON.parse(localStorage.getItem('user')) || { nama: 'Guest', role: 'peminjam' };
    const username = localStorage.getItem('username') || user.nama;
    const role = (user.role || 'peminjam').toLowerCase();

    // Redirect admin ke dashboard admin, petugas ke dashboard petugas, peminjam ke dashboard peminjam
    useEffect(() => {
        if (role === 'admin') {
            navigate('/dashboard-admin', { replace: true });
        } else if (role === 'petugas') {
            navigate('/dashboard-petugas', { replace: true });
        } else if (role === 'peminjam') {
            navigate('/dashboard-peminjam', { replace: true });
        }
    }, [role, navigate]);

    const handleLogout = () => {
        if (window.confirm("⚠️ Apakah Anda yakin ingin logout?")) {
            localStorage.clear();
            alert("✅ Logout Berhasil!");
            window.location.replace('/login');
        }
    };

    // SVG Logo
    const logoSVG = `
    <svg width="60" height="60" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" rx="12" fill="#1a5f3f" opacity="0.1"/>
      <path d="M40 15L55 30V60C55 65.5228 50.5228 70 45 70H35C29.4772 70 25 65.5228 25 60V30L40 15Z" fill="#1a5f3f" stroke="#1a5f3f" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="40" cy="45" r="6" fill="#ffffff"/>
      <path d="M35 55H45" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                
                // 1. Ambil data secara paralel dari backend
                // Endpoint ini harus sesuai dengan yang ada di app.js backend kamu
                const [resAlat, resPinjam, resUser] = await Promise.all([
                    api.get('/alat'),
                    api.get('/peminjaman'),
                    api.get('/users').catch(() => ({ data: [] })) 
                ]);

                // 2. Logika perhitungan statistik berdasarkan status
                const menunggu = resPinjam.data.filter(p => p.status === 'menunggu').length;
                const aktif = resPinjam.data.filter(p => p.status === 'disetujui').length;

                // 3. Masukkan ke state stats
                setStats({
                    totalAlat: resAlat.data.length,
                    pinjamMenunggu: menunggu,
                    pinjamAktif: aktif,
                    totalUser: resUser.data.length
                });
            } catch (err) {
                console.error("Gagal mengambil data statistik:", err);
            } finally {
                setLoading(false);
            }
        };

        // Jangan fetch jika admin (akan redirect)
        if (role !== 'admin') {
            fetchStats();
        }
    }, []);

    return (
        <div style={{ display: 'flex', background: 'linear-gradient(180deg, #f7fbf9 0%, #eef8f0 100%)', minHeight: '100vh' }}>
            <Sidebar />
            
            <div style={{ marginLeft: '260px', padding: '40px', width: '100%' }}>
                {/* TOP BRANDING HEADER */}
                <div style={{
                    backgroundColor: 'white',
                    padding: '25px',
                    borderRadius: '15px',
                    marginBottom: '30px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '20px',
                    borderLeft: '5px solid #2d8659'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1 }}>
                        <div style={{ flex: 'shrink', minWidth: '70px' }} dangerouslySetInnerHTML={{ __html: logoSVG }} />
                        <div style={{ flex: 1 }}>
                            <h1 style={{ margin: '0 0 5px 0', color: '#1a5f3f', fontSize: '1.6rem', fontWeight: '700' }}>
                                🏕️ Sudut Alam Adventure
                            </h1>
                            <p style={{ margin: 0, color: '#2d8659', fontSize: '0.9rem', fontWeight: '600' }}>
                                Sistem Manajemen Peminjaman Alat Petualangan
                            </p>
                        </div>
                    </div>

                    {/* PROFILE CARD */}
                    <div style={{
                        backgroundColor: '#f0fdf4',
                        padding: '15px 20px',
                        borderRadius: '12px',
                        border: '2px solid #bbf7d0',
                        textAlign: 'right',
                        minWidth: '280px'
                    }}>
                        <div style={{ marginBottom: '12px' }}>
                            <p style={{ margin: '0 0 5px 0', color: '#4b7555', fontSize: '0.85rem', fontWeight: '600' }}>
                                {role === 'admin' ? '👨‍💼 Administrator' : role === 'petugas' ? '👨‍🔧 Petugas Inventaris' : '👤 Peminjam'}
                            </p>
                            <p style={{ margin: '0', color: '#1a5f3f', fontSize: '1rem', fontWeight: 'bold' }}>
                                {username}
                            </p>
                            <p style={{ margin: '3px 0 0 0', color: '#7f8c8d', fontSize: '0.8rem' }}>
                                Status: <span style={{ color: '#2d8659', fontWeight: 'bold' }}>{role?.toUpperCase()}</span>
                            </p>
                        </div>
                        <button
                            onClick={handleLogout}
                            style={{
                                width: '100%',
                                padding: '10px 15px',
                                backgroundColor: '#dc2626',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                transition: '0.3s',
                                marginTop: '10px'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#b91c1c'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#dc2626'}
                        >
                            🚪 Logout
                        </button>
                    </div>
                </div>

                {/* WELCOME MESSAGE */}
                <div style={{
                    backgroundColor: 'linear-gradient(135deg, #1a5f3f 0%, #2d8659 100%)',
                    color: 'white',
                    padding: '20px',
                    borderRadius: '15px',
                    marginBottom: '30px',
                    fontSize: '0.95rem'
                }}>
                    <strong>Selamat datang kembali! 👋</strong> Anda login sebagai {role === 'admin' ? 'Administrator' : role === 'petugas' ? 'Petugas Inventaris' : 'Peminjam'} di sistem Sudut Alam Adventure.
                </div>

                {/* Kartu Statistik (Tema Hijau Adventure) */}
                <div style={gridStyle}>
                    <Card title="Total Alat" value={stats.totalAlat} color="#ecfdf5" textColor="#065f46" icon="🛠️" />
                    <Card title="Menunggu" value={stats.pinjamMenunggu} color="#fffbeb" textColor="#92400e" icon="⏳" />
                    <Card title="Dipinjam" value={stats.pinjamAktif} color="#f0fdf4" textColor="#15803d" icon="📦" />
                    <Card title="Total User" value={stats.totalUser} color="#ecfdf5" textColor="#065f46" icon="👥" />
                </div>

                {/* Bagian Bawah */}
                <div style={{ marginTop: '30px', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '25px' }}>
                    <div style={mainCardStyle}>
                        <h3 style={{ marginTop: 0, color: '#1b2559' }}>Aktivitas Terbaru</h3>
                        <p style={{ color: '#a3aed0', fontSize: '0.9rem' }}>Selamat datang di sistem manajemen inventaris sekolah.</p>
                        <div style={{ padding: '40px', textAlign: 'center', border: '2px dashed #e0e5f2', borderRadius: '15px', marginTop: '20px' }}>
                            {loading ? (
                                <p style={{ color: '#707eae' }}>Memuat data...</p>
                            ) : (
                                <p style={{ color: '#707eae' }}>Sistem siap digunakan. Pilih menu di samping untuk mengelola transaksi.</p>
                            )}
                        </div>
                    </div>

                    <div style={{ ...mainCardStyle, background: 'linear-gradient(135deg, #2d8659 0%, #1a5f3f 100%)', color: 'white' }}>
                        <h3>Info UKK</h3>
                        <p style={{ opacity: 0.8, fontSize: '0.9rem' }}>Pastikan data alat diperbarui secara berkala untuk menjaga akurasi stok barang.</p>
                        <button style={{...btnStyle, backgroundColor: '#1a5f3f', color: 'white'}}>Lihat Laporan</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Komponen Card Internal
const Card = ({ title, value, color, textColor, icon }) => (
    <div style={{ 
        flex: 1, 
        backgroundColor: 'white', 
        padding: '20px', 
        borderRadius: '20px', 
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
        border: '1px solid #f1f1f1',
        minWidth: '200px'
    }}>
        <div style={{ backgroundColor: color, padding: '15px', borderRadius: '15px', fontSize: '1.5rem' }}>
            {icon}
        </div>
        <div>
            <p style={{ margin: 0, color: '#a3aed0', fontSize: '0.85rem', fontWeight: '600' }}>{title}</p>
            <h2 style={{ margin: 0, color: '#1b2559', fontSize: '1.6rem' }}>{value}</h2>
        </div>
    </div>
);

// Styles
const gridStyle = {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap'
};

const mainCardStyle = {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '20px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
};

const btnStyle = {
    marginTop: '15px',
    padding: '10px 20px',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: 'white',
    color: '#4318FF',
    fontWeight: 'bold',
    cursor: 'pointer'
};

export default Dashboard;