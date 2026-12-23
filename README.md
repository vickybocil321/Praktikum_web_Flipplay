# FlipPlay — Demo Modul 6 (Integrasi Frontend, Dokumentasi & Deployment)

FlipPlay adalah aplikasi katalog tontonan (anime, film, series, dan media) yang terdiri dari REST API Laravel 12 berbasis autentikasi JWT serta frontend HTML, CSS, dan JavaScript murni. Pengguna dengan peran `user` dapat melihat katalog, sedangkan pengguna dengan peran `creator` dapat mengelola konten dan mengunggah poster melalui Creator Studio.

## Teknologi yang Digunakan

- **Backend**: PHP 8.2+, Laravel 12, `php-open-source-saver/jwt-auth`, MySQL
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (Fetch API + FormData)
- **Pengujian & Dokumentasi**: PHPUnit (`php artisan test`), Postman Collection, Markdown (`API.md`)

## Cara Instalasi

1. Clone atau ekstrak repository project, lalu masuk ke folder project.
2. Install dependency backend:
   ```bash
   composer install
   ```
3. Salin file konfigurasi environment dan sesuaikan konfigurasi database MySQL:
   ```bash
   cp .env.example .env
   ```
4. Generate application key dan JWT secret:
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```
5. Jalankan migrasi dan seeder database:
   ```bash
   php artisan migrate --seed
   ```
6. Buat symbolic link untuk akses file upload di `public/storage`:
   ```bash
   php artisan storage:link
   ```

## Cara Menjalankan

### 1. Menjalankan Backend (Laravel API)
```bash
php artisan serve
```
Backend berjalan di `http://127.0.0.1:8000` (API di `http://127.0.0.1:8000/api`).

### 2. Menjalankan Frontend
Buka folder `frontend/` menggunakan server statis pada port `5500` agar sesuai dengan konfigurasi CORS di `config/cors.php` (`http://127.0.0.1:5500` dan `http://localhost:5500`):
- **VS Code Live Server**: Klik kanan `frontend/index.html` → *Open with Live Server* (pastikan berjalan di port `5500`).
- **Atau via Python**:
  ```bash
  cd frontend
  python -m http.server 5500
  ```
Lalu buka `http://127.0.0.1:5500/index.html` di browser.

> Jika alamat API backend berbeda, ubah `API_BASE_URL` di `frontend/js/config.js`.

## Struktur Folder

```text
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/   # AuthController, MediaController, ViewerController
│   │   ├── Middleware/        # CheckRole (RBAC role:creator)
│   │   ├── Requests/          # FormRequest validasi & pesan error
│   │   └── Resources/         # MediaResource (thumbnail_url), ViewerResource
│   └── Models/                # User, Media, Viewer
├── config/
│   └── cors.php               # Pembatasan allowed_origins frontend lokal
├── database/
│   └── seeders/               # DatabaseSeeder, CreatorSeeder, UserSeeder
├── frontend/
│   ├── css/style.css          # Styling etalase poster & Creator Studio
│   ├── js/
│   │   ├── config.js          # Satu-satunya lokasi API_BASE_URL
│   │   ├── api.js             # Pembungkus terpusat apiFetch & helper error field
│   │   ├── auth.js            # Login, register, logout, role menu, route guard
│   │   ├── catalog.js         # Render katalog poster & pencarian
│   │   └── creator-studio.js  # CRUD media, FormData upload, dialog konfirmasi
│   ├── index.html             # Halaman katalog utama
│   ├── login.html             # Halaman masuk
│   ├── register.html          # Halaman pendaftaran akun
│   └── creator-studio.html    # Halaman pengelolaan konten khusus creator
├── routes/api.php             # Definisi seluruh endpoint API
├── API.md                     # Dokumentasi lengkap seluruh endpoint
├── FlipPlay_Modul6.postman_collection.json
└── .env.example
```

## Akun Demo

Jalankan `php artisan migrate --seed` (atau `php artisan db:seed`) untuk memastikan kedua akun berikut tersedia:

| Peran | Email | Password |
| :--- | :--- | :--- |
| `creator` | `creator@flipplay.test` | `password123` |
| `user` | `user@flipplay.test` | `password123` |
