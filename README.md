# QR Review Manager — Phase 1

Fondasi multi-tenant: registrasi, login, onboarding organisasi, dashboard dasar, dan skema Supabase dengan RLS.

## 1. Prasyarat
- Node.js 20.9+
- Akun Supabase
- Domain sendiri (bisa disambungkan setelah deploy)

## 2. Instalasi
```bash
npm install
cp .env.example .env.local
```
Isi `.env.local` dengan Project URL dan publishable/anon key dari Supabase.

## 3. Siapkan database
1. Buat project di Supabase.
2. Buka SQL Editor.
3. Jalankan seluruh isi `supabase/migrations/001_initial_schema.sql`.
4. Untuk tahap awal, aktifkan email/password di Authentication > Providers.
5. Atur URL redirect/ Site URL sesuai domain saat deployment.

## 4. Jalankan lokal
```bash
npm run dev
```
Buka http://localhost:3000, daftar akun, lalu buat organisasi.

## 5. Deploy
- Push repository ke GitHub.
- Import repository di Vercel.
- Tambahkan `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `NEXT_PUBLIC_APP_URL` pada Environment Variables.
- Tambahkan domain sendiri di Vercel dan sesuaikan Site URL serta redirect URLs di Supabase.

## Keamanan
- Jangan pernah mengekspos `service_role` key di frontend.
- Jangan menonaktifkan RLS.
- Tahap berikutnya harus membuat proses undangan anggota dan pemeriksaan role.
- Endpoint redirect publik QR akan dibuat terpisah dengan validasi tujuan dan pembatasan akses; jangan membuka tabel QR untuk anon.

## Cakupan tahap 1
- Registrasi pelanggan
- Login/logout
- Pembuatan organisasi pelanggan
- Dashboard dasar
- Isolasi data antar organisasi dengan RLS

Belum termasuk generator QR massal, aktivasi QR, redirect publik, dan ekspor PDF. Itu masuk tahap berikutnya.
