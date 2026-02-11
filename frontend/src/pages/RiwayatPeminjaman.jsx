import { useState, useEffect } from "react";
import api from "../services/api";

function RiwayatPeminjaman() {
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRiwayat();
  }, []);

  const fetchRiwayat = async () => {
    try {
      setLoading(true);
      // Mengambil data peminjaman milik user yang sedang login
      const res = await api.get("/peminjaman"); 
      setRiwayat(res.data?.data ?? res.data);
    } catch (err) {
      setError("Gagal memuat riwayat peminjaman.");
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk memberi warna pada status
  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "disetujui": return { color: "#27ae60", fontWeight: "bold", background: "#dcfce7", padding: "4px 10px", borderRadius: "20px" };
      case "ditolak": return { color: "#e74c3c", fontWeight: "bold", background: "#fee2e2", padding: "4px 10px", borderRadius: "20px" };
      default: return { color: "#f39c12", fontWeight: "bold", background: "#fef3c7", padding: "4px 10px", borderRadius: "20px" };
    }
  };

  return (
    <div style={{ padding: "24px", backgroundColor: "#f5f7fa", minHeight: "100vh" }}>
      <h2 style={{ color: "#1a5f3f", marginBottom: "20px" }}>🕒 Riwayat Peminjaman Anda</h2>

      {loading ? (
        <p>Sedang mengambil data...</p>
      ) : error ? (
        <div style={{ color: "red" }}>{error}</div>
      ) : (
        <div style={{ backgroundColor: "#fff", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead style={{ backgroundColor: "#f8fafc", borderBottom: "2px solid #eee" }}>
              <tr>
                <th style={{ padding: "15px" }}>Alat</th>
                <th style={{ padding: "15px" }}>Tanggal</th>
                <th style={{ padding: "15px" }}>Jumlah</th>
                <th style={{ padding: "15px" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {riwayat.length > 0 ? riwayat.map((item, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "15px" }}>{item.nama_alat || "Alat #" + item.id_alat}</td>
                  <td style={{ padding: "15px" }}>{item.tgl_pinjam}</td>
                  <td style={{ padding: "15px" }}>{item.jumlah_pinjam} Unit</td>
                  <td style={{ padding: "15px" }}>
                    <span style={getStatusStyle(item.status)}>
                      {item.status || "Menunggu"}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" style={{ padding: "20px", textAlign: "center" }}>Belum ada data peminjaman.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default RiwayatPeminjaman;