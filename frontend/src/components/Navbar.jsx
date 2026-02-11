import { useNavigate } from "react-router-dom";
import LogoutButton from "./LogoutButton";

export default function Navbar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  return (
    <nav style={navStyle}>
      <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
        <strong style={{ fontSize: "16px" }}>📚 Peminjaman Alat</strong>
        
        <a href="/dashboard" style={linkStyle}>Dashboard</a>
        
        {role === "admin" && (
          <>
            <a href="/users" style={linkStyle}>📋 Data Pengguna</a>
            <a href="/alat" style={linkStyle}>🛠️ Data Alat</a>
          </>
        )}
        
        {(role === "admin" || role === "petugas") && (
          <a href="/laporan" style={linkStyle}>📊 Laporan</a>
        )}
        
        <a href="/peminjaman" style={linkStyle}>📦 Peminjaman</a>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
        <span style={{ color: "#FFD700", fontWeight: "bold" }}>
          👤 {role?.toUpperCase() || "PENGGUNA"}
        </span>
        <LogoutButton />
      </div>
    </nav>
  );
}

const navStyle = {
  padding: "12px 20px",
  background: "#333",
  color: "#fff",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
};

const linkStyle = {
  color: "white",
  textDecoration: "none",
  padding: "8px 12px",
  borderRadius: "4px",
  transition: "background 0.3s",
  cursor: "pointer"
};