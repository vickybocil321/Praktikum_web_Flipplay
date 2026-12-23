# Dokumentasi Endpoint API FlipPlay

Base URL lokal: `http://127.0.0.1:8000/api`  
Header umum: `Accept: application/json`  
Untuk endpoint dengan **Auth = Ya (Bearer)**, sertakan header:
`Authorization: Bearer <token>`

## Daftar Seluruh Endpoint

| Method | Endpoint | Auth | Role | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Tidak | Publik | Mendaftarkan akun baru dengan peran default `user` (`name`, `email`, `password` min. 8 karakter). Tidak mengembalikan token. |
| `POST` | `/api/auth/login` | Tidak | Publik | Login dengan `email` dan `password`. Mengembalikan `message`, `user` (termasuk `role`), dan `token` JWT. |
| `GET` | `/api/auth/me` | Ya (Bearer) | Semua (`user`, `creator`) | Mengembalikan profil pengguna yang sedang login. |
| `POST` | `/api/auth/logout` | Ya (Bearer) | Semua (`user`, `creator`) | Mengakhiri sesi dan memasukkan token JWT ke daftar blacklist. |
| `GET` | `/api/media` | Tidak | Publik | Menampilkan daftar media (mendukung query `?search=` atau `?title=`). Respons dibungkus `data`. |
| `GET` | `/api/media/{media}` | Tidak | Publik | Menampilkan detail satu media beserta daftar `viewers`. Respons dibungkus `data`. |
| `GET` | `/api/creator-studio/media` | Ya (Bearer) | `creator` | Menampilkan daftar media di Creator Studio. |
| `POST` | `/api/creator-studio/media` | Ya (Bearer) | `creator` | Menambahkan media baru (mendukung upload file `thumbnail` via `multipart/form-data`). |
| `GET` | `/api/creator-studio/media/{media}` | Ya (Bearer) | `creator` | Menampilkan detail satu media di Creator Studio. |
| `PUT` / `PATCH` | `/api/creator-studio/media/{media}` | Ya (Bearer) | `creator` | Mengubah data media. Untuk upload file `thumbnail`, kirim sebagai `POST` dengan `FormData` berisi `_method=PATCH`. |
| `DELETE` | `/api/creator-studio/media/{media}` | Ya (Bearer) | `creator` | Menghapus media beserta file thumbnail-nya dari storage. |
| `GET` | `/api/viewers` | Ya (Bearer) | Semua (`user`, `creator`) | Menampilkan daftar viewer beserta watchlist. |
| `POST` | `/api/viewers` | Ya (Bearer) | Semua (`user`, `creator`) | Membuat data viewer baru. |
| `GET` | `/api/viewers/{viewer}` | Ya (Bearer) | Semua (`user`, `creator`) | Menampilkan detail satu viewer beserta watchlist. |
| `GET` | `/api/viewers/{viewer}/watchlist` | Ya (Bearer) | Semua (`user`, `creator`) | Menampilkan daftar watchlist milik viewer tertentu. |
| `POST` | `/api/viewers/{viewer}/watchlist` | Ya (Bearer) | Semua (`user`, `creator`) | Menambahkan media ke watchlist viewer (`media_id`). |
| `DELETE` | `/api/viewers/{viewer}/watchlist/{media}` | Ya (Bearer) | Semua (`user`, `creator`) | Menghapus media dari watchlist viewer. |

## Ringkasan Field Media (`StoreMediaRequest` & `UpdateMediaRequest`)

| Field | Aturan Create (`POST`) | Aturan Update (`PATCH`) | Keterangan |
| :--- | :--- | :--- | :--- |
| `title` | Wajib, string, maks 255, unik | Opsional (`sometimes`), unik kecuali ID sendiri | Judul media |
| `type` | Wajib (`anime`, `media`, `movie`, `series`) | Opsional (`sometimes`), enum sama | Jenis konten |
| `release_year` | Wajib, integer `1900`–`2100` | Opsional (`sometimes`), integer `1900`–`2100` | Tahun rilis |
| `episode_count` | Opsional, nullable, integer min `1` | Opsional, nullable, integer min `1` | Jumlah episode |
| `genre` | Opsional, nullable, string maks `100` | Opsional, nullable, string maks `100` | Genre |
| `thumbnail` | Opsional, gambar (`jpg,jpeg,png,webp`), maks `10240` KB | Opsional, gambar (`jpg,jpeg,png,webp`), maks `10240` KB | URL hasil ada di `thumbnail_url` |

## Kode Status Umum

- `200 OK` / `201 Created`: Permintaan berhasil.
- `401 Unauthorized`: Token tidak ada, tidak valid, atau sudah kedaluwarsa/logout.
- `403 Forbidden`: Pengguna terautentikasi tetapi tidak memiliki role yang sesuai (`role:creator`).
- `404 Not Found`: Data media/viewer tidak ditemukan.
- `422 Unprocessable Content`: Validasi input gagal; detail error per field dikembalikan di properti `errors`.

