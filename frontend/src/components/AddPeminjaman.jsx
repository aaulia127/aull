import { useState, useEffect } from "react";
import api from "../services/api";

function AddPeminjaman() {
  const [alatList, setAlatList] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({ jumlah_pinjam: 1, tgl_pinjam: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Ambil data alat yang terpilih berdasarkan ID untuk ditampilkan detailnya
  const selectedAlat = alatList.find(a => String(a.id || a.id_alat) === String(selectedId)) || null;

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setForm(prev => ({ ...prev, tgl_pinjam: today }));
    fetchAlat();
  }, []);

  const fetchAlat = async () => {
    try {
      const res = await api.get("/alat");
      setAlatList(res.data?.data ?? res.data);
    } catch (err) {
      setError("Gagal memuat data alat.");
    }
  };

  const handleFormSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!selectedId) return setError("❌ Pilih alat terlebih dahulu!");
    
    setLoading(true);
    setError("");
    
    try {
      // Pastikan payload ini sesuai dengan kolom di Database (phpMyAdmin) kamu
      const payload = {
        id_alat: parseInt(selectedId),
        tgl_pinjam: form.tgl_pinjam,
        jumlah_pinjam: parseInt(form.jumlah_pinjam),
        // id_pengguna biasanya diambil backend dari Token, tapi jika backend butuh manual:
        // id_pengguna: localStorage.getItem("id_user") 
      };
      
      await api.post("/peminjaman", payload);
      
      alert("✅ Berhasil! Pengajuan kamu sudah terkirim ke petugas.");
      window.location.href = "/riwayat-peminjaman"; 
      
    } catch (err) {
      // Menangkap pesan error dari backend
      setError(err.response?.data?.message || "Terjadi kesalahan saat mengirim data.");
    } finally {
      setLoading(false);
    }
  };

  // --- STYLE ---
  const cardStyle = (isSelected) => ({
    padding: "20px", 
    borderRadius: "12px", 
    border: isSelected ? "2px solid #3498db" : "1px solid #e5e7eb",
    backgroundColor: isSelected ? "#f0f7ff" : "#fff", 
    cursor: "pointer", 
    transition: "0.3s"
  });

  return (
    <div style={{ padding: "24px", backgroundColor: "#f5f7fa", minHeight: "100vh" }}>
      <h2 style={{ color: "#1a5f3f" }}>Ajukan Peminjaman Baru</h2>
      
      {error && (
        <div style={{ padding: "15px", background: "#fee2e2", color: "#991b1b", borderRadius: "10px", marginBottom: "20px" }}>
          {error}
        </div>
      )}

      <div style={{ background: "#fff", padding: "20px", borderRadius: "12px", marginBottom: "25px" }}>
        <h3>1. Pilih Alat</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px" }}>
          {alatList.map((alat) => {
            const currentId = alat.id || alat.id_alat;
            const isSelected = String(selectedId) === String(currentId);
            return (
              <div key={currentId} style={cardStyle(isSelected)} onClick={() => setSelectedId(String(currentId))}>
                <h4>{alat.nama_alat}</h4>
                <p>Stok: {alat.stok} | <b>Rp {alat.harga}</b></p>
                <button style={{ width: "100%", padding: "8px", background: isSelected ? "#3498db" : "#eee", color: isSelected ? "#fff" : "#000", border: "none", borderRadius: "5px" }}>
                  {isSelected ? "✅ Terpilih" : "Pilih"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {selectedAlat && (
        <div style={{ background: "#fff", padding: "20px", borderRadius: "12px" }}>
          <h3>2. Detail & Ajukan</h3>
          <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
            <div style={{ flex: 1 }}>
              <label>Tanggal Pinjam</label>
              <input type="date" value={form.tgl_pinjam} onChange={(e) => setForm({ ...form, tgl_pinjam: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }} />
            </div>
            <div style={{ flex: 1 }}>
              <label>Jumlah Unit</label>
              <input type="number" min="1" value={form.jumlah_pinjam} onChange={(e) => setForm({ ...form, jumlah_pinjam: e.target.value })} style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }} />
            </div>
          </div>
          <button onClick={handleFormSubmit} disabled={loading} style={{ width: "100%", padding: "15px", background: "#27ae60", color: "#fff", border: "none", borderRadius: "10px", fontWeight: "bold", fontSize: "16px", cursor: "pointer" }}>
            {loading ? "Mengirim..." : "AJUKAN SEKARANG"}
          </button>
        </div>
      )}
    </div>
  );
}

export default AddPeminjaman;