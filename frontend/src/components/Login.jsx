import React, { useState } from 'react';
import axios from 'axios';
import './Login.css';

const Login = () => {
  const API = 'http://localhost:3000'; // Pastikan ini sesuai port backend kamu

  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // 1. Ambil dan bersihkan input
    const username = String(formData.username).trim();
    const password = String(formData.password).trim();

    try {
      // Debug: tampilkan endpoint & payload di console agar bisa dicek di browser
      console.log('🔐 Login request =>', { url: `${API}/api/auth/login`, username });

      // 2. Panggil API Login
      const res = await axios.post(
        `${API}/api/auth/login`,
        { username, password },
        { headers: { 'Content-Type': 'application/json' } }
      );

      console.log('✅ Login response:', res.data);

      // 3. Simpan data ke localStorage jika berhasil
      if (res.data && res.data.token && res.data.user) {
        // Normalize role to lowercase for consistency
        const roleNormalized = (res.data.user.role || 'peminjam').toLowerCase();
        
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('role', roleNormalized);
        localStorage.setItem('id_user', res.data.user.id || '');
        localStorage.setItem('nama', res.data.user.nama || 'User');
        localStorage.setItem('username', res.data.user.username || username);
        localStorage.setItem('user', JSON.stringify(res.data.user));

        alert("✅ Selamat Datang " + res.data.user.nama + " (" + roleNormalized.toUpperCase() + ")");
        
        // Gunakan replace agar user tidak bisa "Back" ke halaman login
        window.location.replace('/dashboard'); 
      }
    } catch (err) {
      console.error('Login Error full:', err);
      console.error('Login Error response:', err.response);
      console.error('Login Error request:', err.request);

      // Ambil pesan error dari backend jika ada
      const pesanError = err.response?.data?.error || err.response?.data?.message || 'Gagal terhubung ke server';
      setError(pesanError);
      alert("Login Gagal: " + pesanError + "\n(cek Console -> Network untuk detail)");
    } finally {
      setLoading(false);
    }
  };

  // SVG Logo Placeholder (bisa diganti dengan gambar png/jpg)
  const logoSVG = `
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="80" height="80" rx="12" fill="#1a5f3f" opacity="0.1"/>
      <path d="M40 15L55 30V60C55 65.5228 50.5228 70 45 70H35C29.4772 70 25 65.5228 25 60V30L40 15Z" fill="#1a5f3f" stroke="#1a5f3f" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="40" cy="45" r="6" fill="#ffffff"/>
      <path d="M35 55H45" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <div className="login-header">
          <div className="logo-container">
            <div className="logo" dangerouslySetInnerHTML={{ __html: logoSVG }} />
          </div>
          <h2 className="login-title">🏕️ Sudut Alam Adventure</h2>
          <p className="login-subtitle">Sistem Peminjaman Alat Petualangan</p>
          <p className="login-subtitle-small">Kelola pinjaman alat adventure dengan mudah</p>
        </div>

        {error && (
          <div className="error-message" style={{ color: 'white', backgroundColor: '#e74c3c', padding: '10px', borderRadius: '5px', marginBottom: '15px', textAlign: 'center' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              className="login-input"
              placeholder="Masukkan username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              className="login-input"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Memverifikasi...' : 'Masuk Sekarang'}
          </button>
        </form>

        <div className="login-footer">
          <p>&copy; 2026 🏕️ Sudut Alam Adventure - Sistem Peminjaman Alat</p>
        </div>
      </div>
    </div>
  );
};

export default Login;