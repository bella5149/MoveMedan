# MoveMedan — Platform Edukasi Digital & Mobilitas Berkelanjutan Kota Medan

**MoveMedan** adalah platform aplikasi web edukasi interaktif berbasis gamifikasi yang dirancang untuk meningkatkan literasi masyarakat Kota Medan mengenai transportasi umum (seperti Trans Metro Deli / Bus Listrik Medan), membandingkan jejak emisi karbon antarmoda perjalanan, serta mendorong kebiasaan mobilitas perkotaan yang lebih hijau dan berkelanjutan.

---

## Latar Belakang & Tujuan

Kota Medan sebagai pusat aktivitas ekonomi di Sumatera Utara menghadapi tantangan kemacetan lalu lintas dan tingginya ketergantungan pada kendaraan pribadi yang berdampak pada peningkatan emisi gas rumah kaca dan kualitas udara perkotaan. Di sisi lain, pemanfaatan transportasi umum masih terkendala oleh terbatasnya informasi praktis mengenai koridor rute, titik halte, tata cara naik, maupun manfaat lingkungannya.

**MoveMedan** hadir untuk menjembatani kesenjangan tersebut melalui empat pilar utama:
1. **Mobility Learning Center (Pusat Belajar):** Materi edukasi ringkas mengenai transportasi umum, etika berkendara, panduan perjalanan, dan kuis interaktif.
2. **Informasi Koridor Rute & Halte:** Direktori koridor layanan dan titik halte lengkap dengan pencarian, filter status data, serta informasi sumber untuk transparansi data.
3. **Carbon Footprint Calculator (Kalkulator Karbon):** Simulasi estimasi perbandingan emisi $\text{CO}_2\text{e}$ bulanan berdasarkan jarak tempuh, frekuensi perjalanan, dan pilihan moda transportasi.
4. **Gamification, Mobility Challenge & Admin Verification:** Tantangan mobilitas harian/mingguan/bulanan berbasis unggah bukti perjalanan (foto & lokasi GPS), sistem poin (*Eco Points*), lencana (*badges*), jenjang level (*Pemula Hijau*, *Penjelajah Hijau*, *Pahlawan Hijau*), serta panel administrator untuk verifikasi perjalanan dan pengelolaan data.

---

## Fitur Utama

### Antarmuka Pengguna (Publik & Terautentikasi)
- **Beranda & Edukasi Lingkungan:** Ringkasan dampak kemacetan, statistik pembelajaran, dan ajakan beralih ke transportasi publik.
- **Pusat Belajar & Kuis Tervalidasi Server:** Pembelajaran bertahap dengan kuis; kunci jawaban divalidasi di sisi server (`/api/move`) untuk menjaga integritas poin.
- **Rute & Halte:** Pencarian koridor, daftar halte per rute, dan status transparansi data.
- **Kalkulator Jejak Karbon:** Perbandingan emisi antara Mobil, Sepeda Motor, Bus, Sepeda, dan Jalan Kaki beserta rincian rumus perhitungannya.
- **Tantangan Mobilitas & Bukti Perjalanan:** Pendaftaran tantangan, pencatatan hari perjalanan, dan unggah bukti foto serta koordinat lokasi (`ChallengeProofForm`) untuk ditinjau admin.
- **Profil & Pencapaian:** Pelacakan *Eco Points*, progres level, koleksi lencana, serta riwayat aktivitas akun.
- **Autentikasi & Verifikasi Email:** Pendaftaran akun, masuk/keluar, callback OAuth/verifikasi (`/auth/callback`, `/verifikasi-email`), serta pembatasan akses agar akun administrator tidak dapat mengikuti kuis/tantangan pengguna.

### Dashboard Administrator (`/admin`)
- **Ringkasan Statistik & Grafik Aktivitas (`/admin`):** Pemantauan jumlah pengguna, total perjalanan, status pengajuan (*Menunggu*, *Disetujui*, *Ditolak*), grafik aktivitas 7 hari terakhir, dan daftar pengajuan terbaru dengan *streaming* (`Suspense`).
- **Verifikasi Perjalanan (`/admin/verifikasi`):** Tinjauan bukti foto perjalanan, koordinat GPS, serta persetujuan atau penolakan pengajuan.
- **Manajemen Halte & QR Halte (`/admin/halte`, `/admin/qr-halte`):** Pengelolaan titik halte per koridor dan pembuatan kode QR validasi halte.
- **Manajemen Rute (`/admin/rute`):** Pengelolaan kode koridor, nama rute, titik asal-tujuan, dan status layanan.
- **Manajemen Pengguna (`/admin/pengguna`):** Daftar seluruh pengguna terdaftar beserta detail profil, poin, level, dan riwayat aktivitas per pengguna (`/admin/pengguna/[id]`).
- **Manajemen Modul Pembelajaran (`/admin/modul`):** Pengelolaan konten materi edukasi dan kuis.
- **Payload CMS (`/cms`):** Panel manajemen konten terintegrasi untuk koleksi media, admin, dan katalog MoveMedan.

---

## Arsitektur & Teknologi

