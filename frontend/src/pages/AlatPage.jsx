import React, { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from '../components/Sidebar';

export default function AlatPage() {
    const [alat, setAlat] = useState([]);
    const [kategoriList, setKategoriList] = useState([]); 
    const [form, setForm] = useState({ id_alat: null, nama_alat: "", id_kategori: "", stok: "" });
    const [isEditing, setIsEditing] = useState(false);

    // 1. Ambil Data Alat & Kategori secara bersamaan
    const fetchData = async () => {
        try {
            const [resAlat, resKategori] = await Promise.all([
                api.get("/alat"),
                api.get("/kategori")
            ]);
            setAlat(resAlat.data);
            setKategoriList(resKategori.data);
        } catch (err) {
            console.error("Gagal ambil data:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // 2. Simpan atau Update Alat
   
      const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Pastikan data yang dikirim sesuai dengan kolom di image_2f6dfe.jpg
    const dataAlat = {
        nama_alat: form.nama_alat,
        deskripsi: form.deskripsi,
        stok: parseInt(form.stok),      // Pastikan stok dikirim sebagai angka
        id_kategori: parseInt(form.id_kategori) // Pastikan id_kategori dikirim sebagai angka
    };

    try {
        const response = await api.post("/alat", dataAlat);
        if (response.status === 201 || response.status === 200) {
            alert("Berhasil menambah data alat!");
            fetchAlat(); // Memanggil ulang data agar muncul di tabel
            setForm({ nama_alat: "", stok: "", id_kategori: "", deskripsi: "" }); // Reset form
        }
    } catch (err) {
        console.error("Gagal simpan:", err.response?.data);
        alert("Gagal simpan: " + (err.response?.data?.error || "Cek terminal backend"));
    }
};  
      
    // 3. Hapus Alat
    const handleDelete = async (id) => {
        if (window.confirm("Yakin ingin menghapus alat ini?")) {
            try {
                await api.delete(`/alat/${id}`);
                fetchData();
            } catch (err) {
                alert("Gagal hapus data!");
            }
        }
    };

    // 4. Set Form untuk Edit
    const handleEdit = (item) => {
        setIsEditing(true);
        setForm({
            id_alat: item.id_alat,
            nama_alat: item.nama_alat,
            id_kategori: item.id_kategori,
            stok: item.stok
        });
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll ke atas agar form terlihat
    };

    const resetForm = () => {
        setForm({ id_alat: null, nama_alat: "", id_kategori: "", stok: "" });
        setIsEditing(false);
    };

    return (
        <div style={{ display: 'flex', backgroundColor: "#f4f7fe", minHeight: "100vh" }}>
            <Sidebar />
            
            <div style={{ marginLeft: '260px', padding: '40px', width: '100%' }}>
                <h2 style={{ color: "#1b2559", marginBottom: "20px" }}>🛠️ Manajemen Data Alat</h2>
                {/* Form Card (Input Data) */}
                <div style={cardStyle}>
                    <h3 style={{ marginTop: 0 }}>{isEditing ? "✏️ Edit Data Alat" : "➕ Tambah Alat Baru"}</h3>
                    <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "15px", alignItems: "end" }}>
                        <div>
                            <label style={labelStyle}>Nama Alat</label>
                            <input 
                                style={inputStyle} 
                                placeholder="Masukkan nama alat..." 
                                value={form.nama_alat} 
                                onChange={e => setForm({...form, nama_alat: e.target.value})} 
                                required 
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Kategori</label>
                            <select 
                                style={inputStyle} 
                                value={form.id_kategori} 
                                onChange={e => setForm({...form, id_kategori: e.target.value})} 
                                required
                            >
                                <option value="">-- Pilih Kategori --</option>
                                {kategoriList.map(cat => (
                                    <option key={cat.id_kategori} value={cat.id_kategori}>{cat.nama_kategori}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Jumlah Stok</label>
                            <input 
                                type="number" 
                                style={inputStyle} 
                                placeholder="0" 
                                value={form.stok} 
                                onChange={e => setForm({...form, stok: e.target.value})} 
                                required 
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button type="submit" style={isEditing ? btnUpdateStyle : btnAddStyle}>
                                {isEditing ? "Update" : "Simpan"}
                            </button>
                            {isEditing && <button type="button" onClick={resetForm} style={btnCancelStyle}>Batal</button>}
                        </div>
                    </form>
                </div>

                {/* Table Card (Data List) */}
                <div style={cardStyle}>
                    <table width="100%" style={{ borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ textAlign: "left", borderBottom: "2px solid #eee" }}>
                                <th style={thStyle}>No</th>
                                <th style={thStyle}>Nama Alat</th>
                                <th style={thStyle}>Kategori</th>
                                <th style={thStyle}>Stok</th>
                                <th style={thStyle}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {alat.length > 0 ? alat.map((item, index) => (
                                <tr key={item.id_alat} style={{ borderBottom: "1px solid #f1f1f1" }}>
                                    <td style={tdStyle}>{index + 1}</td>
                                    <td style={tdStyle}><strong>{item.nama_alat}</strong></td>
                                    <td style={tdStyle}>{item.nama_kategori || 'Tidak ada kategori'}</td>
                                    <td style={tdStyle}>{item.stok} unit</td>
                                    <td style={tdStyle}>
                                        <button onClick={() => handleEdit(item)} style={btnEditStyle}>Edit</button>
                                        <button onClick={() => handleDelete(item.id_alat)} style={btnDeleteStyle}>Hapus</button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: "center", padding: "20px", color: "#999" }}>Data alat belum tersedia.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

// --- Inline Styles (Tetap Sama untuk Konsistensi Visual) ---
const cardStyle = { backgroundColor: "white", padding: "25px", borderRadius: "15px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", marginBottom: "25px" };
const labelStyle = { display: "block", marginBottom: "8px", fontSize: "0.85rem", color: "#707eae", fontWeight: "600" };
const inputStyle = { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #e0e5f2", outline: "none" };
const thStyle = { padding: "12px", color: "#a3aed0", fontSize: "0.85rem", textTransform: "uppercase" };
const tdStyle = { padding: "15px", color: "#2b3674", fontSize: "0.95rem" };

const btnAddStyle = { background: "#4318FF", color: "white", border: "none", padding: "10px 25px", borderRadius: "10px", cursor: "pointer", fontWeight: "bold" };
const btnUpdateStyle = { background: "#05cd99", color: "white", border: "none", padding: "10px 25px", borderRadius: "10px", cursor: "pointer", fontWeight: "bold" };
const btnCancelStyle = { background: "#f4f7fe", color: "#1b2559", border: "none", padding: "10px 25px", borderRadius: "10px", cursor: "pointer" };
const btnEditStyle = { background: "#ffc107", color: "black", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", marginRight: "5px" };
const btnDeleteStyle = { background: "#ee5d50", color: "white", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer" };