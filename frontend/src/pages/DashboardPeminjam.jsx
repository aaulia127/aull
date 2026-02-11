import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import AddPeminjaman from '../components/AddPeminjaman';
import PeminjamanAktif from '../components/PeminjamanAktif';
import RiwayatPeminjaman from '../pages/RiwayatPeminjaman.jsx';
import Denda from '../components/Denda';

const DashboardPeminjam = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('alat');
    const [alat, setAlat] = useState([]);
    const [peminjaman, setPeminjaman] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        aktif: 0,
        riwayat: 0,
        denda: 0,
        dendaNominal: 0
    });

    const user = JSON.parse(localStorage.getItem('user')) || { nama: 'Guest', role: 'peminjam' };
    const username = localStorage.getItem('username') || user.nama;
    const role = (user.role || 'peminjam').toLowerCase();

    const handleLogout = () => {
        if (window.confirm("⚠️ Apakah Anda yakin ingin logout?")) {
            localStorage.clear();
            alert("✅ Logout Berhasil!");
            window.location.replace('/login');
        }
    };

    const logoSVG = `
    <svg width="60" height="60" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" rx="12" fill="#1a5f3f" opacity="0.1"/>
      <path d="M40 15L55 30V60C55 65.5228 50.5228 70 45 70H35C29.4772 70 25 65.5228 25 60V30L40 15Z" fill="#1a5f3f" stroke="#1a5f3f" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="40" cy="45" r="6" fill="#ffffff"/>
      <path d="M35 55H45" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

    useEffect(() => {
        // Cek jika bukan peminjam
        if (role !== 'peminjam') {
            navigate('/dashboard', { replace: true });
        }
        fetchData();
    }, [role, navigate]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [resAlat, resPinjam, resDenda] = await Promise.all([
                api.get('/alat').catch(() => ({ data: [] })),
                api.get('/peminjaman').catch(() => ({ data: [] })),
                api.get('/denda').catch(() => ({ data: [] }))
            ]);

            setAlat(resAlat.data || []);
            setPeminjaman(resPinjam.data || []);

            // Calculate stats
            const peminjamanData = resPinjam.data || [];
            const dendaData = resDenda.data || [];

            setStats({
                aktif: peminjamanData.filter(p => p.status === 'disetujui').length,
                riwayat: peminjamanData.length,
                denda: dendaData.filter(d => d.status === 'belum_dibayar').length,
                dendaNominal: dendaData.reduce((sum, d) => sum + (d.nominal_denda || 0), 0)
            });
        } catch (err) {
            console.error("Gagal mengambil data:", err);
        } finally {
            setLoading(false);
        }
    };

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    const tabs = [
        { id: 'alat', label: '🛠️ Daftar Alat', color: '#1a5f3f' },
        { id: 'ajukan', label: '📝 Ajukan Peminjaman', color: '#f59e0b' },
        { id: 'aktif', label: '✅ Peminjaman Aktif', color: '#3b82f6' },
        { id: 'riwayat', label: '📋 Riwayat Peminjaman', color: '#10b981' },
        { id: 'denda', label: '💰 Daftar Denda', color: '#dc2626' }
    ];

    return (
        <div style={{ display: 'flex', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
            <Sidebar />
            <div style={{ marginLeft: '260px', padding: '30px', width: 'calc(100% - 260px)', overflowY: 'auto' }}>
                
                {/* HEADER */}
                <div style={{
                    backgroundColor: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    marginBottom: '25px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '15px',
                    borderLeft: '5px solid #1a5f3f'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1 }}>
                        <div style={{ flex: 'shrink', minWidth: '50px' }} dangerouslySetInnerHTML={{ __html: logoSVG }} />
                        <div>
                            <h1 style={{ margin: '0', color: '#1a5f3f', fontSize: '1.5rem', fontWeight: '700' }}>
                                🏕️ Portal Peminjam
                            </h1>
                            <p style={{ margin: '5px 0 0 0', color: '#7f8c8d', fontSize: '0.85rem' }}>
                                Kelola peminjaman alat petualangan Anda
                            </p>
                        </div>
                    </div>

                    {/* PROFILE SECTION */}
                    <div style={{
                        backgroundColor: '#f0fdf4',
                        padding: '15px 20px',
                        borderRadius: '10px',
                        border: '2px solid #bbf7d0',
                        textAlign: 'right',
                        minWidth: '250px'
                    }}>
                        <div style={{ marginBottom: '12px' }}>
                            <p style={{ margin: '0 0 5px 0', color: '#4b7555', fontSize: '0.85rem', fontWeight: '600' }}>
                                👤 Peminjam
                            </p>
                            <p style={{ margin: '0', color: '#1a5f3f', fontSize: '1rem', fontWeight: 'bold' }}>
                                {username}
                            </p>
                            <p style={{ margin: '3px 0 0 0', color: '#7f8c8d', fontSize: '0.8rem' }}>
                                Status: <span style={{ color: '#2d8659', fontWeight: 'bold' }}>PEMINJAM</span>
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

                {/* QUICK STATS */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '15px',
                    marginBottom: '25px'
                }}>
                    <div style={{
                        backgroundColor: '#dbeafe',
                        border: '2px solid #93c5fd',
                        borderRadius: '10px',
                        padding: '15px',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6', marginBottom: '5px' }}>
                            {stats.aktif}
                        </div>
                        <div style={{ color: '#3b82f6', fontWeight: '600', fontSize: '0.9rem' }}>
                            ✅ Peminjaman Aktif
                        </div>
                    </div>

                    <div style={{
                        backgroundColor: '#d1fae5',
                        border: '2px solid #6ee7b7',
                        borderRadius: '10px',
                        padding: '15px',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981', marginBottom: '5px' }}>
                            {stats.riwayat}
                        </div>
                        <div style={{ color: '#10b981', fontWeight: '600', fontSize: '0.9rem' }}>
                            📋 Total Riwayat
                        </div>
                    </div>

                    <div style={{
                        backgroundColor: '#fee2e2',
                        border: '2px solid #fca5a5',
                        borderRadius: '10px',
                        padding: '15px',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#dc2626', marginBottom: '5px' }}>
                            {stats.denda}
                        </div>
                        <div style={{ color: '#dc2626', fontWeight: '600', fontSize: '0.9rem' }}>
                            💰 Denda Belum Dibayar
                        </div>
                    </div>

                    <div style={{
                        backgroundColor: '#fef3c7',
                        border: '2px solid #fcd34d',
                        borderRadius: '10px',
                        padding: '15px',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '5px' }}>
                            {formatRupiah(stats.dendaNominal)}
                        </div>
                        <div style={{ color: '#f59e0b', fontWeight: '600', fontSize: '0.9rem' }}>
                            💵 Total Nominal
                        </div>
                    </div>
                </div>

                {/* TAB NAVIGATION */}
                <div style={{
                    display: 'flex',
                    gap: '8px',
                    marginBottom: '25px',
                    overflowX: 'auto',
                    paddingBottom: '10px',
                    borderBottom: '2px solid #ecf0f1'
                }}>
                    {tabs.map((tab, index) => (
                        <button
                            key={`${tab.id}-${index}`}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '12px 18px',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '0.95rem',
                                transition: '0.3s all',
                                whiteSpace: 'nowrap',
                                backgroundColor: activeTab === tab.id ? tab.color : '#ecf0f1',
                                color: activeTab === tab.id ? 'white' : '#555',
                                boxShadow: activeTab === tab.id ? `0 4px 8px ${tab.color}40` : 'none'
                            }}
                            onMouseEnter={(e) => {
                                if (activeTab !== tab.id) {
                                    e.target.style.backgroundColor = '#d1d5db';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (activeTab !== tab.id) {
                                    e.target.style.backgroundColor = '#ecf0f1';
                                }
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* TAB CONTENT */}
                <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    minHeight: '500px'
                }}>
                    {/* DAFTAR ALAT TAB */}
                    {activeTab === 'alat' && (
                        <div>
                            <h3 style={{ color: '#1a5f3f', marginTop: 0 }}>🛠️ Daftar Alat Tersedia</h3>
                            {loading ? (
                                <p style={{ textAlign: 'center', color: '#7f8c8d' }}>⏳ Memuat data...</p>
                            ) : alat.length === 0 ? (
                                <p style={{ textAlign: 'center', color: '#e74c3c' }}>❌ Tidak ada alat tersedia</p>
                            ) : (
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                                    gap: '20px'
                                }}>
                                    {alat.map(item => (
                                        <div key={item.id_alat} style={{
                                            border: '2px solid #e5e7eb',
                                            borderRadius: '12px',
                                            padding: '18px',
                                            backgroundColor: '#fafafa',
                                            transition: '0.3s',
                                            cursor: 'pointer'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.12)';
                                            e.currentTarget.style.transform = 'translateY(-5px)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.boxShadow = 'none';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                        }}
                                        >
                                            <h4 style={{ margin: '0 0 10px 0', color: '#1a5f3f', fontSize: '1.1rem' }}>
                                                {item.nama_alat}
                                            </h4>
                                            <p style={{ margin: '8px 0', color: '#6b7280', fontSize: '0.9rem' }}>
                                                <strong>Kategori:</strong> {item.nama_kategori || '-'}
                                            </p>
                                            <div style={{
                                                backgroundColor: item.stok > 0 ? '#dcfce7' : '#fee2e2',
                                                padding: '10px',
                                                borderRadius: '8px',
                                                marginBottom: '10px',
                                                textAlign: 'center'
                                            }}>
                                                <p style={{ margin: '5px 0', fontWeight: 'bold', color: item.stok > 0 ? '#16a34a' : '#991b1b' }}>
                                                    {item.stok > 0 ? `✅ Stok: ${item.stok} unit` : '❌ Stok Habis'}
                                                </p>
                                            </div>
                                            {item.harga && (
                                                <div style={{
                                                    backgroundColor: '#fef3c7',
                                                    padding: '10px',
                                                    borderRadius: '8px',
                                                    marginBottom: '10px',
                                                    textAlign: 'center',
                                                    borderLeft: '4px solid #f59e0b'
                                                }}>
                                                    <p style={{ margin: '5px 0', fontSize: '0.9rem', color: '#b45309' }}>
                                                        💰 Harga Sewa
                                                    </p>
                                                    <p style={{ margin: '0', fontWeight: 'bold', color: '#f59e0b', fontSize: '1.1rem' }}>
                                                        {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(item.harga)}
                                                    </p>
                                                </div>
                                            )}
                                            {item.lokasi && (
                                                <p style={{ margin: '8px 0', color: '#6b7280', fontSize: '0.9rem' }}>
                                                    <strong>📍 Lokasi:</strong> {item.lokasi}
                                                </p>
                                            )}
                                            {item.deskripsi && (
                                                <p style={{ margin: '8px 0', color: '#6b7280', fontSize: '0.85rem', fontStyle: 'italic' }}>
                                                    {item.deskripsi}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* AJUKAN PEMINJAMAN TAB */}
                    {activeTab === 'ajukan' && (
                        <div>
                            <h3 style={{ color: '#f59e0b', marginTop: 0 }}>📝 Ajukan Peminjaman Baru</h3>
                            <AddPeminjaman />
                        </div>
                    )}

                    {/* PEMINJAMAN AKTIF TAB */}
                    {activeTab === 'aktif' && (
                        <PeminjamanAktif />
                    )}

                    {/* RIWAYAT PEMINJAMAN TAB */}
                    {activeTab === 'riwayat' && (
                        <RiwayatPeminjaman />
                    )}

                    {/* DENDA TAB */}
                    {activeTab === 'denda' && (
                        <div>
                            <h3 style={{ color: '#dc2626', marginTop: 0 }}>💰 Daftar Denda Anda</h3>
                            <Denda />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardPeminjam;
