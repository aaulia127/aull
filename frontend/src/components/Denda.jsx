import { useEffect, useState } from "react";
import api from "../services/api";

export default function Denda() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const role = localStorage.getItem("role");

  useEffect(() => {
    fetchDenda();
  }, []);

  const fetchDenda = async () => {
    try {
      const res = await api.get("/denda");
      setData(res.data);
    } catch (err) {
      console.error("Gagal mengambil data denda:", err);
    } finally {
      setLoading(false);
    }
  };

  // Format Rupiah
  const formatRupiah = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format tanggal
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) return <div style={{ padding: "20px", textAlign: "center" }}>⏳ Memuat data...</div>;

  return (
    <div style={containerStyle}>
      <h3 style={titleStyle}>💰 Daftar Denda Peminjaman</h3>
      {data.length === 0 ? (
        <p style={{ textAlign: "center", color: "#999", padding: "20px" }}>
          ✅ Tidak ada denda
        </p>
      ) : (
        <>
          <div style={summaryStyle}>
            <div style={summaryCardStyle}>
              <div style={summaryLabelStyle}>Total Denda</div>
              <div style={summaryValueStyle}>
                {formatRupiah(
                  data.reduce((total, d) => total + (d.nominal_denda || 0), 0)
                )}
              </div>
            </div>
            <div style={summaryCardStyle}>
              <div style={summaryLabelStyle}>Belum Dibayar</div>
              <div style={summaryValueStyle}>
                {formatRupiah(
                  data
                    .filter((d) => d.status === "belum dibayar")
                    .reduce((total, d) => total + (d.nominal_denda || 0), 0)
                )}
              </div>
            </div>
            <div style={summaryCardStyle}>
              <div style={summaryLabelStyle}>Sudah Dibayar</div>
              <div style={summaryValueStyle}>
                {formatRupiah(
                  data
                    .filter((d) => d.status === "dibayar")
                    .reduce((total, d) => total + (d.nominal_denda || 0), 0)
                )}
              </div>
            </div>
          </div>

          <table style={tableStyle}>
            <thead>
              <tr style={theadStyle}>
                <th style={thStyle}>Alat</th>
                <th style={thStyle}>Tanggal Jatuh Tempo</th>
                <th style={thStyle}>Tanggal Kembali</th>
                <th style={thStyle}>Hari Terlambat</th>
                <th style={thStyle}>Nominal Denda</th>
                <th style={thStyle}>Status</th>
                {role !== "peminjam" && <th style={thStyle}>Peminjam</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((denda) => (
                <tr key={denda.id_denda} style={tbodyRowStyle}>
                  <td style={tdStyle}>{denda.nama_alat}</td>
                  <td style={tdStyle}>{formatDate(denda.tgl_jatuh_tempo)}</td>
                  <td style={tdStyle}>{formatDate(denda.tgl_dikembalikan)}</td>
                  <td style={tdStyle}>
                    <span style={getLateStyle(denda.jumlah_hari_terlambat)}>
                      {denda.jumlah_hari_terlambat} hari
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontWeight: "bold", color: "#d32f2f" }}>
                    {formatRupiah(denda.nominal_denda)}
                  </td>
                  <td style={tdStyle}>
                    <span style={getStatusBadge(denda.status)}>
                      {denda.status === "dibayar" ? "✅ DIBAYAR" : "⏳ BELUM DIBAYAR"}
                    </span>
                  </td>
                  {role !== "peminjam" && (
                    <td style={tdStyle}>{denda.nama_pengguna || denda.username}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

const containerStyle = {
  padding: "20px",
  backgroundColor: "#f5f5f5",
  minHeight: "100vh",
};

const titleStyle = {
  color: "#333",
  marginBottom: "20px",
  fontSize: "20px",
  fontWeight: "600",
};

const summaryStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
  gap: "15px",
  marginBottom: "20px",
};

const summaryCardStyle = {
  backgroundColor: "white",
  padding: "20px",
  borderRadius: "8px",
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  border: "1px solid #eee",
};

const summaryLabelStyle = {
  fontSize: "13px",
  color: "#999",
  marginBottom: "8px",
  fontWeight: "600",
  textTransform: "uppercase",
};

const summaryValueStyle = {
  fontSize: "24px",
  fontWeight: "bold",
  color: "#1a5f3f",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  backgroundColor: "white",
  borderRadius: "6px",
  overflow: "hidden",
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
};

const theadStyle = {
  backgroundColor: "#f5f5f5",
  borderBottom: "2px solid #ddd",
};

const thStyle = {
  padding: "12px",
  textAlign: "left",
  fontWeight: "600",
  color: "#666",
  fontSize: "13px",
};

const tbodyRowStyle = {
  borderBottom: "1px solid #eee",
};

const tdStyle = {
  padding: "12px",
  fontSize: "14px",
  color: "#333",
};

const getLateStyle = (days) => {
  let bgColor = "#4CAF50";
  if (days > 0 && days <= 3) bgColor = "#ff9800";
  if (days > 3) bgColor = "#d32f2f";

  return {
    display: "inline-block",
    padding: "4px 8px",
    backgroundColor: bgColor,
    color: "white",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "bold",
  };
};

const getStatusBadge = (status) => {
  const badges = {
    dibayar: { bg: "#4CAF50", color: "white" },
    "belum dibayar": { bg: "#d32f2f", color: "white" },
  };

  const style = badges[status] || { bg: "#999", color: "white" };

  return {
    display: "inline-block",
    padding: "6px 12px",
    backgroundColor: style.bg,
    color: style.color,
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "bold",
  };
};
