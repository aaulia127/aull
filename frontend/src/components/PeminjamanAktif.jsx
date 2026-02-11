import { useState, useEffect } from "react";
import api from "../services/api";

function PeminjamanAktif() {
  const [peminjaman, setPeminjaman] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [returningId, setReturningId] = useState(null);

  useEffect(() => {
    fetchPeminjaman();
  }, []);

  const fetchPeminjaman = async () => {
    try {
      setLoading(true);
      const res = await api.get("/peminjaman");
      // Filter hanya yang status 'disetujui'
      const aktif = Array.isArray(res.data) ? res.data.filter(p => p.status === 'disetujui') : [];
      setPeminjaman(aktif);
      setError("");
    } catch (err) {
      console.error("Error fetch peminjaman aktif:", err);
      setError("Gagal memuat data peminjaman aktif");
    } finally {
      setLoading(false);
    }
  };

  const handleKembali = async (id) => {
    if (!window.confirm("Apakah Anda yakin ingin mengembalikan alat ini?")) return;

    try {
      setReturningId(id);
      await api.put(`/peminjaman/kembali/${id}`);
      alert("✅ Alat berhasil dikembalikan!");
      fetchPeminjaman();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal mengembalikan alat");
    } finally {
      setReturningId(null);
    }
  };

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("id-ID");
  };

  if (loading) return <div style={loadingStyle}>⏳ Memuat data peminjaman aktif...</div>;

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>✅ Peminjaman Aktif</h2>
      <p style={subTitleStyle}>Daftar alat yang sedang Anda pinjam</p>

      {error && <div style={errorStyle}>⚠️ {error}</div>}

      {peminjaman.length === 0 ? (
        <div style={emptyStyle}>
          <p>📭 Tidak ada peminjaman aktif</p>
        </div>
      ) : (
        <div style={tableContainerStyle}>
          <table style={tableStyle}>
            <thead>
              <tr style={headerRowStyle}>
                <th style={cellStyle}>Nama Alat</th>
                <th style={cellStyle}>Kategori</th>
                <th style={cellStyle}>Jumlah</th>
                <th style={cellStyle}>Tgl Pinjam</th>
                <th style={cellStyle}>Harga/Hari</th>
                <th style={cellStyle}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {peminjaman.map(item => (
                <tr key={item.id_peminjaman} style={bodyRowStyle}>
                  <td style={cellStyle}>{item.nama_alat || "-"}</td>
                  <td style={cellStyle}>{item.nama_kategori || "-"}</td>
                  <td style={cellStyle}>{item.jumlah_pinjam}</td>
                  <td style={cellStyle}>{formatDate(item.tgl_pinjam)}</td>
                  <td style={cellStyle}>{formatRupiah(item.harga)}</td>
                  <td style={cellStyle}>
                    <button
                      onClick={() => handleKembali(item.id_peminjaman)}
                      disabled={returningId === item.id_peminjaman}
                      style={{
                        ...actionButtonStyle,
                        opacity: returningId === item.id_peminjaman ? 0.6 : 1,
                        cursor: returningId === item.id_peminjaman ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {returningId === item.id_peminjaman ? "⏳ Proses..." : "📤 Kembalikan"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const containerStyle = {
  padding: "24px",
  backgroundColor: "#fff",
  borderRadius: "12px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  marginBottom: "20px"
};

const titleStyle = {
  margin: "0 0 8px 0",
  color: "#1a5f3f",
  fontSize: "1.3rem",
  fontWeight: "700"
};

const subTitleStyle = {
  margin: "0 0 16px 0",
  color: "#7f8c8d",
  fontSize: "0.9rem"
};

const loadingStyle = {
  padding: "40px",
  textAlign: "center",
  color: "#7f8c8d",
  fontSize: "1rem"
};

const errorStyle = {
  backgroundColor: "#fee",
  color: "#c33",
  padding: "12px",
  borderRadius: "8px",
  marginBottom: "16px",
  borderLeft: "4px solid #c33"
};

const emptyStyle = {
  textAlign: "center",
  padding: "40px",
  color: "#999",
  backgroundColor: "#f9fafb",
  borderRadius: "8px",
  fontSize: "1rem"
};

const tableContainerStyle = {
  overflowX: "auto",
  borderRadius: "8px",
  border: "1px solid #e5e7eb"
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: "0.9rem"
};

const headerRowStyle = {
  backgroundColor: "#f3f4f6",
  borderBottom: "2px solid #e5e7eb"
};

const bodyRowStyle = {
  borderBottom: "1px solid #e5e7eb",
  transition: "background-color 0.2s"
};

const cellStyle = {
  padding: "12px 16px",
  textAlign: "left",
  color: "#2c3e50"
};

const actionButtonStyle = {
  padding: "8px 12px",
  backgroundColor: "#3b82f6",
  color: "white",
  border: "none",
  borderRadius: "6px",
  fontSize: "0.85rem",
  fontWeight: "600",
  cursor: "pointer",
  transition: "background-color 0.2s"
};

export default PeminjamanAktif;
