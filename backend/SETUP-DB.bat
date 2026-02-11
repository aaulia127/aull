@echo off
chcp 65001 > nul
color 0A
cls

echo ============================================
echo      SETUP DATABASE - APLIKASI PEMINJAMAN
echo ============================================
echo.

cd /d "D:\UKK_SM_AUL\frontend\public\Aplikasi Peminjaman Alat Ayul\backend"

echo ⏳ Sedang membuat database dan tabel...
echo.

node init-db.js

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================
    echo     ✅ DATABASE SETUP BERHASIL!
    echo ============================================
    echo.
    timeout /t 3
) else (
    echo.
    echo ❌ ADA ERROR! Cek console untuk detail
    echo.
    pause
    exit /b 1
)
