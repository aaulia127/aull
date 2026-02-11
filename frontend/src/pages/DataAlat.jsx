import { useEffect, useState } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';

export default function DataAlat() {
    const [alat, setAlat] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({ nama_alat: '', deskripsi: '', stok: '', id_kategori: '', lokasi: '', harga: '' });
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchAlat = async () => {
        try {
            setLoading(true);
            const res = await api.get('/alat');
            setAlat(res.data);
        } catch (err) { 
            console.error("Gagal ambil data", err);
            setError("Gagal memuat data alat");
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/kategori');
            setCategories(res.data);
        } catch (err) { 
            console.error("Gagal ambil kategori", err);
        }
    };

    useEffect(() => { 
        fetchAlat();
        fetchCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            if (isEdit) {
                await api.put(`/alat/${editId}`, form);
                alert("✅ Data alat berhasil diperbarui!");
            } else {
                await api.post('/alat', form);
                alert("✅ Alat berhasil ditambahkan!");
            }
            setForm({ nama_alat: '', deskripsi: '', stok: '', id_kategori: '', lokasi: '' });
            setIsEdit(false);
            setEditId(null);
            fetchAlat();
        } catch (err) { 
            const msg = err.response?.data?.error || err.message;
            setError(msg);
        }
    };

    const handleEdit = (item) => {
        setIsEdit(true);
        setEditId(item.id_alat);
        setForm({
            nama_alat: item.nama_alat,
            deskripsi: item.deskripsi,
            stok: item.stok,
            id_kategori: item.id_kategori,
            lokasi: item.lokasi || "",
            harga: item.harga || ""
        });
    };

    const handleDelete = async (id) => {
        if (window.confirm("Yakin ingin menghapus alat ini?")) {
            try {
                await api.delete(`/alat/${id}`);
                alert("✅ Alat berhasil dihapus");
                fetchAlat();
            } catch (err) { 
                alert("❌ Gagal menghapus: " + (err.response?.data?.error || "Error"));
            }
        }
    };

    const handleCancel = () => {
        setIsEdit(false);
        setEditId(null);
        setForm({ nama_alat: '', deskripsi: '', stok: '', id_kategori: '', lokasi: '', harga: '' });
        setError("");
    };

    return (
        <div style={{ display: 'flex', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
            <Sidebar />
            <div style={{ marginLeft: '260px', padding: '30px', width: 'calc(100% - 260px)' }}>
                <h2 style={{ color: '#2c3e50', marginBottom: '5px' }}>🛠️ Manajemen Data Alat</h2>
                <p style={{ color: '#7f8c8d', marginBottom: '25px' }}>Kelola inventaris peralatan sekolah</p>

                {/* ERROR MESSAGE */}
                {error && <div style={errorStyle}>⚠️ {error}</div>}

                {/* FORM TAMBAH/EDIT ALAT */}
                <div style={cardStyle}>
                    <h4 style={{ marginTop: 0, marginBottom: '15px', color: '#2c3e50' }}>
                        {isEdit ? '✏️ Edit Data Alat' : '➕ Tambah Alat Baru'}
                    </h4>

                    <form onSubmit={handleSubmit} style={formStyle}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <label style={labelStyle}>Nama Alat</label>
                                <input 
                                    type="text" 
                                    placeholder="Masukkan nama alat" 
                                    value={form.nama_alat} 
                                    onChange={(e) => setForm({...form, nama_alat: e.target.value})} 
                                    required 
                                    style={inputStyle} 
                                />
                            </div>

                            <div>
                                <label style={labelStyle}>Kategori</label>
                                <select 
                                    value={form.id_kategori} 
                                    onChange={(e) => setForm({...form, id_kategori: e.target.value})} 
                                    required 
                                    style={inputStyle}
                                >
                                    <option value="">Pilih Kategori</option>
                                    {categories.map(cat => (
                                        <option key={cat.id_kategori} value={cat.id_kategori}>
                                            {cat.nama_kategori}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={labelStyle}>Stok (Jumlah Unit)</label>
                                <input 
                                    type="number" 
                                    placeholder="0" 
                                    value={form.stok} 
                                    onChange={(e) => setForm({...form, stok: e.target.value})} 
                                    required 
                                    style={inputStyle} 
                                    min="0"
                                />
                            </div>

                            <div>
                                <label style={labelStyle}>Lokasi</label>
                                <input 
                                    type="text" 
                                    placeholder="Gudang/Lab/Kelas" 
                                    value={form.lokasi} 
                                    onChange={(e) => setForm({...form, lokasi: e.target.value})} 
                                    style={inputStyle}
                                />
                            </div>

                            <div>
                                <label style={labelStyle}>Harga Sewa/Hari (Opsional)</label>
                                <input 
                                    type="number" 
                                    placeholder="Masukkan harga dalam rupiah" 
                                    value={form.harga} 
                                    onChange={(e) => setForm({...form, harga: e.target.value})} 
                                    style={inputStyle}
                                    min="0"
                                />
                            </div>

                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={labelStyle}>Deskripsi</label>
                                <textarea 
                                    placeholder="Deskripsi alat (kondisi, spesifikasi, dll)" 
                                    value={form.deskripsi} 
                                    onChange={(e) => setForm({...form, deskripsi: e.target.value})} 
                                    style={{...inputStyle, resize: 'vertical', minHeight: '80px'}}
                                    rows="3"
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                            <button 
                                type="submit" 
                                style={{...btnPrimaryStyle, backgroundColor: isEdit ? '#f39c12' : '#27ae60'}}
                                disabled={loading}
                            >
                                {loading ? '⏳ Menyimpan...' : (isEdit ? '💾 Perbarui' : '➕ Tambah')}
                            </button>
                            {isEdit && (
                                <button 
                                    type="button"
                                    onClick={handleCancel}
                                    style={btnCancelStyle}
                                >
                                    ❌ Batal
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* DAFTAR ALAT */}
                <div style={cardStyle}>
                    <h4 style={{ marginTop: 0, marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#2c3e50' }}>
                        📋 Daftar Semua Alat ({alat.length})
                        <button onClick={fetchAlat} style={{...btnSmallStyle, backgroundColor: '#2980b9'}}>🔄 Refresh</button>
                    </h4>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '30px', color: '#7f8c8d' }}>⏳ Memuat data...</div>
                    ) : alat.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr style={theadStyle}>
                                        <th style={thStyle}>No</th>
                                        <th style={thStyle}>Nama Alat</th>
                                        <th style={thStyle}>Kategori</th>
                                        <th style={thStyle}>Stok</th>
                                        <th style={thStyle}>Lokasi</th>
                                        <th style={thStyle}>Harga/Hari</th>
                                        <th style={thStyle}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {alat.map((item, index) => (
                                        <tr key={item.id_alat} style={tbodyRowStyle}>
                                            <td style={tdStyle}>{index + 1}</td>
                                            <td style={tdStyle}><strong>{item.nama_alat}</strong></td>
                                            <td style={tdStyle}>{item.nama_kategori || 'N/A'}</td>
                                            <td style={tdStyle}>
                                                <span style={{...stockBadge, backgroundColor: item.stok > 0 ? '#27ae60' : '#e74c3c'}}>
                                                    {item.stok} unit
                                                </span>
                                            </td>
                                            <td style={tdStyle}>{item.lokasi || '-'}</td>
                                            <td style={tdStyle}>
                                                {item.harga ? (
                                                    <span style={{ fontWeight: 'bold', color: '#27ae60' }}>
                                                        Rp {item.harga.toLocaleString('id-ID')}
                                                    </span>
                                                ) : (
                                                    <span style={{ color: '#95a5a6' }}>-</span>
                                                )}
                                            </td>
                                            <td style={tdStyle}>
                                                <button onClick={() => handleEdit(item)} style={btnEditSmall}>✏️ Edit</button>
                                                <button onClick={() => handleDelete(item.id_alat)} style={btnDeleteSmall}>🗑️ Hapus</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '30px', color: '#95a5a6' }}>
                            📭 Tidak ada data alat
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// STYLING
const cardStyle = {
  backgroundColor: "white",
  padding: "25px",
  borderRadius: "15px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  marginBottom: "25px"
};

const formStyle = { display: "flex", flexDirection: "column", gap: "15px" };
const labelStyle = { display: "block", fontSize: "12px", color: "#666", marginBottom: "5px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.5px" };
const inputStyle = { width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", boxSizing: "border-box", outline: "none" };
const errorStyle = { backgroundColor: "#fee", color: "#c33", padding: "12px", borderRadius: "6px", marginBottom: "15px", borderLeft: "4px solid #c33", fontSize: "14px" };

const tableStyle = { width: "100%", borderCollapse: "collapse" };
const theadStyle = { backgroundColor: "#2c3e50", color: "white" };
const thStyle = { padding: "12px", textAlign: "left", fontWeight: "bold", fontSize: "13px", borderBottom: "2px solid #1a252f" };
const tbodyRowStyle = { borderBottom: "1px solid #ecf0f1" };
const tdStyle = { padding: "12px", fontSize: "13px" };

const stockBadge = { color: "white", padding: "4px 10px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold", display: "inline-block" };

const btnPrimaryStyle = { backgroundColor: "#27ae60", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" };
const btnCancelStyle = { backgroundColor: "#95a5a6", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" };
const btnSmallStyle = { border: "none", padding: "8px 12px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", fontSize: "12px", color: "white" };
const btnEditSmall = { ...btnSmallStyle, backgroundColor: "#f39c12", marginRight: "5px" };
const btnDeleteSmall = { ...btnSmallStyle, backgroundColor: "#e74c3c" };