| Lapisan | Teknologi |
| :--- | :--- |
| **Framework Utama** | Next.js 16 (App Router, Server Components, Streaming Suspense) & React 19 |
| **Bahasa Pemrograman** | TypeScript |
| **Styling & UI** | Tailwind CSS 4, desain awal prototipe Figma Make |
| **Autentikasi & Database Utama** | Supabase (`@supabase/ssr`, PostgreSQL, Row Level Security, Storage Bucket `challenge-proofs`) |
| **CMS & Katalog** | Payload CMS 4 (`@payloadcms/db-sqlite`) |
| **Package Manager** | `pnpm`
---

## Struktur Direktori Proyek

```text
MoveMedan/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── (frontend)/
│   │   │   ├── [view]/page.tsx              # Routing tampilan utama SPA/SSR
│   │   │   ├── admin/                       # Dashboard & modul pengelolaan admin
│   │   │   │   ├── page.tsx                 # Ringkasan statistik, grafik & aktivitas terbaru
│   │   │   │   ├── loading.tsx              # Skeleton loading layout admin
│   │   │   │   ├── AdminCharts.tsx          # Komponen visualisasi grafik aktivitas
│   │   │   │   ├── verifikasi/              # Verifikasi bukti perjalanan pengguna
│   │   │   │   ├── qr-halte/                # Pengelolaan QR Code halte
│   │   │   │   ├── halte/                   # CRUD data halte bus
│   │   │   │   ├── rute/                    # CRUD data koridor rute
│   │   │   │   ├── pengguna/                # Daftar & detail aktivitas pengguna
│   │   │   │   └── modul/                   # Pengelolaan modul pembelajaran
│   │   │   ├── api/
│   │   │   │   ├── auth/route.ts            # Endpoint login, register, logout
│   │   │   │   ├── move/route.ts            # Endpoint progres belajar, kuis, tantangan & guard role admin
│   │   │   │   ├── activity/route.ts        # Endpoint riwayat aktivitas pengguna
│   │   │   │   └── profile/route.ts         # Endpoint pembaruan profil pengguna
│   │   │   ├── auth/callback/route.ts       # Callback autentikasi Supabase
│   │   │   ├── verifikasi-email/page.tsx    # Halaman konfirmasi verifikasi email
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   └── (payload)/                       # Rute API & panel admin Payload CMS
│   ├── collections/                         # Skema koleksi Payload CMS
│   ├── components/
│   │   ├── MoveMedan.tsx                    # Komponen antarmuka utama platform
│   │   ├── ChallengeProofForm.tsx           # Formulir unggah bukti foto & GPS tantangan
│   │   └── MoveIllustration.tsx             # Ilustrasi vektor bertema mobilitas Medan
│   └── lib/
│       ├── supabase/                        # Client & Server helper Supabase
│       ├── move-catalog.ts                  # Katalog materi, rute, halte & tantangan
│       ├── app-auth.ts                      # Utilitas otorisasi & sesi
│       └── payload.ts                       # Helper integrasi Payload CMS
├── next.config.ts
├── package.json
└── tsconfig.json
```[cite: 1]

---

## Cara Menjalankan Proyek Secara Lokal

### 1. Prasyarat
- **Node.js** versi 20 atau 24+
- **pnpm** (`npm install -g pnpm`)
- Akun dan proyek **Supabase** (untuk autentikasi, tabel PostgreSQL, dan bucket storage `challenge-proofs`)

### 2. Instalasi Dependensi
```bash
git clone [https://github.com/bella5149/MoveMedan.git](https://github.com/bella5149/MoveMedan.git)
cd MoveMedan
pnpm install
```

### 3. Konfigurasi Environment Variables
Buat file `.env.local` pada root direktori dan isi variabel berikut:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<supabase-anon-or-publishable-key>
SUPABASE_SERVICE_ROLE_KEY=<supabase-service-role-key>

PAYLOAD_SECRET=<random-secret-key>
DATABASE_URL=file:./movemedan.db
PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Menjalankan Server Pengembangan
```bash
pnpm dev

pnpm build
pnpm start
```

---

## Tim Pengembang — Kelompok 8

**Mata Kuliah:** ILK3102 — Etika Profesi  
**Program Studi:** S1 Ilmu Komputer, Fakultas Ilmu Komputer dan Teknologi Informasi — Universitas Sumatera Utara (2026).

| No. | Nama Anggota | NIM | Peran & Kontribusi Utama |
| :---: | :--- | :---: | :--- |
| 1 | **Muaz Alfattah Fadhani** | 241401053 | Perancangan arsitektur backend, pengelolaan skema basis data (Supabase & SQLite), serta konfigurasi autentikasi, penyimpanan bukti perjalanan, dan integrasi API sistem |
| 2 | **Bella Richa Gracia Sijabat** | 241401137 | Perancangan desain antarmuka (UI/UX) dan prototipe awal di Figma Make, penyusunan repositori awal proyek, serta refaktor struktur komponen antarmuka MoveMedan |
| 3 | **Baktiar Lammartua Purba** | 251401041 | Penyusunan konsep platform dan skenario gamifikasi, penyempurnaan alur autentikasi serta fitur pencapaian pengguna, integrasi dashboard administrator, serta pengujian kualitas dan optimasi performa aplikasi |

---

## Lisensi & Penafian Data
Proyek ini dikembangkan untuk keperluan akademik dan edukasi publik. Data koridor dan halte yang ditampilkan merupakan referensi edukasi yang dikelola melalui panel administrasi sistem dan dapat diperbarui secara berkala oleh pengelola platform.
