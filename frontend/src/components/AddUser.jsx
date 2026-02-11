import { useState } from "react";
import api from "../services/api";

export default function AddUser() {
  const [form, setForm] = useState({ 
    username: "", 
    nama: "", 
    password: "", 
    role: "peminjam" 
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.nama || !form.password) {
      setError("Semua kolom harus diisi!");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/users", form);
      alert("✅ User berhasil ditambahkan!");
      setForm({ username: "", nama: "", password: "", role: "peminjam" });
      setError("");
      // Refresh data setelah 1 detik
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      setError(err.response?.data?.error || "Gagal menambah user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h3 style={{ marginTop: 0, color: "#333" }}>➕ Tambah User Baru</h3>
        
        {error && (
          <div style={errorStyle}>⚠️ {error}</div>
        )}

        <form onSubmit={submit} style={formStyle}>
          <div>
            <label style={labelStyle}>Username</label>
            <input 
              type="text"
              placeholder="Masukkan username" 
              value={form.username} 
              onChange={e => setForm({...form, username: e.target.value})}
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
              onChange={e => setForm({...form, nama: e.target.value})}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <input 
              type="password"
              placeholder="Masukkan password" 
              value={form.password} 
              onChange={e => setForm({...form, password: e.target.value})}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Role (Peran)</label>
            <select 
              value={form.role} 
              onChange={e => setForm({...form, role: e.target.value})}
              style={inputStyle}
            >
              <option value="peminjam">Peminjam (Siswa/Guru)</option>
              <option value="petugas">Petugas (Staff Inventaris)</option>
              <option value="admin">Admin (Administrator)</option>
            </select>
          </div>

          <button 
            type="submit"
            style={buttonStyle}
            disabled={loading}
          >
            {loading ? "⏳ Sedang menyimpan..." : "💾 Simpan User"}
          </button>
        </form>
      </div>
    </div>
  );
}

// Styling
const containerStyle = {
  padding: "20px",
  backgroundColor: "#f5f5f5",
  minHeight: "100vh"
};

const cardStyle = {
  backgroundColor: "white",
  padding: "25px",
  borderRadius: "8px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  maxWidth: "500px",
  margin: "0 auto"
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "15px"
};

const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: "600",
  color: "#666",
  marginBottom: "5px",
  textTransform: "uppercase",
  letterSpacing: "0.5px"
};

const inputStyle = {
  width: "100%",
  padding: "10px",
  border: "1px solid #ddd",
  borderRadius: "6px",
  fontSize: "14px",
  boxSizing: "border-box",
  outline: "none",
  transition: "border 0.3s"
};

const buttonStyle = {
  padding: "12px",
  backgroundColor: "#4CAF50",
  color: "white",
  border: "none",
  borderRadius: "6px",
  fontSize: "15px",
  fontWeight: "bold",
  cursor: "pointer",
  transition: "background 0.3s",
  marginTop: "10px"
};

const errorStyle = {
  backgroundColor: "#fee",
  color: "#c33",
  padding: "12px",
  borderRadius: "6px",
  marginBottom: "15px",
  borderLeft: "4px solid #c33",
  fontSize: "14px"
};
