import { useNavigate } from "react-router-dom";

export default function LogoutButton() {
  const navigate = useNavigate();

  const logout = () => {
    if (window.confirm("Yakin ingin keluar dari sistem?")) {
      localStorage.clear();
      alert("✅ Anda telah logout");
      navigate("/login");
    }
  };

  return (
    <button
      onClick={logout}
      style={{
        padding: "8px 15px",
        background: "#f44336",
        color: "white",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        fontWeight: "bold",
        transition: "background 0.3s"
      }}
    >
      🚪 Logout
    </button>
  );
}
