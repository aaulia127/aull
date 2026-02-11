import { useEffect, useState } from "react";
import api from "../services/api";

export default function PeminjamanList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPeminjaman();
  }, []);

  const fetchPeminjaman = async () => {
    try {
      const res = await api.get("/peminjaman");
      setData(res.data);
    } catch (err) {
      console.error("Gagal mengambil data peminjaman:", err);
    } finally {
      setLoading(false);
    }
  };

  const approve = async (id) => {
    if (!window.confirm("Setujui peminjaman ini?")) return;
    
    try {
      await api.put(`/peminjaman/setujui/${id}`, { status: "disetujui" });
      alert("✅ Peminjaman disetujui!");
      fetchPeminjaman();
    } catch (err) {
      alert("❌ Gagal menyetujui peminjaman");
    }
  };

  if (loading) return <div style={{ padding: "20px", textAlign: "center" }}>⏳ Memuat data...</div>;

  return (
    <div style={containerStyle}>
      <h3 style={titleStyle}>📋 Daftar Peminjaman</h3>
      {data.length === 0 ? (
        <p style={{ textAlign: "center", color: "#999" }}>Tidak ada data peminjaman</p>
      ) : (
        <table style={tableStyle}>
          <thead>
            <tr style={theadStyle}>
              <th style={thStyle}>Peminjam</th>
              <th style={thStyle}>Alat</th>
              <th style={thStyle}>Jumlah</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.id_peminjaman} style={tbodyRowStyle}>
                <td style={tdStyle}>{p.nama_pengguna || p.username}</td>
                <td style={tdStyle}>{p.nama_alat}</td>
                <td style={tdStyle}>{p.jumlah_pinjam || 1}</td>
                <td style={tdStyle}>
                  <span style={getStatusBadge(p.status)}>
                    {p.status.toUpperCase()}
                  </span>
                </td>
                <td style={tdStyle}>
                  {p.status === "pending" && (
                    <button 
                      onClick={() => approve(p.id_peminjaman)}
                      style={approveButtonStyle}
                    >
                      ✅ Setujui
                    </button>
                  )}
                  {p.status !== "pending" && (
                    <span style={{ color: "#999", fontSize: "12px" }}>Selesai</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const containerStyle = { padding: "20px", backgroundColor: "#f5f5f5", minHeight: "100vh" };
const titleStyle = { color: "#333", marginBottom: "20px" };
const tableStyle = { width: "100%", borderCollapse: "collapse", backgroundColor: "white", borderRadius: "6px", overflow: "hidden", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" };
const theadStyle = { backgroundColor: "#f5f5f5", borderBottom: "2px solid #ddd" };
const thStyle = { padding: "12px", textAlign: "left", fontWeight: "600", color: "#666", fontSize: "13px" };
const tbodyRowStyle = { borderBottom: "1px solid #eee" };
const tdStyle = { padding: "12px", fontSize: "14px", color: "#333" };
const approveButtonStyle = { backgroundColor: "#4CAF50", color: "white", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" };

const getStatusBadge = (status) => {
  const badges = {
    "pending": { bg: "#ff9800", color: "white" },
    "disetujui": { bg: "#4CAF50", color: "white" },
    "kembali": { bg: "#2196F3", color: "white" }
  };
  const style = badges[status] || { bg: "#999", color: "white" };
  return { backgroundColor: style.bg, color: style.color, padding: "4px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold", display: "inline-block" };
};
