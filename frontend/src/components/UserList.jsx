import { useEffect, useState } from "react";
import api from "../services/api";

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Gagal mengambil data user:", err);
    } finally {
      setLoading(false);
    }
  };

  const hapus = async (id) => {
    if (!window.confirm("Yakin ingin menghapus user ini?")) return;
    
    try {
      await api.delete(`/users/${id}`);
      alert("✅ User berhasil dihapus");
      fetchUsers();
    } catch (err) {
      alert("❌ Gagal menghapus user");
    }
  };

  if (loading) return <div style={{ padding: "20px", textAlign: "center" }}>⏳ Memuat data...</div>;

  return (
    <div style={containerStyle}>
      <h3 style={titleStyle}>📋 Daftar Pengguna</h3>
      {users.length === 0 ? (
        <p style={{ textAlign: "center", color: "#999" }}>Tidak ada data pengguna</p>
      ) : (
        <ul style={listStyle}>
          {users.map((u) => (
            <li key={u.id_user} style={itemStyle}>
              <div style={{ flex: 1 }}>
                <strong>{u.nama}</strong> 
                <br />
                <small style={{ color: "#666" }}>@{u.username}</small>
                <br />
                <span style={roleBadge(u.role)}>{u.role}</span>
              </div>
              <button 
                onClick={() => hapus(u.id_user)}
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
const roleBadge = (role) => {
  const colors = {
    "Admin": { bg: "#f44336", color: "white" },
    "Petugas": { bg: "#2196F3", color: "white" },
    "Peminjam": { bg: "#4CAF50", color: "white" }
  };
  const style = colors[role] || { bg: "#999", color: "white" };
  return { backgroundColor: style.bg, color: style.color, padding: "3px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold", display: "inline-block", marginTop: "5px" };
};
