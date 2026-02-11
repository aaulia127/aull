import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar.jsx";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ username: "", nama: "", password: "", role: "peminjam" });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Ambil Data User dari Database
  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Gagal mengambil data user:", err);
      setError("Gagal memuat data pengguna");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isEditing) {
        // Update user (tidak include password jika kosong)
        const updateData = {
          username: form.username,
          nama: form.nama,
          role: form.role
        };
        if (form.password) updateData.password = form.password;
        
        await api.put(`/users/${editId}`, updateData);
        alert("✅ User berhasil diperbarui!");
      } else {
        // Create user baru
        if (!form.password) {
          setError("Password wajib diisi untuk user baru");
          setLoading(false);
          return;
        }
        await api.post("/users", form);
        alert("✅ User berhasil ditambahkan!");
      }
      setForm({ username: "", nama: "", password: "", role: "peminjam" });
      setIsEditing(false);
      setEditId(null);
      fetchUsers();
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setIsEditing(true);
    setEditId(user.id_user);
    setForm({
      username: user.username,
      nama: user.nama,
      password: "",
      role: user.role
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus user ini?")) {
      try {
        await api.delete(`/users/${id}`);
        alert("✅ User berhasil dihapus");
        fetchUsers();
      } catch (err) {
        alert("❌ Gagal menghapus user: " + (err.response?.data?.error || "Error"));
      }
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditId(null);
    setForm({ username: "", nama: "", password: "", role: "peminjam" });
    setError("");
  };

  return (
    <div style={{ display: "flex", backgroundColor: "#f4f6f9", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ marginLeft: "260px", padding: "30px", width: "calc(100% - 260px)" }}>
        <h2 style={{ color: "#2c3e50", marginBottom: "5px" }}>👤 Manajemen Pengguna</h2>
        <p style={{ color: "#7f8c8d", marginBottom: "25px" }}>Tambah, edit, dan hapus pengguna sistem</p>

        {/* FORM TAMBAH/EDIT USER */}
        <div style={cardStyle}>
          <h4 style={{ marginTop: 0, marginBottom: "15px", color: "#2c3e50" }}>
            {isEditing ? "✏️ Edit Pengguna" : "➕ Tambah Pengguna Baru"}
          </h4>
          
          {error && <div style={errorStyle}>⚠️ {error}</div>}

          <form onSubmit={handleSubmit} style={formStyle}>
            <div>
              <label style={labelStyle}>Username</label>
              <input
                type="text"
                placeholder="Masukkan username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                style={inputStyle}
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Nama Lengkap</label>
              <input
                type="text"
                placeholder="Masukkan nama lengkap"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                style={inputStyle}
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Password {isEditing && "(Kosongkan jika tidak ingin ubah)"}</label>
              <input
                type="password"
                placeholder={isEditing ? "Kosongkan untuk tidak mengubah" : "Masukkan password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                style={inputStyle}
                required={!isEditing}
              />
            </div>

            <div>
              <label style={labelStyle}>Role (Peran)</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                style={inputStyle}
              >
                <option value="peminjam">👤 Peminjam (Siswa/Guru)</option>
                <option value="petugas">👨‍🔧 Petugas (Staff Inventaris)</option>
                <option value="admin">👨‍💼 Admin (Administrator)</option>
              </select>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button type="submit" style={btnPrimaryStyle} disabled={loading}>
                {loading ? "⏳ Menyimpan..." : "💾 " + (isEditing ? "Perbarui" : "Simpan")}
              </button>
              {isEditing && (
                <button type="button" onClick={handleCancel} style={btnCancelStyle}>
                  ❌ Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* DAFTAR USER */}
        <div style={cardStyle}>
          <h4 style={{ marginTop: 0, marginBottom: "15px", display: "flex", justifyContent: "space-between", alignItems: "center", color: "#2c3e50" }}>
            📋 Daftar Semua Pengguna ({users.length})
            <button onClick={fetchUsers} style={{ ...btnSmallStyle, backgroundColor: "#2980b9" }}>🔄 Refresh</button>
          </h4>

          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr style={theadStyle}>
                  <th style={thStyle}>No</th>
                  <th style={thStyle}>Nama Lengkap</th>
                  <th style={thStyle}>Username</th>
                  <th style={thStyle}>Role</th>
                  <th style={thStyle}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((u, index) => (
                    <tr key={u.id_user} style={tbodyRowStyle}>
                      <td style={tdStyle}>{index + 1}</td>
                      <td style={tdStyle}><strong>{u.nama}</strong></td>
                      <td style={tdStyle}>{u.username}</td>
                      <td style={tdStyle}>
                        <span style={getRoleBadge(u.role)}>{u.role}</span>
                      </td>
                      <td style={tdStyle}>
                        <button onClick={() => handleEdit(u)} style={btnEditSmall}>
                          ✏️ Edit
                        </button>
                        <button onClick={() => handleDelete(u.id_user)} style={btnDeleteSmall}>
                          🗑️ Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: "20px", color: "#95a5a6" }}>
                      📭 Tidak ada data pengguna
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// STYLING
const cardStyle = {
  backgroundColor: "white",
  padding: "25px",
  borderRadius: "15px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  marginBottom: "25px"
};

const formStyle = { display: "flex", flexDirection: "column", gap: "15px" };
const labelStyle = { display: "block", fontSize: "12px", color: "#666", marginBottom: "5px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.5px" };
const inputStyle = { width: "100%", padding: "10px", border: "1px solid #ddd", borderRadius: "6px", fontSize: "14px", boxSizing: "border-box", outline: "none" };
const errorStyle = { backgroundColor: "#fee", color: "#c33", padding: "12px", borderRadius: "6px", marginBottom: "15px", borderLeft: "4px solid #c33", fontSize: "14px" };

const tableStyle = { width: "100%", borderCollapse: "collapse" };
const theadStyle = { backgroundColor: "#2c3e50", color: "white" };
const thStyle = { padding: "12px", textAlign: "left", fontWeight: "bold", fontSize: "13px", borderBottom: "2px solid #1a252f" };
const tbodyRowStyle = { borderBottom: "1px solid #ecf0f1" };
const tdStyle = { padding: "12px", fontSize: "13px" };

const btnPrimaryStyle = { backgroundColor: "#27ae60", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" };
const btnCancelStyle = { backgroundColor: "#95a5a6", color: "white", border: "none", padding: "10px 20px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" };
const btnSmallStyle = { border: "none", padding: "8px 12px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", fontSize: "12px", color: "white" };
const btnEditSmall = { ...btnSmallStyle, backgroundColor: "#f39c12", marginRight: "5px" };
const btnDeleteSmall = { ...btnSmallStyle, backgroundColor: "#e74c3c" };

const getRoleBadge = (role) => ({
  backgroundColor: role === "admin" ? "#e74c3c" : role === "petugas" ? "#2980b9" : "#27ae60",
  color: "white",
  padding: "4px 10px",
  borderRadius: "12px",
  fontSize: "11px",
  fontWeight: "bold",
  textTransform: "uppercase",
  display: "inline-block"
});