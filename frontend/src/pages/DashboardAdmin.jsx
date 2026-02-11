import React, { useEffect, useState } from 'react';
import api from '../services/api'; 
import Sidebar from '../components/Sidebar';
import UserList from '../components/UserList';
import AlatList from '../components/AlatList';
import PeminjamanList from '../components/PeminjamanList';
import Denda from '../components/Denda';
import AddUser from '../components/AddUser';
import AddAlat from '../components/AddAlat';

const DashboardAdmin = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({
        totalAlat: 0,
        totalUser: 0,
        pinjamMenunggu: 0,
        pinjamAktif: 0,
        pinjamKembali: 0,
        totalDenda: 0
    });
    const [loading, setLoading] = useState(true);
    const [logData, setLogData] = useState([]);
    const [kategoriHistory, setKategoriHistory] = useState([]);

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
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const [resAlat, resPinjam, resUser, resDenda, resLog] = await Promise.all([
                api.get('/alat').catch(() => ({ data: [] })),
                api.get('/peminjaman').catch(() => ({ data: [] })),
                api.get('/users').catch(() => ({ data: [] })),
                api.get('/denda').catch(() => ({ data: [] })),
                api.get('/peminjaman/log').catch(() => ({ data: [] }))
            ]);

            const peminjamanData = resPinjam.data || [];
            const dendaData = resDenda.data || [];

            setStats({
                totalAlat: resAlat.data?.length || 0,
                totalUser: resUser.data?.length || 0,
                pinjamMenunggu: peminjamanData.filter(p => p.status === 'pending').length,
                pinjamAktif: peminjamanData.filter(p => p.status === 'disetujui').length,
                pinjamKembali: peminjamanData.filter(p => p.status === 'kembali').length,
                totalDenda: dendaData.reduce((sum, d) => sum + (d.nominal_denda || 0), 0)
            });

            setLogData(resLog.data || []);
            // fetch kategori history if available
            try {
                const resKat = await api.get('/kategori/riwayat').catch(() => ({ data: [] }));
                setKategoriHistory(resKat.data || []);
            } catch (e) { /* ignore */ }
        } catch (err) {
            console.error("Gagal mengambil data:", err);
        } finally {
            setLoading(false);
        }
    };

    // Hanya admin yang bisa akses dashboard full
    if (role !== 'admin') {
        return (
            <div style={{ display: 'flex', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
                <Sidebar />
                <div style={{ marginLeft: '260px', padding: '40px', width: '100%' }}>
                    <div style={{
                        backgroundColor: '#fee2e2',
                        border: '2px solid #fca5a5',
                        borderRadius: '12px',
                        padding: '30px',
                        textAlign: 'center',
                        color: '#7f1d1d'
                    }}>
                        <h2>❌ Akses Ditolak</h2>
                        <p>Hanya administrator yang bisa mengakses halaman ini.</p>
                    </div>
                </div>
            </div>
        );
    }

    const tabs = [
        { id: 'overview', label: '📊 Overview', color: '#1a5f3f' },
        { id: 'users', label: '👤 Kelola User', color: '#0d47a1' },
        { id: 'alat', label: '🛠️ Kelola Alat', color: '#e65100' },
        { id: 'kategori', label: '📁 Kategori', color: '#6a1b9a' },
        { id: 'peminjaman', label: '📋 Peminjaman', color: '#00897b' },
        { id: 'pengembalian', label: '🔄 Pengembalian', color: '#c62828' },
        { id: 'log', label: '📜 Log Aktivitas', color: '#455a64' }
    ];

    const formatRupiah = (amount) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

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
                                🏕️ Dashboard Admin
                            </h1>
                            <p style={{ margin: '5px 0 0 0', color: '#7f8c8d', fontSize: '0.85rem' }}>
                                Kelola sistem peminjaman alat petualangan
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
                            <p style={{ margin: '0 0 5px 0', color: '#2d8659', fontSize: '0.85rem', fontWeight: '600' }}>
                                👨‍💼 Administrator
                            </p>
                            <p style={{ margin: '0', color: '#1a5f3f', fontSize: '1rem', fontWeight: 'bold' }}>
                                {username}
                            </p>
                            <p style={{ margin: '3px 0 0 0', color: '#7f8c8d', fontSize: '0.8rem' }}>
                                Status: <span style={{ color: '#2d8659', fontWeight: 'bold' }}>ADMIN</span>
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
                            {/* Total Alat */}
                            <div style={{
                                backgroundColor: '#fffbee',
                                border: '3px solid #ffb74d',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#e65100', marginBottom: '8px' }}>
                                    {stats.totalAlat}
                                </div>
                                <div style={{ color: '#e65100', fontWeight: '600', fontSize: '0.95rem' }}>
                                    🛠️ Total Alat
                                </div>
                            </div>

                            {/* Total User */}
                            <div style={{
                                backgroundColor: '#e3f2fd',
                                border: '3px solid #64b5f6',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#0d47a1', marginBottom: '8px' }}>
                                    {stats.totalUser}
                                </div>
                                <div style={{ color: '#0d47a1', fontWeight: '600', fontSize: '0.95rem' }}>
                                    👤 Total User
                                </div>
                            </div>

                            {/* Peminjaman Menunggu */}
                            <div style={{
                                backgroundColor: '#fff3e0',
                                border: '3px solid #ffb74d',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#e65100', marginBottom: '8px' }}>
                                    {stats.pinjamMenunggu}
                                </div>
                                <div style={{ color: '#e65100', fontWeight: '600', fontSize: '0.95rem' }}>
                                    ⏳ Menunggu Persetujuan
                                </div>
                            </div>

                            {/* Peminjaman Aktif */}
                            <div style={{
                                backgroundColor: '#c8e6c9',
                                border: '3px solid #66bb6a',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#2e7d32', marginBottom: '8px' }}>
                                    {stats.pinjamAktif}
                                </div>
                                <div style={{ color: '#2e7d32', fontWeight: '600', fontSize: '0.95rem' }}>
                                    ✅ Peminjaman Aktif
                                </div>
                            </div>

                            {/* Pengembalian */}
                            <div style={{
                                backgroundColor: '#e0e0e0',
                                border: '3px solid #9e9e9e',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#424242', marginBottom: '8px' }}>
                                    {stats.pinjamKembali}
                                </div>
                                <div style={{ color: '#424242', fontWeight: '600', fontSize: '0.95rem' }}>
                                    🔄 Sudah Dikembalikan
                                </div>
                            </div>

                            {/* Total Denda */}
                            <div style={{
                                backgroundColor: '#ffebee',
                                border: '3px solid #ef5350',
                                borderRadius: '10px',
                                padding: '20px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#c62828', marginBottom: '8px' }}>
                                    {formatRupiah(stats.totalDenda)}
                                </div>
                                <div style={{ color: '#c62828', fontWeight: '600', fontSize: '0.95rem' }}>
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
                    minHeight: '400px'
                }}>
                    {activeTab === 'overview' && (
                        <div>
                            <h3 style={{ color: '#1a5f3f', marginTop: 0 }}>📊 Ringkasan Sistem</h3>
                            <p style={{ color: '#7f8c8d' }}>
                                Tampilan overview menunjukkan statistik keseluruhan sistem peminjaman alat.
                                Gunakan tab lain untuk mengelola data spesifik.
                            </p>
                        </div>
                    )}

                    {activeTab === 'users' && <UserList />}
                    {activeTab === 'alat' && (
                        <div>
                            <AddAlat onSuccess={fetchStats} />
                            <div style={{ marginTop: '30px' }}>
                                <AlatList />
                            </div>
                        </div>
                    )}
                    {activeTab === 'kategori' && (
                        <div>
                            <h3 style={{ color: '#6a1b9a' }}>📁 Manajemen Kategori</h3>
                            <p style={{ color: '#7f8c8d' }}>Riwayat perubahan kategori (buat/ubah/hapus)</p>
                            {kategoriHistory.length > 0 ? (
                                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '12px' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f3e5f5' }}>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>No</th>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>User</th>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>Aksi</th>
                                            <th style={{ padding: '10px', textAlign: 'left' }}>Waktu</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {kategoriHistory.map((row, idx) => (
                                            <tr key={row.id_log} style={{ borderBottom: '1px solid #eee' }}>
                                                <td style={{ padding: '10px' }}>{idx + 1}</td>
                                                <td style={{ padding: '10px' }}>{row.username || '-'}</td>
                                                <td style={{ padding: '10px' }}>{row.aksi}</td>
                                                <td style={{ padding: '10px' }}>{new Date(row.waktu).toLocaleString('id-ID')}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p style={{ color: '#7f8c8d', marginTop: '12px' }}>📭 Tidak ada riwayat kategori</p>
                            )}
                        </div>
                    )}
                    {activeTab === 'peminjaman' && <PeminjamanList />}
                    {activeTab === 'pengembalian' && (
                        <div>
                            <h3 style={{ color: '#c62828' }}>🔄 Data Pengembalian</h3>
                            <div style={{ marginTop: '15px' }}>
                                <PeminjamanList />
                            </div>
                        </div>
                    )}
                    {activeTab === 'log' && (
                        <div>
                            <h3 style={{ color: '#455a64' }}>📜 Log Aktivitas</h3>
                            {logData.length > 0 ? (
                                <table style={{
                                    width: '100%',
                                    borderCollapse: 'collapse',
                                    marginTop: '15px'
                                }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#ecf0f1', borderBottom: '2px solid #bdc3c7' }}>
                                            <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#2c3e50' }}>No</th>
                                            <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#2c3e50' }}>User</th>
                                            <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#2c3e50' }}>Aksi</th>
                                            <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#2c3e50' }}>Waktu</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {logData.slice(0, 20).map((log, idx) => (
                                            <tr key={log.id_log} style={{ borderBottom: '1px solid #ecf0f1' }}>
                                                <td style={{ padding: '12px', color: '#555' }}>{idx + 1}</td>
                                                <td style={{ padding: '12px', color: '#555' }}>{log.username || '-'}</td>
                                                <td style={{ padding: '12px', color: '#555', fontSize: '0.9rem' }}>{log.aksi}</td>
                                                <td style={{ padding: '12px', color: '#7f8c8d', fontSize: '0.85rem' }}>
                                                    {new Date(log.waktu).toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p style={{ color: '#7f8c8d', textAlign: 'center', padding: '20px' }}>
                                    📭 Tidak ada log aktivitas
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardAdmin;
