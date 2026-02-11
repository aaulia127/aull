import { useState, useEffect } from "react";
import api from "../services/api";

export default function AlatList() {
  const [alat, setAlat] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlat();
  }, []);

  const fetchAlat = async () => {
    try {
      const res = await api.get("/alat");
      setAlat(res.data);
    } catch (err) {
      console.error("Gagal mengambil data alat:", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteAlat = async (id) => {
    if (!window.confirm("Yakin ingin menghapus alat ini?")) return;
    
    try {
      await api.delete(`/alat/${id}`);
      alert("✅ Alat berhasil dihapus");
      fetchAlat();
    } catch (err) {
      alert("❌ Gagal menghapus alat");
    }
  };

  if (loading) return <div style={{ padding: "20px", textAlign: "center" }}>⏳ Memuat data...</div>;

  return (
    <div style={containerStyle}>
      <h3 style={titleStyle}>🛠️ Daftar Alat</h3>
      {alat.length === 0 ? (
        <p style={{ textAlign: "center", color: "#999" }}>Tidak ada data alat</p>
      ) : (
        <ul style={listStyle}>
          {alat.map((a) => (
            <li key={a.id_alat} style={itemStyle}>
              <div style={{ flex: 1 }}>
                <strong>{a.nama_alat}</strong>
                <br />
                <small style={{ color: "#666" }}>
                  Kategori: {a.nama_kategori || "-"} | Stok: {a.stok} unit
                </small>
              </div>
              <button 
                onClick={() => deleteAlat(a.id_alat)}
                style={deleteButtonStyle}
              >
                🗑️ Hapus
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const containerStyle = { padding: "20px", backgroundColor: "#f5f5f5", minHeight: "100vh" };
const titleStyle = { color: "#333", marginBottom: "20px" };
const listStyle = { listStyle: "none", padding: 0, margin: 0 };
const itemStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "white", padding: "15px", marginBottom: "10px", borderRadius: "6px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" };
const deleteButtonStyle = { backgroundColor: "#f44336", color: "white", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer", fontSize: "12px" };
