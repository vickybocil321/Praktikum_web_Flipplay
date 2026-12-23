# FlipPlay Modul 6 — Catatan Progres & Diskusi

## Kondisi Awal Project (Hasil Inspeksi)
- **Backend**: Laravel 12, JWT (`php-open-source-saver/jwt-auth`), guard `api`, MySQL (`flipplay_modul5`).
- **Tes Baseline**: `php artisan test` lolos 6/6 test (36 assertions).
- **Perbaikan Setup**:
  - `config/cors.php`: `allowed_origins` dibatasi ke `['http://127.0.0.1:5500', 'http://localhost:5500']` + `php artisan config:clear`.
  - `public/storage`: folder salinan kosong dihapus, symlink dibuat via `php artisan storage:link`.
  - `UserSeeder`: ditambahkan untuk akun demo `user@flipplay.test` / `password123` dan dipanggil dari `DatabaseSeeder.php`.

## Status Pengerjaan Bertahap
- [x] **Tahap (a)**: Inspeksi project + Rencana desain singkat (5 warna hex, font `Plus Jakarta Sans`, sketsa layout rak poster 2:3 & Creator Studio 2 kolom) — disetujui user.
- [x] **Tahap (b)**: Setup `storage:link`, batasi CORS, buat `frontend/css/style.css`, `frontend/js/config.js`, `frontend/js/api.js` (`apiFetch`), `frontend/js/auth.js`, `frontend/login.html`, `frontend/register.html`.
- [x] **Tahap (c)**: `frontend/index.html` + `frontend/js/catalog.js` (katalog poster 2:3, pencarian `?search=`, menu berbasis role, fallback poster kosong, state loading/kosong/error).
- [x] **Tahap (d)**: `frontend/creator-studio.html` + `frontend/js/creator-studio.js` (route guard sebelum konten tampil, daftar padat + form `FormData` & `_method=PATCH`, konfirmasi hapus via `<dialog>`).
- [x] **Tahap (e)**: Penanganan error terpusat & keamanan (401 redirect ke `login.html` dengan pesan `"Sesi berakhir. Silakan login kembali."`, 403 tampil pesan tanpa crash, 422 per field, anti-XSS via `textContent`/`createElement`).
- [x] **Tahap (f)**: Dokumentasi (`README.md`, `.env.example`, `API.md`, `FlipPlay_Modul6.postman_collection.json`), `UserSeeder`, serta `php artisan test`.
