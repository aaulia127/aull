import axios from "axios";

const api = axios.create({
  // Pastikan port 3000 sesuai dengan port BACKEND kamu
  baseURL: 'http://localhost:3000/api',
  headers: {
    "Content-Type": "application/json", // Memberitahu server kita kirim data JSON
    "Accept": "application/json",
  },
});

// --- 1. REQUEST INTERCEPTOR (Token Otomatis) ---
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- 2. RESPONSE INTERCEPTOR (Penanganan Error Global) ---
api.interceptors.response.use(
  (response) => response, // Jika sukses, langsung kembalikan respon
  (error) => {
    // Jika server merespon dengan error 401 (Token tidak valid/habis)
    if (error.response && error.response.status === 401) {
      alert("Sesi Anda telah berakhir, silakan login kembali.");
      localStorage.removeItem('token'); // Hapus token yang basi
      window.location.href = "/login"; // Tendang ke halaman login
    }
    return Promise.reject(error);
  }
);

export default api;