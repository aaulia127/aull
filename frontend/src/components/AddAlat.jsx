import { useState, useEffect } from "react";
import api from "../services/api";

export default function AddAlat({ onSuccess }) {
  const [form, setForm] = useState({ nama_alat: "", id_kategori: "", stok: 0, deskripsi: "", lokasi: "", harga: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/kategori');
      setCategories(res.data || []);
    } catch (err) {
      console.error('Gagal ambil kategori', err);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.nama_alat || !form.id_kategori || !form.stok) {
      setError("Nama Alat, Kategori, dan Stok wajib diisi!");
      return;
    }

    setLoading(true);
    try {
      await api.post("/alat", form);
      alert("✅ Alat berhasil ditambahkan!");
      setForm({ nama_alat: "", id_kategori: "", stok: 0, deskripsi: "", lokasi: "", harga: 0 });
      setError("");
      // call optional callback instead of hard reload
      if (typeof onSuccess === 'function') onSuccess();
      else setTimeout(() => window.location.reload(), 700);
    } catch (err) {
      setError(err.response?.data?.error || "Gagal menambah alat");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0, color: "#333" }}>➕ Tambah Alat Baru</h3>
        
        {error && <div style={errorStyle}>⚠️ {error}</div>}

        <form onSubmit={submit} style={formStyle}>
          <div>
            <label style={labelStyle}>Nama Alat</label>
            <input 
              type="text"
              placeholder="Contoh: Laptop, Proyektor, dll"
              value={form.nama_alat}
              onChange={e => setForm({...form, nama_alat: e.target.value})}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Kategori</label>
            <select
              value={form.id_kategori}
              onChange={e => setForm({...form, id_kategori: e.target.value})}
              style={inputStyle}
              required
            >
              <option value="">Pilih Kategori</option>
              {categories.map(cat => (
                <option key={cat.id_kategori} value={cat.id_kategori}>{cat.nama_kategori}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Jumlah Stok</label>
            <input 
              type="number"
              placeholder="0"
              value={form.stok}
              onChange={e => setForm({...form, stok: parseInt(e.target.value) || 0})}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Lokasi Penyimpanan (Opsional)</label>
            <input 
              type="text"
              placeholder="Contoh: Gudang A, Rak 3, dll"
              value={form.lokasi}
              onChange={e => setForm({...form, lokasi: e.target.value})}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Harga Sewa/Hari (Opsional)</label>
            <input 
              type="number"
              placeholder="Masukkan harga dalam rupiah"
              value={form.harga}
              onChange={e => setForm({...form, harga: parseInt(e.target.value) || 0})}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Deskripsi (Opsional)</label>
            <textarea 
              placeholder="Masukkan deskripsi alat..."
              value={form.deskripsi}
              onChange={e => setForm({...form, deskripsi: e.target.value})}
              style={{...inputStyle, minHeight: "80px", fontFamily: "Arial"}}
            />
          </div>

          <button type="submit" style={buttonStyle} disabled={loading}>
            {loading ? "⏳ Sedang menyimpan..." : "💾 Simpan Alat"}
          </button>
        </form>
      </div>
    </div>
  );
}

const containerStyle = { padding: "20px", backgroundColor: "#f5f5f5", minHeight: "100vh" };
const cardStyle = { backgroundColor: "white", padding: "25px", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", maxWidth: "500px", margin: "0 auto" };
const formStyle = { display: "flex", flexDirection: "column", gap: "15px" };
const labelStyle = { display: "block", fontSize: "13px", fontWeight: "600", color: "#666", marginBottom: "5px", textTransform: "uppercase", letterSpacing: "0.5px" };
const inputStyle = { width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", boxSizing: "border-box", outline: "none" };
const buttonStyle = { padding: "12px", backgroundColor: "#4CAF50", color: "white", border: "none", borderRadius: "6px", fontSize: "15px", fontWeight: "bold", cursor: "pointer", marginTop: "10px" };
const errorStyle = { backgroundColor: "#fee", color: "#c33", padding: "12px", borderRadius: "6px", marginBottom: "15px", borderLeft: "4px solid #c33", fontSize: "14px" };
