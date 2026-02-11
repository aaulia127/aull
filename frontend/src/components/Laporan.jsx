import React, { useEffect, useState } from 'react';
import api from '../services/api';

const Laporan = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('semua');

    const fetchLaporan = async () => {
        try {
            setLoading(true);
            const res = await api.get("/peminjaman"); 
            setData(res.data);
        } catch (err) {
            console.error("Gagal mengambil data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLaporan();
    }, []);

    // Filter data berdasarkan status
    const filteredData = filterStatus === 'semua' 
        ? data 
        : data.filter(item => item.status === filterStatus);

    // Hitung statistik
    const stats = {
        total: data.length,
        pending: data.filter(d => d.status === 'pending').length,
        disetujui: data.filter(d => d.status === 'disetujui').length,
        kembali: data.filter(d => d.status === 'kembali').length
    };

    const handlePrint = () => {
        window.print();
    };

    const getStatusColor = (status) => {
        switch(status) {
            case 'pending': return '#f39c12';
            case 'disetujui': return '#27ae60';
            case 'kembali': return '#2980b9';
            default: return '#95a5a6';
        }
    };

    return (
        <div style={containerStyle}>
            
            {/* --- HEADER INTERFACE (Hanya di LAYAR) --- */}
            <div style={headerStyle} className="no-print">
                <h3 style={{ margin: '0 0 20px 0' }}>📊 Dashboard Laporan</h3>
                <button onClick={handlePrint} style={btnPrintStyle}>
                    🖨️ Cetak Laporan (PDF)
                </button>
            </div>

            {/* --- STATISTIK SUMMARY --- */}
            <div style={summaryGridStyle} className="no-print">
                <div style={{...statCardStyle, borderLeft: '4px solid #f39c12'}}>
                    <div style={statNumberStyle}>{stats.pending}</div>
                    <div style={statLabelStyle}>⏳ Menunggu Approval</div>
                </div>
                <div style={{...statCardStyle, borderLeft: '4px solid #27ae60'}}>
                    <div style={statNumberStyle}>{stats.disetujui}</div>
                    <div style={statLabelStyle}>✅ Disetujui/Aktif</div>
                </div>
                <div style={{...statCardStyle, borderLeft: '4px solid #2980b9'}}>
                    <div style={statNumberStyle}>{stats.kembali}</div>
                    <div style={statLabelStyle}>↩️ Sudah Dikembalikan</div>
                </div>
                <div style={{...statCardStyle, borderLeft: '4px solid #95a5a6'}}>
                    <div style={statNumberStyle}>{stats.total}</div>
                    <div style={statLabelStyle}>📋 Total Transaksi</div>
                </div>
            </div>

            {/* --- FILTER BUTTONS --- */}
            <div style={filterStyle} className="no-print">
                <button 
                    style={{...filterBtnStyle, backgroundColor: filterStatus === 'semua' ? '#2980b9' : '#ecf0f1'}}
                    onClick={() => setFilterStatus('semua')}
                >
                    Semua ({stats.total})
                </button>
                <button 
                    style={{...filterBtnStyle, backgroundColor: filterStatus === 'pending' ? '#f39c12' : '#ecf0f1'}}
                    onClick={() => setFilterStatus('pending')}
                >
                    Pending ({stats.pending})
                </button>
                <button 
                    style={{...filterBtnStyle, backgroundColor: filterStatus === 'disetujui' ? '#27ae60' : '#ecf0f1'}}
                    onClick={() => setFilterStatus('disetujui')}
                >
                    Disetujui ({stats.disetujui})
                </button>
                <button 
                    style={{...filterBtnStyle, backgroundColor: filterStatus === 'kembali' ? '#2980b9' : '#ecf0f1'}}
                    onClick={() => setFilterStatus('kembali')}
                >
                    Kembali ({stats.kembali})
                </button>
            </div>

            {/* --- KOP SURAT (Hanya PRINT) --- */}
            <div style={kopertStyle}>
                <h2 style={{ margin: 0, textAlign: 'center' }}>SMK NEGERI INDONESIA</h2>
                <p style={{ margin: '5px 0', textAlign: 'center', fontSize: '12px' }}>
                    Jl. Pendidikan No. 123, Kota Teknologi
                </p>
                <p style={{ margin: '5px 0 0 0', textAlign: 'center', fontSize: '12px' }}>
                    Telepon: (021) 123456 | Email: info@smk.sch.id
                </p>
                <hr style={{ border: '2px solid black', marginTop: '10px' }} />
                <h3 style={{ margin: '15px 0 0 0', textAlign: 'center', textDecoration: 'underline' }}>
                    LAPORAN PEMINJAMAN ALAT
                </h3>
                <p style={{ margin: '10px 0 0 0', textAlign: 'center', fontSize: '12px' }}>
                    Periode: {new Date().toLocaleDateString('id-ID')}
                </p>
            </div>

            {/* --- TABEL DATA --- */}
            <div style={{ marginTop: '20px' }}>
                {loading ? (
                    <p style={{ textAlign: 'center', color: '#7f8c8d' }}>⏳ Memuat data...</p>
                ) : filteredData.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#95a5a6', padding: '20px' }}>
                        Tidak ada data untuk filter "{filterStatus}"
                    </p>
                ) : (
                    <table style={tableStyle}>
                        <thead>
                            <tr style={theadStyle}>
                                <th style={thStyle}>ID</th>
                                <th style={thStyle}>Peminjam</th>
                                <th style={thStyle}>Alat</th>
                                <th style={thStyle}>Qty</th>
                                <th style={thStyle}>Tgl Pinjam</th>
                                <th style={thStyle}>Tgl Kembali</th>
                                <th style={thStyle}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map((item, idx) => (
                                <tr key={item.id_peminjaman} style={{...tbodyRowStyle, backgroundColor: idx % 2 === 0 ? '#fff' : '#f9f9f9'}}>
                                    <td style={tdStyle}>{item.id_peminjaman}</td>
                                    <td style={tdStyle}><strong>{item.nama_pengguna || item.username}</strong></td>
                                    <td style={tdStyle}>{item.nama_alat}</td>
                                    <td style={tdStyle}>{item.jumlah_pinjam}</td>
                                    <td style={tdStyle}>{new Date(item.tgl_pinjam).toLocaleDateString('id-ID')}</td>
                                    <td style={tdStyle}>
                                        {item.tgl_kembali ? new Date(item.tgl_kembali).toLocaleDateString('id-ID') : '-'}
                                    </td>
                                    <td style={{...tdStyle, textAlign: 'center'}}>
                                        <span style={{
                                            backgroundColor: getStatusColor(item.status),
                                            color: 'white',
                                            padding: '4px 10px',
                                            borderRadius: '12px',
                                            fontSize: '11px',
                                            fontWeight: 'bold',
                                            textTransform: 'uppercase'
                                        }}>
                                            {item.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* --- CATATAN & TANDA TANGAN (PRINT ONLY) --- */}
            <div style={signatureStyle}>
                <p style={{ marginTop: '50px', fontSize: '12px' }}>
                    Catatan: Laporan ini dicetak pada {new Date().toLocaleDateString('id-ID')} pukul {new Date().toLocaleTimeString('id-ID')}
                </p>
                <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-around', fontSize: '12px' }}>
                    <div style={{ textAlign: 'center' }}>
                        <p>Diketahui,</p>
                        <p style={{ marginTop: '40px' }}>Kepala Sekolah</p>
                        <p>( _________________ )</p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <p>Disusun oleh,</p>
                        <p style={{ marginTop: '40px' }}>Petugas Inventaris</p>
                        <p>( _________________ )</p>
                    </div>
                </div>
            </div>

            {/* --- PRINT CSS --- */}
            <style>
                {`
                    @media print {
                        .no-print {
                            display: none !important;
                        }
                        body {
                            margin: 0;
                            padding: 10mm;
                        }
                        @page {
                            size: A4;
                            margin: 15mm;
                        }
                    }
                `}
            </style>
        </div>
    );
};

// STYLING
const containerStyle = {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '30px'
};

const headerStyle = {
    marginBottom: '25px',
    paddingBottom: '15px',
    borderBottom: '2px solid #ecf0f1'
};

const btnPrintStyle = {
    backgroundColor: '#2980b9',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    transition: '0.3s'
};

const summaryGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '15px',
    marginBottom: '25px'
};

const statCardStyle = {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
};

const statNumberStyle = {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#2c3e50',
    margin: '0 0 5px 0'
};

const statLabelStyle = {
    fontSize: '12px',
    color: '#7f8c8d',
    textAlign: 'center'
};

const filterStyle = {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    flexWrap: 'wrap'
};

const filterBtnStyle = {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '12px',
    transition: '0.3s',
    color: '#2c3e50'
};

const kopertStyle = {
    display: 'none',
    marginBottom: '30px'
};

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '15px'
};

const theadStyle = {
    backgroundColor: '#2980b9',
    color: 'white'
};

const thStyle = {
    padding: '12px',
    textAlign: 'left',
    fontWeight: 'bold',
    fontSize: '13px',
    borderBottom: '2px solid #2c3e50'
};

const tbodyRowStyle = {
    borderBottom: '1px solid #ecf0f1'
};

const tdStyle = {
    padding: '12px',
    fontSize: '13px'
};

const signatureStyle = {
    display: 'none',
    marginTop: '40px'
};

export default Laporan;