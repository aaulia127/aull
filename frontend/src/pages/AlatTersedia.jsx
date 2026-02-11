import { useEffect, useState } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';

export default function AlatTersedia() {
    const [alat, setAlat] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("");

    useEffect(() => {
        fetchAlat();
    }, []);

    const fetchAlat = async () => {
        try {
            setLoading(true);
            const res = await api.get('/alat');
            setAlat(res.data);
        } catch (err) {
            console.error("Gagal memuat alat:", err);
        } finally {
            setLoading(false);
        }
    };

    const filteredAlat = alat.filter(a => 
        !filter || 
        a.nama_alat?.toLowerCase().includes(filter.toLowerCase()) ||
        a.nama_kategori?.toLowerCase().includes(filter.toLowerCase())
    );

    // Format Rupiah
    const formatRupiah = (amount) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    return (
        <div style={{ display: 'flex', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
            <Sidebar />
            <div style={{ marginLeft: '260px', padding: '30px', width: 'calc(100% - 260px)' }}>
                <h2 style={{ color: '#2c3e50', marginBottom: '5px' }}>🛠️ Daftar Alat Tersedia</h2>
                <p style={{ color: '#7f8c8d', marginBottom: '25px' }}>
                    Lihat semua alat petualangan yang bisa dipinjam dan stok ketersediaan
                </p>

                {/* SEARCH & FILTER */}
                <div style={cardStyle}>
                    <input
                        type="text"
                        placeholder="🔍 Cari nama alat atau kategori..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        style={{...searchStyle, width: '100%'}}
                    />
                </div>

                {/* DISPLAY CARDS */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '50px', color: '#7f8c8d' }}>
                        ⏳ Memuat data alat...
                    </div>
                ) : filteredAlat.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginTop: '20px' }}>
                        {filteredAlat.map((item) => (
                            <div key={item.id_alat} style={alatCardStyle}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ margin: '0 0 5px 0', color: '#1a5f3f', fontSize: '1.1rem', fontWeight: '700' }}>
                                            🏕️ {item.nama_alat}
                                        </h3>
                                        <p style={{ margin: '0', color: '#7f8c8d', fontSize: '0.85rem' }}>
                                            📁 {item.nama_kategori || 'Tidak ada kategori'}
                                        </p>
                                    </div>
                                </div>

                                {item.deskripsi && (
                                    <p style={{ margin: '10px 0', color: '#555', fontSize: '0.9rem', lineHeight: '1.4' }}>
                                        {item.deskripsi}
                                    </p>
                                )}

                                {/* HARGA SECTION */}
                                {item.harga && (
                                    <div style={{ 
                                        margin: '12px 0', 
                                        padding: '12px 15px', 
                                        backgroundColor: '#f0fdf4', 
                                        borderLeft: '4px solid #15803d',
                                        borderRadius: '6px'
                                    }}>
                                        <p style={{ margin: '0 0 5px 0', color: '#7f8c8d', fontSize: '0.8rem', fontWeight: '600' }}>
                                            💰 HARGA SEWA
                                        </p>
                                        <p style={{ margin: 0, color: '#15803d', fontSize: '1.3rem', fontWeight: 'bold' }}>
                                            {formatRupiah(item.harga)}
                                        </p>
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '15px', marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #ecf0f1', flexWrap: 'wrap' }}>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ margin: '0 0 5px 0', color: '#7f8c8d', fontSize: '0.8rem', fontWeight: '600' }}>
                                            STOK
                                        </p>
                                        <div style={{
                                            ...stokBadge,
                                            backgroundColor: item.stok > 0 ? '#dcfce7' : '#fee2e2',
                                            color: item.stok > 0 ? '#15803d' : '#7f1d1d'
                                        }}>
                                            {item.stok} unit
                                        </div>
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ margin: '0 0 5px 0', color: '#7f8c8d', fontSize: '0.8rem', fontWeight: '600' }}>
                                            LOKASI
                                        </p>
                                        <p style={{ margin: 0, fontWeight: '600', color: '#2c3e50', fontSize: '0.9rem' }}>
                                            📍 {item.lokasi || '-'}
                                        </p>
                                    </div>
                                </div>

                                {item.stok > 0 ? (
                                    <p style={{ margin: '12px 0 0 0', fontSize: '0.85rem', color: '#15803d', fontWeight: '600', textAlign: 'center' }}>
                                        ✅ Tersedia untuk dipinjam
                                    </p>
                                ) : (
                                    <p style={{ margin: '12px 0 0 0', fontSize: '0.85rem', color: '#7f1d1d', fontWeight: '600', textAlign: 'center' }}>
                                        ❌ Tidak tersedia saat ini
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '50px', color: '#7f8c8d', backgroundColor: 'white', borderRadius: '15px', marginTop: '20px' }}>
                        📭 Tidak ada alat yang ditemukan
                    </div>
                )}
            </div>
        </div>
    );
}

// STYLING
const cardStyle = {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '15px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    marginBottom: '20px'
};

const searchStyle = {
    padding: '12px 15px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none'
};

const alatCardStyle = {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    border: '1px solid #ecf0f1',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    '&:hover': {
        boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
        transform: 'translateY(-2px)'
    }
};

const stokBadge = {
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: '600',
    textAlign: 'center',
    display: 'inline-block',
    width: '100%',
    boxSizing: 'border-box'
};
