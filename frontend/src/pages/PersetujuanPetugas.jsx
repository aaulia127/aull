import { useState, useEffect } from "react";
import api from "../services/api";

function PersetujuanPetugas() {
  const [daftarPinjaman, setDaftarPinjaman] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSemuaPinjaman();
  }, []);

  const fetchSemuaPinjaman = async () => {
    try {
      const res = await api.get("/peminjaman/semua"); // Endpoint untuk melihat semua data
      setDaftarPinjaman(res.data?.data ?? res.data);
    } catch (err) {
      console.error("Gagal mengambil data");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, statusBaru) => {
    try {
      // Mengirim update status ke backend
      await api.put(`/peminjaman/${id}`, { status: statusBaru });
      alert(`Berhasil di-${statusBaru}`);
      fetchSemuaPinjaman(); // Refresh data setelah update
    } catch (err) {
      alert("Gagal memperbarui status");
    }
  };

  return (
    <div style={{ padding: "24px", backgroundColor: "#f0f2f5", minHeight: "100vh" }}>
      <h2 style={{ color: "#2c3e50" }}>🛡️ Dashboard Persetujuan Petugas</h2>
      
      <div style={{ backgroundColor: "#fff", borderRadius: "8px", overflow: "hidden", boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ backgroundColor: "#34495e", color: "#fff" }}>
            <tr>
              <th style={{ padding: "12px" }}>Peminjam</th>
              <th style={{ padding: "12px" }}>Alat</th>
              <th style={{ padding: "12px" }}>Jumlah</th>
              <th style={{ padding: "12px" }}>Status</th>
              <th style={{ padding: "12px" }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {daftarPinjaman.map((item) => (
              <tr key={item.id} style={{ borderBottom: "1px solid #ddd", textAlign: "center" }}>
                <td style={{ padding: "12px" }}>{item.nama_user || "User ID: " + item.id_user}</td>
                <td style={{ padding: "12px" }}>{item.nama_alat}</td>
                <td style={{ padding: "12px" }}>{item.jumlah_pinjam}</td>
                <td style={{ padding: "12px", fontWeight: "bold" }}>{item.status}</td>
                <td style={{ padding: "12px" }}>
                  {item.status === "menunggu" ? (
                    <>
                      <button 
                        onClick={() => handleUpdateStatus(item.id, "disetujui")}
                        style={{ backgroundColor: "#27ae60", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", marginRight: "5px", cursor: "pointer" }}
                      >Setuju</button>
                      <button 
                        onClick={() => handleUpdateStatus(item.id, "ditolak")}
                        style={{ backgroundColor: "#e74c3c", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer" }}
                      >Tolak</button>
                    </>
                  ) : (
                    <span style={{ color: "#95a5a6" }}>Selesai</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PersetujuanPetugas;