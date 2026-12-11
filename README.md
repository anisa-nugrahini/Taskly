# Taskly - Pengelola Tugas Pribadi

Taskly adalah aplikasi berbasis web yang dirancang untuk membantu pengguna mengelola tugas dan catatan pribadi dalam satu tempat. Aplikasi ini menyediakan fitur pengelolaan tugas, kalender, dan catatan agar aktivitas sehari-hari dapat diatur dengan lebih mudah dan terstruktur.

## Preview Aplikasi

Berikut beberapa tampilan dari aplikasi Taskly:

**Beranda**

![Tampilan Beranda Taskly](screenshots/beranda_taskly.png)

**Tugas Saya**

![Tampilan Tugas Saya Taskly](screenshots/tugas saya_taskly.png)

**Kalender**

![Tampilan Kalender Taskly](screenshots/kalender_taskly.png)

## Fitur

- **Dashboard:** Menampilkan ringkasan tugas dan progres penyelesaian.
- **Manajemen Tugas:** Menambahkan, melihat, mengedit, dan menghapus tugas.
- **Kategori dan Prioritas:** Mengelompokkan tugas berdasarkan kategori dan tingkat prioritas.
- **Status Tugas:** Mengatur status tugas menjadi Belum Dikerjakan, Sedang Dikerjakan, atau Selesai.
- **Kalender:** Menampilkan tugas berdasarkan tanggal.
- **Catatan:** Menambahkan, mengedit, dan menghapus catatan berdasarkan tanggal.
- **Penyimpanan Database:** Menyimpan data tugas dan catatan menggunakan PostgreSQL.

## Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| HTML | Membuat struktur halaman web |
| CSS | Mengatur tampilan dan desain aplikasi |
| JavaScript | Mengatur interaksi dan fungsi aplikasi |
| Node.js | Menjalankan backend |
| Express.js | Membuat REST API |
| PostgreSQL | Menyimpan data aplikasi |
| Prisma ORM | Menghubungkan backend dengan database |

## Struktur Folder

```text
Taskly/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── app.js
│   │   └── lib/
│   │       └── prisma.js
│   ├── package.json
│   ├── package-lock.json
│   └── prisma.config.ts
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── index.html
│
├── screenshots/
│   ├── dashboard.png
│   ├── tasks.png
│   └── calendar.png
│
└── README.md
```

## Instalasi dan Menjalankan Aplikasi

### 1. Clone Repository

```bash
git clone https://github.com/anisa-nugrahini/Taskly.git
```

### 2. Masuk ke Folder Backend

```bash
cd Taskly/backend
```

### 3. Instal Dependencies

```bash
npm install
```

### 4. Konfigurasi Database

Buat database PostgreSQL dengan nama:

```text
taskly_db
```

Buat file `.env` di dalam folder `backend`, kemudian isi konfigurasi koneksi database sesuai pengaturan PostgreSQL milikmu.

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/taskly_db"
```

Ganti `USER` dan `PASSWORD` sesuai konfigurasi PostgreSQL yang digunakan.

### 5. Jalankan Migrasi Database

```bash
npx prisma migrate deploy
```

### 6. Jalankan Backend

```bash
npm run dev
```

Backend berjalan pada:

```text
http://localhost:3000
```

### 7. Jalankan Frontend

Buka folder `frontend`, kemudian jalankan file `index.html` melalui browser atau menggunakan ekstensi Live Server di Visual Studio Code.

Pastikan backend dan PostgreSQL tetap berjalan agar fitur aplikasi dapat terhubung dengan database.

## API Endpoint

Taskly menyediakan REST API untuk mengelola data tugas dan catatan.

### Tasks

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/tasks` | Mengambil seluruh tugas |
| POST | `/api/tasks` | Menambahkan tugas |
| PUT | `/api/tasks/:id` | Mengubah tugas |
| DELETE | `/api/tasks/:id` | Menghapus tugas |

### Notes

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/notes` | Mengambil seluruh catatan |
| POST | `/api/notes` | Menambahkan catatan |
| PUT | `/api/notes/:id` | Mengubah catatan |
| DELETE | `/api/notes/:id` | Menghapus catatan |

## Catatan

- File `.env` tidak disertakan dalam repository untuk menjaga keamanan informasi koneksi database.
- Folder `node_modules` tidak disertakan karena dapat dibuat kembali dengan menjalankan `npm install`.
- Aplikasi membutuhkan PostgreSQL dan backend yang aktif agar fitur pengelolaan data dapat digunakan.

---

**Taskly** - Organize your tasks, manage your time, and stay productive.
