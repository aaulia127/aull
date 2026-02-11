import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from '../components/Sidebar';

export default function KategoriPage() {
    const [kategori, setKategori] = useState([]);
    const [formData, setFormData] = useState({ nama_kategori: "" });
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // 1. Ambil Data dari Backend
    const fetchKategori = async () => {
        try {
            setLoading(true);
            const res = await api.get('/kategori');
            setKategori(res.data);
        } catch (err) {
            console.error("Gagal mengambil data kategori:", err.response?.data);
            setError("Gagal memuat kategori");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchKategori();
    }, []);

    // 2. Simpan atau Update Data
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            if (isEditing) {
                await api.put(`/kategori/${currentId}`, formData);
                alert("✅ Kategori berhasil diperbarui!");
            } else {
                await api.post("/kategori", formData);
                alert("✅ Kategori berhasil ditambahkan!");
            }
            resetForm();
            fetchKategori();
        } catch (err) {
            const msg = err.response?.data?.error || "Operasi gagal";
            setError(msg);
        }
    };

    // 3. Set Form untuk Edit
    const handleEdit = (cat) => {
        setIsEditing(true);
        setCurrentId(cat.id_kategori);
        setFormData({ nama_kategori: cat.nama_kategori });
        setError("");
    };

    // 4. Hapus Data
    const handleDelete = async (id) => {
        if (window.confirm("Yakin ingin menghapus kategori ini?")) {
            try {
                await api.delete(`/kategori/${id}`);
                alert("✅ Kategori berhasil dihapus");
                fetchKategori();
            } catch (err) {
                alert("❌ Gagal hapus! Kategori mungkin masih digunakan oleh data alat.");
            }
        }
    };

    const resetForm = () => {
        setFormData({ nama_kategori: "" });
        setIsEditing(false);
        setCurrentId(null);
        setError("");
    };

    return (
        <div style={{ display: 'flex', backgroundColor: "#f4f6f9", minHeight: "100vh" }}>
            <Sidebar />
            
            <div style={{ marginLeft: '260px', padding: '30px', width: 'calc(100% - 260px)' }}>
                <h2 style={{ color: "#2c3e50", marginBottom: "5px" }}>📂 Manajemen Kategori Alat</h2>
                <p style={{ color: "#7f8c8d", marginBottom: "25px" }}>Kelola kategori peralatan sekolah</p>

                {/* ERROR MESSAGE */}
                {error && <div style={errorStyle}>⚠️ {error}</div>}

                {/* Form Card */}
                <div style={cardStyle}>
                    <h4 style={{ marginTop: 0, marginBottom: "15px", color: "#2c3e50" }}>
                        {isEditing ? "✏️ Edit Kategori" : "➕ Tambah Kategori Baru"}
                    </h4>
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
                            <input 
                                type="text" 
                                placeholder="Contoh: Elektronik, Alat Pertukangan, IPA..." 
                                value={formData.nama_kategori} 
                                onChange={(e) => setFormData({nama_kategori: e.target.value})} 
                                required 
                                style={{...inputStyle, flex: 1}} 
                            />
                            <button 
                                type="submit" 
                                style={{...btnPrimaryStyle, backgroundColor: isEditing ? "#f39c12" : "#27ae60"}}
                                disabled={loading}
                            >
                                {loading ? "⏳" : (isEditing ? "💾 Update" : "➕ Simpan")}
                            </button>
                            {isEditing && (
                                <button type="button" onClick={resetForm} style={btnCancelStyle}>
                                    ❌ Batal
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Tabel Card */}
                <div style={cardStyle}>
                    <h4 style={{ marginTop: 0, marginBottom: "15px", display: "flex", justifyContent: "space-between", alignItems: "center", color: "#2c3e50" }}>
                        📋 Daftar Semua Kategori ({kategori.length})
                        <button onClick={fetchKategori} style={{...btnSmallStyle, backgroundColor: "#2980b9"}}>🔄 Refresh</button>
                    </h4>

                    {loading ? (
                        <div style={{ textAlign: "center", padding: "30px", color: "#7f8c8d" }}>⏳ Memuat data...</div>
                    ) : kategori.length > 0 ? (
                        <div style={{ overflowX: "auto" }}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr style={theadStyle}>
                                        <th style={thStyle}>No</th>
                                        <th style={thStyle}>Nama Kategori</th>
                                        <th style={thStyle}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {kategori.map((c, index) => (
                                        <tr key={c.id_kategori} style={tbodyRowStyle}>
                                            <td style={tdStyle}>{index + 1}</td>
                                            <td style={tdStyle}><strong>{c.nama_kategori}</strong></td>
                                            <td style={tdStyle}>
                                                <button onClick={() => handleEdit(c)} style={btnEditSmall}>✏️ Edit</button>
                                                <button onClick={() => handleDelete(c.id_kategori)} style={btnDeleteSmall}>🗑️ Hapus</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ textAlign: "center", padding: "30px", color: "#95a5a6" }}>
                            📭 Belum ada data kategori
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// STYLING (Konsisten dengan UsersPage & DataAlat)
const cardStyle = {
  backgroundColor: "white",
  padding: "25px",
  borderRadius: "15px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  marginBottom: "25px"
};

const inputStyle = { padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", outline: "none" };
const errorStyle = { backgroundColor: "#fee", color: "#c33", padding: "12px", borderRadius: "6px", marginBottom: "15px", borderLeft: "4px solid #c33", fontSize: "14px" };

const tableStyle = { width: "100%", borderCollapse: "collapse" };
const theadStyle = { backgroundColor: "#2c3e50", color: "white" };
const thStyle = { padding: "12px", textAlign: "left", fontWeight: "bold", fontSize: "13px", borderBottom: "2px solid #1a252f" };
const tbodyRowStyle = { borderBottom: "1px solid #ecf0f1" };
const tdStyle = { padding: "12px", fontSize: "13px" };

const btnPrimaryStyle = { color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" };
const btnCancelStyle = { backgroundColor: "#95a5a6", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" };
const btnSmallStyle = { border: "none", padding: "8px 12px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", fontSize: "12px", color: "white" };
const btnEditSmall = { ...btnSmallStyle, backgroundColor: "#f39c12", marginRight: "5px" };
const btnDeleteSmall = { ...btnSmallStyle, backgroundColor: "#e74c3c" };