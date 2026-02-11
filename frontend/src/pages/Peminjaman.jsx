import React, { useEffect, useState } from 'react';
import api from '../services/api'; 
import Sidebar from '../components/Sidebar';

const Peminjaman = () => {
    // 1. State Management
    const [alat, setAlat] = useState([]);
    const [peminjaman, setPeminjaman] = useState([]);
    const [loading, setLoading] = useState(true);
    const [jumlahPinjam, setJumlahPinjam] = useState(1);
    const role = localStorage.getItem('role');
    const userId = localStorage.getItem('id_user');
    
    // Sesuaikan form dengan database: id_pengguna diambil dari localStorage
    const [form, setForm] = useState({ 
        id_alat: '', 
        tgl_pinjam: new Date().toISOString().split('T')[0],
        jumlah_pinjam: 1
    });

    // 2. Ambil Data dari Backend
    const fetchData = async () => {
        try {
            setLoading(true);
            const resAlat = await api.get('/alat');
            const resPinjam = await api.get('/peminjaman');
            setAlat(resAlat.data);
            setPeminjaman(resPinjam.data);
        } catch (err) {
            console.error("Gagal memuat data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // 3. Fungsi Submit Peminjaman
    const handleSubmit = async (e) => {
        e.preventDefault();

        const dataKirim = {
            id_alat: form.id_alat,
            tgl_pinjam: form.tgl_pinjam,
            jumlah_pinjam: parseInt(form.jumlah_pinjam) || 1
        };

        try {
            await api.post('/peminjaman', dataKirim);
            alert("✅ Peminjaman berhasil diajukan!");
            setForm({ id_alat: '', tgl_pinjam: new Date().toISOString().split('T')[0], jumlah_pinjam: 1 });
            fetchData(); 
        } catch (err) {
            alert(err.response?.data?.message || "❌ Gagal mengajukan pinjaman");
        }
    };

    // 4. Fungsi Setujui Peminjaman (Petugas/Admin)
    const handleSetujui = async (id) => {
        if (window.confirm("Setujui peminjaman ini?")) {
            try {
                await api.put(`/peminjaman/setujui/${id}`, {});
                alert("✅ Peminjaman disetujui!");
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || "❌ Gagal menyetujui");
            }
        }
    };

    // 5. Fungsi Konfirmasi Pengembalian (Petugas/Admin)
    const handleKembali = async (id) => {
        if (window.confirm("Konfirmasi pengembalian barang ini?")) {
            try {
                await api.put(`/peminjaman/kembali/${id}`, {});
                alert("✅ Pengembalian dikonfirmasi!");
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || "❌ Gagal mengkonfirmasi pengembalian");
            }
        }
    };

    return (
        <div style={{ display: 'flex', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
            <Sidebar />
            <div style={{ marginLeft: '260px', padding: '30px', width: 'calc(100% - 260px)' }}>
                
                <h2 style={{ color: '#2c3e50', marginBottom: '5px' }}>📋 Peminjaman Alat</h2>
                <p style={{ color: '#7f8c8d', marginBottom: '25px' }}>
                    {role === 'peminjam' ? '📝 Ajukan dan pantau riwayat peminjaman Anda' : '👨‍💼 Kelola persetujuan dan pengembalian alat'}
                </p>

                {/* SECTION 1: FORM PINJAM - HANYA UNTUK PEMINJAM */}
                {role === 'peminjam' && (
                    <div style={cardStyle}>
                        <h4 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50' }}>📝 Ajukan Peminjaman Baru</h4>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                            <div style={{ flex: '1 1 200px', minWidth: '150px' }}>
                                <label style={labelStyle}>Pilih Alat</label>
                                <select 
                                    value={form.id_alat} 
                                    onChange={(e) => setForm({...form, id_alat: e.target.value})} 
                                    required style={inputStyle}
                                >
                                    <option value="">-- Pilih Alat --</option>
                                    {alat.map(a => (
                                        <option key={a.id_alat} value={a.id_alat}>
                                            {a.nama_alat} (Stok: {a.stok})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ flex: '1 1 100px', minWidth: '80px' }}>
                                <label style={labelStyle}>Jumlah</label>
                                <input 
                                    type="number"
                                    min="1"
                                    value={form.jumlah_pinjam}
                                    onChange={(e) => setForm({...form, jumlah_pinjam: parseInt(e.target.value) || 1})}
                                    required
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ flex: '1 1 150px', minWidth: '130px' }}>
                                <label style={labelStyle}>Tanggal Pinjam</label>
                                <input 
                                    type="date" 
                                    value={form.tgl_pinjam} 
                                    onChange={(e) => setForm({...form, tgl_pinjam: e.target.value})} 
                                    required style={inputStyle} 
                                />
                            </div>
                            <button type="submit" style={btnPrimaryStyle}>📤 Kirim Request</button>
                        </form>
                    </div>
                )}

                {/* SECTION 2A: PENDING PEMINJAMAN - UNTUK PETUGAS/ADMIN */}
                {(role === 'petugas' || role === 'admin') && (
                    <div style={cardStyle}>
                        <h4 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50' }}>⏳ Peminjaman Menunggu Persetujuan</h4>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr style={theadStyle}>
                                        <th style={thStyle}>ID</th>
                                        <th style={thStyle}>Peminjam</th>
                                        <th style={thStyle}>Alat</th>
                                        <th style={thStyle}>Qty</th>
                                        <th style={thStyle}>Tanggal</th>
                                        <th style={thStyle}>Status</th>
                                        <th style={thStyle}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {peminjaman.filter(p => p.status === 'pending').length === 0 ? (
                                        <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px', color: '#7f8c8d' }}>
                                            ✅ Tidak ada peminjaman yang menunggu persetujuan
                                        </td></tr>
                                    ) : (
                                        peminjaman.filter(p => p.status === 'pending').map((p) => (
                                            <tr key={p.id_peminjaman} style={tbodyRowStyle}>
                                                <td style={tdStyle}><strong>#{p.id_peminjaman}</strong></td>
                                                <td style={tdStyle}><strong>{p.nama_pengguna || p.username}</strong></td>
                                                <td style={tdStyle}>{p.nama_alat}</td>
                                                <td style={tdStyle}>{p.jumlah_pinjam}</td>
                                                <td style={tdStyle}>{new Date(p.tgl_pinjam).toLocaleDateString('id-ID')}</td>
                                                <td style={tdStyle}>
                                                    <span style={getStatusBadge(p.status)}>{p.status}</span>
                                                </td>
                                                <td style={tdStyle}>
                                                    <button onClick={() => handleSetujui(p.id_peminjaman)} style={btnSuccessSmall}>
                                                        ✅ Setujui
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* SECTION 2B: ACTIVE PEMINJAMAN (Yang bisa di-return) - UNTUK PETUGAS/ADMIN */}
                {(role === 'petugas' || role === 'admin') && (
                    <div style={cardStyle}>
                        <h4 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50' }}>↩️ Peminjaman Aktif (Siap Dikembalikan)</h4>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr style={theadStyle}>
                                        <th style={thStyle}>ID</th>
                                        <th style={thStyle}>Peminjam</th>
                                        <th style={thStyle}>Alat</th>
                                        <th style={thStyle}>Qty</th>
                                        <th style={thStyle}>Tgl Pinjam</th>
                                        <th style={thStyle}>Status</th>
                                        <th style={thStyle}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {peminjaman.filter(p => p.status === 'disetujui').length === 0 ? (
                                        <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px', color: '#7f8c8d' }}>
                                            📭 Tidak ada peminjaman yang sedang aktif
                                        </td></tr>
                                    ) : (
                                        peminjaman.filter(p => p.status === 'disetujui').map((p) => (
                                            <tr key={p.id_peminjaman} style={tbodyRowStyle}>
                                                <td style={tdStyle}><strong>#{p.id_peminjaman}</strong></td>
                                                <td style={tdStyle}><strong>{p.nama_pengguna || p.username}</strong></td>
                                                <td style={tdStyle}>{p.nama_alat}</td>
                                                <td style={tdStyle}>{p.jumlah_pinjam}</td>
                                                <td style={tdStyle}>{new Date(p.tgl_pinjam).toLocaleDateString('id-ID')}</td>
                                                <td style={tdStyle}>
                                                    <span style={getStatusBadge(p.status)}>{p.status}</span>
                                                </td>
                                                <td style={tdStyle}>
                                                    <button onClick={() => handleKembali(p.id_peminjaman)} style={btnReturnSmall}>
                                                        ✅ Konfirmasi Kembali
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* SECTION 3: RIWAYAT LENGKAP (Semua user bisa lihat, tapi filtered berdasarkan role) */}
                <div style={cardStyle}>
                    <h4 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50' }}>
                        {role === 'peminjam' ? '📋 Riwayat Peminjaman Saya' : '📊 Riwayat Semua Peminjaman'}
                    </h4>
                    {loading ? (
                        <p style={{ textAlign: 'center', color: '#7f8c8d' }}>⏳ Memuat data...</p>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr style={theadStyle}>
                                        {role !== 'peminjam' && <th style={thStyle}>Peminjam</th>}
                                        <th style={thStyle}>Alat</th>
                                        <th style={thStyle}>Qty</th>
                                        <th style={thStyle}>Tgl Pinjam</th>
                                        <th style={thStyle}>Tgl Kembali</th>
                                        <th style={thStyle}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {peminjaman.length === 0 ? (
                                        <tr><td colSpan={role !== 'peminjam' ? 6 : 5} style={{ textAlign: 'center', padding: '20px', color: '#95a5a6' }}>
                                            📭 Belum ada data peminjaman
                                        </td></tr>
                                    ) : (
                                        peminjaman.map((p) => (
                                            <tr key={p.id_peminjaman} style={tbodyRowStyle}>
                                                {role !== 'peminjam' && <td style={tdStyle}><strong>{p.nama_pengguna || p.username}</strong></td>}
                                                <td style={tdStyle}>{p.nama_alat}</td>
                                                <td style={tdStyle}>{p.jumlah_pinjam}</td>
                                                <td style={tdStyle}>{new Date(p.tgl_pinjam).toLocaleDateString('id-ID')}</td>
                                                <td style={tdStyle}>
                                                    {p.tgl_kembali ? new Date(p.tgl_kembali).toLocaleDateString('id-ID') : '-'}
                                                </td>
                                                <td style={tdStyle}>
                                                    <span style={getStatusBadge(p.status)}>{p.status}</span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- STYLING ---
const cardStyle = { backgroundColor: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', marginBottom: '25px' };
const labelStyle = { display: 'block', fontSize: '12px', color: '#888', marginBottom: '5px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' };
const inputStyle = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #dfe6e9', outline: 'none', fontSize: '14px', boxSizing: 'border-box' };

const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '15px' };
const theadStyle = { backgroundColor: '#2c3e50', color: 'white' };
const thStyle = { padding: '12px', textAlign: 'left', fontWeight: 'bold', fontSize: '13px', borderBottom: '2px solid #1a252f' };
const tbodyRowStyle = { borderBottom: '1px solid #ecf0f1', transition: '0.2s', ':hover': { backgroundColor: '#f8f9fa' } };
const tdStyle = { padding: '12px', fontSize: '13px' };

const btnPrimaryStyle = { backgroundColor: '#ff4d6d', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: '0.3s' };
const btnSuccessSmall = { backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', transition: '0.3s' };
const btnReturnSmall = { backgroundColor: '#16a085', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', transition: '0.3s' };
const btnInfoSmall = { backgroundColor: '#2980b9', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', transition: '0.3s' };

const getStatusBadge = (status) => {
    let bgColor = '#95a5a6';
    if (status === 'pending') bgColor = '#f39c12';
    else if (status === 'disetujui') bgColor = '#27ae60';
    else if (status === 'kembali') bgColor = '#2980b9';
    
    return { 
        backgroundColor: bgColor, 
        color: 'white', 
        padding: '6px 12px', 
        borderRadius: '20px', 
        fontSize: '11px', 
        fontWeight: 'bold',
        textTransform: 'uppercase',
        display: 'inline-block'
    };
};

export default Peminjaman;