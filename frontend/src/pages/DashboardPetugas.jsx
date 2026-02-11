import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import Laporan from '../components/Laporan';

const DashboardPetugas = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({
        menunggu: 0,
        aktif: 0,
        kembali: 0,
        totalDenda: 0
    });
    const [peminjaman, setPeminjaman] = useState([]);
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem('user')) || { nama: 'Guest', role: 'petugas' };
    const username = localStorage.getItem('username') || user.nama;
    const role = (user.role || 'petugas').toLowerCase();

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
        // Cek jika bukan petugas
        if (role !== 'petugas' && role !== 'admin') {
            navigate('/dashboard', { replace: true });
        }
        fetchStats();
    }, [role, navigate]);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const [resPinjam, resDenda] = await Promise.all([
                api.get('/peminjaman').catch(() => ({ data: [] })),
                api.get('/denda').catch(() => ({ data: [] }))
            ]);

            const peminjamanData = resPinjam.data || [];
            const dendaData = resDenda.data || [];

            setStats({
                menunggu: peminjamanData.filter(p => p.status === 'pending').length,
                aktif: peminjamanData.filter(p => p.status === 'disetujui').length,
                kembali: peminjamanData.filter(p => p.status === 'kembali').length,
                totalDenda: dendaData.reduce((sum, d) => sum + (d.nominal_denda || 0), 0)
            });

            setPeminjaman(peminjamanData);
        } catch (err) {
            console.error("Gagal mengambil data:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSetujui = async (id) => {
        if (window.confirm("✅ Setujui peminjaman ini?")) {
            try {
                await api.put(`/peminjaman/setujui/${id}`, {});
                alert("✅ Peminjaman disetujui!");
                fetchStats();
            } catch (err) {
                alert(err.response?.data?.message || "❌ Gagal menyetujui");
            }
        }
    };

    const handleKembali = async (id) => {
        if (window.confirm("✅ Konfirmasi pengembalian barang ini?")) {
            try {
                await api.put(`/peminjaman/kembali/${id}`, {});
                alert("✅ Pengembalian dikonfirmasi!");
                fetchStats();
            } catch (err) {
                alert(err.response?.data?.message || "❌ Gagal mengkonfirmasi pengembalian");
            }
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
        { id: 'overview', label: '📊 Overview', color: '#1a5f3f' },
        { id: 'setujui', label: '✅ Setujui Peminjaman', color: '#f59e0b' },
        { id: 'pengembalian', label: '↩️ Konfirmasi Pengembalian', color: '#3b82f6' },
        { id: 'laporan', label: '🖨️ Cetak Laporan', color: '#10b981' }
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
                    borderLeft: '5px solid #f59e0b'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1 }}>
                        <div style={{ flex: 'shrink', minWidth: '50px' }} dangerouslySetInnerHTML={{ __html: logoSVG }} />
                        <div>
                            <h1 style={{ margin: '0', color: '#1a5f3f', fontSize: '1.5rem', fontWeight: '700' }}>
                                👨‍🔧 Dashboard Petugas
                            </h1>
                            <p style={{ margin: '5px 0 0 0', color: '#7f8c8d', fontSize: '0.85rem' }}>
                                Kelola persetujuan dan pengembalian alat
                            </p>
                        </div>
                    </div>

                    {/* PROFILE SECTION */}
                    <div style={{
                        backgroundColor: '#fef3c7',
                        padding: '15px 20px',
                        borderRadius: '10px',
                        border: '2px solid #fcd34d',
                        textAlign: 'right',
                        minWidth: '250px'
                    }}>
                        <div style={{ marginBottom: '12px' }}>
                            <p style={{ margin: '0 0 5px 0', color: '#b45309', fontSize: '0.85rem', fontWeight: '600' }}>
                                👨‍🔧 Petugas Inventaris
                            </p>
                            <p style={{ margin: '0', color: '#1a5f3f', fontSize: '1rem', fontWeight: 'bold' }}>
                                {username}
                            </p>
                            <p style={{ margin: '3px 0 0 0', color: '#7f8c8d', fontSize: '0.8rem' }}>
                                Status: <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>PETUGAS</span>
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

                {/* OVERVIEW STATS */}
                {activeTab === 'overview' && (
                    <>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '20px',
                            marginBottom: '30px'
                        }}>
                            {/* Menunggu Persetujuan */}
                            <div style={{
                                backgroundColor: '#fef3c7',
                                border: '3px solid #fcd34d',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '8px' }}>
                                    {stats.menunggu}
                                </div>
                                <div style={{ color: '#f59e0b', fontWeight: '600', fontSize: '0.95rem' }}>
                                    ⏳ Menunggu Persetujuan
                                </div>
                            </div>

                            {/* Peminjaman Aktif */}
                            <div style={{
                                backgroundColor: '#dbeafe',
                                border: '3px solid #93c5fd',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#3b82f6', marginBottom: '8px' }}>
                                    {stats.aktif}
                                </div>
                                <div style={{ color: '#3b82f6', fontWeight: '600', fontSize: '0.95rem' }}>
                                    ✅ Peminjaman Aktif
                                </div>
                            </div>

                            {/* Sudah Dikembalikan */}
                            <div style={{
                                backgroundColor: '#d1fae5',
                                border: '3px solid #6ee7b7',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#10b981', marginBottom: '8px' }}>
                                    {stats.kembali}
                                </div>
                                <div style={{ color: '#10b981', fontWeight: '600', fontSize: '0.95rem' }}>
                                    🔄 Sudah Dikembalikan
                                </div>
                            </div>

                            {/* Total Denda */}
                            <div style={{
                                backgroundColor: '#fee2e2',
                                border: '3px solid #fca5a5',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#dc2626', marginBottom: '8px' }}>
                                    {formatRupiah(stats.totalDenda)}
                                </div>
                                <div style={{ color: '#dc2626', fontWeight: '600', fontSize: '0.95rem' }}>
                                    💰 Total Denda
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* TAB NAVIGATION */}
                <div style={{
                    display: 'flex',
                    gap: '8px',
                    marginBottom: '25px',
                    overflowX: 'auto',
                    paddingBottom: '10px',
                    borderBottom: '2px solid #ecf0f1'
                }}>
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                padding: '10px 15px',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: 'bold',
                                fontSize: '0.9rem',
                                cursor: 'pointer',
                                backgroundColor: activeTab === tab.id ? tab.color : '#ecf0f1',
                                color: activeTab === tab.id ? 'white' : '#555',
                                whiteSpace: 'nowrap',
                                transition: '0.3s'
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
                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        <div>
                            <h3 style={{ color: '#1a5f3f', marginTop: 0 }}>📊 Ringkasan Sistem</h3>
                            <p style={{ color: '#7f8c8d' }}>
                                Statistik di atas menampilkan ringkasan peminjaman yang menunggu persetujuan, sedang aktif, dan sudah dikembalikan.
                                Gunakan tab lain untuk melakukan tindakan spesifik.
                            </p>
                        </div>
                    )}

                    {/* SETUJUI PEMINJAMAN TAB */}
                    {activeTab === 'setujui' && (
                        <div>
                            <h3 style={{ color: '#f59e0b', marginTop: 0 }}>✅ Peminjaman Menunggu Persetujuan</h3>
                            {loading ? (
                                <p style={{ textAlign: 'center', color: '#7f8c8d' }}>⏳ Memuat data...</p>
                            ) : (
                                <div style={{ overflowX: 'auto' }}>
                                    {peminjaman.filter(p => p.status === 'pending').length === 0 ? (
                                        <div style={{
                                            textAlign: 'center',
                                            padding: '40px',
                                            backgroundColor: '#f9fafb',
                                            borderRadius: '8px',
                                            color: '#7f8c8d'
                                        }}>
                                            <p style={{ fontSize: '3rem', margin: '0' }}>✅</p>
                                            <p style={{ margin: '10px 0 0 0', fontWeight: 'bold' }}>Tidak ada peminjaman yang menunggu persetujuan</p>
                                        </div>
                                    ) : (
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #d1d5db' }}>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>ID</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Peminjam</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Alat</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Qty</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Tanggal</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Aksi</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {peminjaman.filter(p => p.status === 'pending').map((p, idx) => (
                                                    <tr key={p.id_peminjaman} style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                                                        <td style={{ padding: '12px', fontWeight: 'bold', color: '#1f2937' }}>#{p.id_peminjaman}</td>
                                                        <td style={{ padding: '12px', color: '#374151' }}>{p.nama_pengguna || p.username}</td>
                                                        <td style={{ padding: '12px', color: '#374151' }}>{p.nama_alat}</td>
                                                        <td style={{ padding: '12px', color: '#374151' }}>{p.jumlah_pinjam}</td>
                                                        <td style={{ padding: '12px', color: '#6b7280', fontSize: '0.9rem' }}>
                                                            {new Date(p.tgl_pinjam).toLocaleDateString('id-ID')}
                                                        </td>
                                                        <td style={{ padding: '12px' }}>
                                                            <button
                                                                onClick={() => handleSetujui(p.id_peminjaman)}
                                                                style={{
                                                                    padding: '8px 16px',
                                                                    backgroundColor: '#10b981',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    borderRadius: '6px',
                                                                    cursor: 'pointer',
                                                                    fontWeight: 'bold',
                                                                    fontSize: '0.85rem',
                                                                    transition: '0.3s'
                                                                }}
                                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
                                                                onMouseLeave={(e) => e.target.style.backgroundColor = '#10b981'}
                                                            >
                                                                ✅ Setujui
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* PENGEMBALIAN TAB */}
                    {activeTab === 'pengembalian' && (
                        <div>
                            <h3 style={{ color: '#3b82f6', marginTop: 0 }}>↩️ Konfirmasi Pengembalian</h3>
                            {loading ? (
                                <p style={{ textAlign: 'center', color: '#7f8c8d' }}>⏳ Memuat data...</p>
                            ) : (
                                <div style={{ overflowX: 'auto' }}>
                                    {peminjaman.filter(p => p.status === 'disetujui').length === 0 ? (
                                        <div style={{
                                            textAlign: 'center',
                                            padding: '40px',
                                            backgroundColor: '#f9fafb',
                                            borderRadius: '8px',
                                            color: '#7f8c8d'
                                        }}>
                                            <p style={{ fontSize: '3rem', margin: '0' }}>📭</p>
                                            <p style={{ margin: '10px 0 0 0', fontWeight: 'bold' }}>Tidak ada peminjaman yang sedang aktif</p>
                                        </div>
                                    ) : (
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #d1d5db' }}>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>ID</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Peminjam</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Alat</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Qty</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Tgl Pinjam</th>
                                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Aksi</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {peminjaman.filter(p => p.status === 'disetujui').map((p, idx) => (
                                                    <tr key={p.id_peminjaman} style={{ borderBottom: '1px solid #e5e7eb', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                                                        <td style={{ padding: '12px', fontWeight: 'bold', color: '#1f2937' }}>#{p.id_peminjaman}</td>
                                                        <td style={{ padding: '12px', color: '#374151' }}>{p.nama_pengguna || p.username}</td>
                                                        <td style={{ padding: '12px', color: '#374151' }}>{p.nama_alat}</td>
                                                        <td style={{ padding: '12px', color: '#374151' }}>{p.jumlah_pinjam}</td>
                                                        <td style={{ padding: '12px', color: '#6b7280', fontSize: '0.9rem' }}>
                                                            {new Date(p.tgl_pinjam).toLocaleDateString('id-ID')}
                                                        </td>
                                                        <td style={{ padding: '12px' }}>
                                                            <button
                                                                onClick={() => handleKembali(p.id_peminjaman)}
                                                                style={{
                                                                    padding: '8px 16px',
                                                                    backgroundColor: '#3b82f6',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    borderRadius: '6px',
                                                                    cursor: 'pointer',
                                                                    fontWeight: 'bold',
                                                                    fontSize: '0.85rem',
                                                                    transition: '0.3s'
                                                                }}
                                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                                                                onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
                                                            >
                                                                ✅ Konfirmasi
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* LAPORAN TAB */}
                    {activeTab === 'laporan' && (
                        <div>
                            <h3 style={{ color: '#10b981', marginTop: 0 }}>🖨️ Cetak Laporan Peminjaman</h3>
                            <Laporan />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardPetugas;
