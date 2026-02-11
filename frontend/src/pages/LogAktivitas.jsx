import { useState, useEffect } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';

export default function LogAktivitas() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("");

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const response = await api.get('/peminjaman/log');
            setLogs(response.data || []);
        } catch (error) {
            console.error("Gagal mengambil log:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredLogs = logs.filter(log => 
        !filter || 
        log.username?.toLowerCase().includes(filter.toLowerCase()) ||
        log.aksi?.toLowerCase().includes(filter.toLowerCase())
    );

    const handlePrint = () => {
        const content = document.getElementById('logTable').innerHTML;
        const printWindow = window.open('', '', 'width=900,height=600');
        printWindow.document.write(`
            <html>
            <head>
                <title>Report Log Aktivitas</title>
                <style>
                    body { font-family: Arial; margin: 20px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                    th { background-color: #2c3e50; color: white; }
                    h2 { color: #2c3e50; }
                    .header { text-align: center; margin-bottom: 30px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2>📋 Report Log Aktivitas Sistem</h2>
                    <p>Tanggal: ${new Date().toLocaleDateString('id-ID')}</p>
                </div>
                <table>${content}</table>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    return (
        <div style={{ display: "flex", backgroundColor: "#f4f6f9", minHeight: "100vh" }}>
            <Sidebar />
            <div style={{ marginLeft: "260px", padding: "30px", width: "calc(100% - 260px)" }}>
                <h2 style={{ color: "#2c3e50", marginBottom: "5px" }}>📋 Log Aktivitas Sistem</h2>
                <p style={{ color: "#7f8c8d", marginBottom: "25px" }}>Pantau semua aktivitas pengguna di sistem</p>

                {/* TOOLS */}
                <div style={cardStyle}>
                    <div style={{ display: "flex", gap: "10px", justifyContent: "space-between", alignItems: "center" }}>
                        <input
                            type="text"
                            placeholder="🔍 Cari username atau aksi..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            style={searchStyle}
                        />
                        <div style={{ display: "flex", gap: "10px" }}>
                            <button onClick={fetchLogs} style={{ ...btnSmallStyle, backgroundColor: "#2980b9" }}>🔄 Refresh</button>
                            <button onClick={handlePrint} style={{ ...btnSmallStyle, backgroundColor: "#27ae60" }}>🖨️ Cetak</button>
                        </div>
                    </div>
                </div>

                {/* LOG TABLE */}
                <div style={cardStyle}>
                    <h4 style={{ marginTop: 0, marginBottom: "15px", color: "#2c3e50" }}>
                        Total Log: {filteredLogs.length}
                    </h4>

                    {loading ? (
                        <div style={{ textAlign: "center", padding: "30px", color: "#7f8c8d" }}>⏳ Memuat data...</div>
                    ) : filteredLogs.length > 0 ? (
                        <div style={{ overflowX: "auto" }}>
                            <table id="logTable" style={tableStyle}>
                                <thead>
                                    <tr style={theadStyle}>
                                        <th style={thStyle}>No</th>
                                        <th style={thStyle}>Waktu</th>
                                        <th style={thStyle}>Username</th>
                                        <th style={thStyle}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredLogs.map((log, index) => (
                                        <tr key={log.id_log} style={tbodyRowStyle}>
                                            <td style={tdStyle}>{index + 1}</td>
                                            <td style={tdStyle}>{new Date(log.waktu).toLocaleString('id-ID')}</td>
                                            <td style={tdStyle}><strong>{log.username}</strong></td>
                                            <td style={tdStyle}>{log.aksi}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ textAlign: "center", padding: "30px", color: "#95a5a6" }}>
                            📭 Tidak ada log aktivitas
                        </div>
                    )}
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

const searchStyle = {
  flex: 1,
  padding: "10px 15px",
  border: "1px solid #ddd",
  borderRadius: "6px",
  fontSize: "14px",
  outline: "none"
};

const tableStyle = { width: "100%", borderCollapse: "collapse" };
const theadStyle = { backgroundColor: "#2c3e50", color: "white" };
const thStyle = { padding: "12px", textAlign: "left", fontWeight: "bold", fontSize: "13px", borderBottom: "2px solid #1a252f" };
const tbodyRowStyle = { borderBottom: "1px solid #ecf0f1" };
const tdStyle = { padding: "12px", fontSize: "13px" };

const btnSmallStyle = { border: "none", padding: "8px 12px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", fontSize: "12px", color: "white" };