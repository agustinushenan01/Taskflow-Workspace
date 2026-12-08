# Sistem Manajemen Proyek & Pelacakan Tugas
# TaskFlow (Mirip Trello Sederhana)

## About Project
TaskFlow adalah aplikasi manajemen proyek dan pelacakan tugas berbasis kolaborasi tim yang terinspirasi dari Trello sederhana. Aplikasi ini dibangun dengan arsitektur monolitik modern (**1 Repository** untuk *Frontend* dan *Backend*) menggunakan **Laravel** dan **React**, sehingga memudahkan pengembangan, manajemen *state*, serta *deployment* tanpa perlu mengelola dua repositori terpisah.

Aplikasi ini membantu tim mengatur ruang kerja atau proyek, menentukan tenggat waktu (*deadline*), memantau prioritas serta status pekerjaan (`To Do`, `In Progress`, `Done`), menugaskan anggota tim, mencatat progres melalui komentar tugas, serta bergabung ke proyek menggunakan sistem undangan langsung (email/username) maupun kode undangan (mirip Google Classroom).

## Features (MVP)
- **CRUD 1 (Manajemen Workspace/Proyek):** Membuat proyek baru, mengatur deskripsi, mengedit/menghapus proyek, dan menentukan tenggat waktu (*deadline*).
- **CRUD 2 (Daftar Tugas / Tasks):** Menambah tugas ke dalam proyek, mengatur prioritas, mengedit/menghapus tugas, dan mengubah status (`To Do`, `In Progress`, `Done`).
- **CRUD 3 (Tim & Komentar):** Mengelola anggota yang ditugaskan pada proyek serta menambah/mengelola catatan progres (komentar) di setiap tugas.
- **Sistem Undang Langsung (By Email / Username):** Mengirim undangan bergabung ke proyek secara langsung menggunakan alamat email atau username pengguna.
- **Sistem Kode Undangan / Join Code (Mirip Google Classroom):** Bergabung ke proyek menggunakan kode undangan unik yang dapat dibuat atau direset oleh pemilik/admin proyek.
- **Autentikasi Terintegrasi (Laravel Breeze/Jetstream):** Login, Register, dan manajemen sesi pengguna langsung dari ekosistem Laravel.

*(Fitur Opsional)*
- Profile pengguna
- Notifikasi status tugas dan undangan masuk
- Filter dan pencarian tugas berdasarkan prioritas atau status

### Member / Anggota Proyek
- Login dan Register
- Membuat proyek baru dan menjadi pemilik/admin proyek tersebut
- Bergabung ke proyek melalui undangan langsung (email/username) atau kode undangan (*join code*)
- Membuat, melihat, mengedit, dan menghapus tugas di dalam proyek
- Mengubah prioritas dan status tugas (`To Do`, `In Progress`, `Done`)
- Menambahkan dan mengelola catatan progres (komentar) pada tugas

### Project Owner / Admin Proyek
- Mengelola detail proyek (nama, deskripsi, *deadline*) dan anggota tim proyek
- Mengirim undangan langsung (*by email / username*) serta mengelola status undangan
- Mengaktifkan, melihat, atau mereset kode undangan (*join code*) proyek

## Tech Stacks & Arsitektur (Single Repository)
Aplikasi ini menggabungkan *Backend* dan *Frontend* dalam satu repositori tunggal:
- **Backend Framework:** Laravel (PHP 8.2+)
- **Frontend Framework:** React + Tailwind CSS (terintegrasi melalui **Inertia.js** dan **Laravel Vite** sehingga tidak perlu membuat REST API terpisah untuk *frontend*)
- **Database:** MySQL / PostgreSQL (menggunakan Eloquent ORM & Laravel Migrations)
- **Autentikasi:** Laravel Breeze (React Stack)
- **Tools & Environment:** Composer, Node.js, VS Code / Cursor, Git Bash, GitHub

## Struktur Repositori (Single Repo)
```text
taskflow-app/
├── app/                  # Models, Controllers, Policies (Backend Logic)
├── database/             # Migrations & Seeders
├── resources/
│   ├── js/               # Komponen React, Pages, Layouts (Frontend)
│   └── views/            # Root Blade Template
├── routes/
│   └── web.php           # Routing terpadu Laravel + Inertia
├── public/               # Aset publik & gambar
├── composer.json         # Dependensi PHP / Laravel
└── package.json          # Dependensi Node / React / Tailwind
```

## Live App Demo
[Link demo app](https://taskflow-project-demo.vercel.app/) *(Catatan: Untuk Laravel monolith, deployment disarankan menggunakan Laravel Forge, VPS, Railway, atau Render)*

## Setup & Alur Penggunaan
1. **Instalasi Lokal:** *Clone* satu repositori ini, jalankan `composer install` dan `npm install`, atur file `.env` untuk koneksi database, jalankan `php artisan migrate`, lalu jalankan `composer run dev` (atau `php artisan serve` + `npm run dev`).
2. **Alur Pengguna:** Pada halaman awal, pengguna dapat melakukan login atau mendaftar akun baru. Setelah berhasil login, pengguna masuk ke dashboard proyek untuk membuat proyek baru (lengkap dengan deskripsi dan *deadline*) atau bergabung ke proyek yang sudah ada melalui undangan langsung (email/username) maupun memasukkan kode undangan (*join code*). Di dalam sebuah proyek, pengguna dapat mengelola daftar tugas dengan mengatur prioritas dan memindahkan statusnya (`To Do`, `In Progress`, `Done`), melihat anggota tim yang terlibat, serta menuliskan catatan progres pada komentar setiap tugas.

**_Tampilan Website nya:_**
![Dashboard Proyek](./public/Dashboard.png)