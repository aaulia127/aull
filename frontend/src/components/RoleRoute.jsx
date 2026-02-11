import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const RoleRoute = ({ allowedRoles }) => {
    // 1. Ambil data user dari localStorage (biasanya disimpan saat login)
    const user = JSON.parse(localStorage.getItem('user')); 
    const token = localStorage.getItem('token');

    // 2. Cek apakah user sudah login
    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // 3. Cek apakah role user ada di dalam daftar role yang diizinkan
    // Gunakan .toLowerCase() untuk menghindari error perbedaan huruf besar/kecil
    const userRole = user.role.toLowerCase();
    const isAuthorized = allowedRoles.map(r => r.toLowerCase()).includes(userRole);

    if (!isAuthorized) {
        // Jika login tapi role tidak sesuai, lempar ke dashboard utama atau page 403
        return <Navigate to="/unauthorized" replace />;
    }

    // 4. Jika semua oke, tampilkan halaman yang dituju (Outlet)
    return <Outlet />;
};

export default RoleRoute;