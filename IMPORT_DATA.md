# 📥 Cara Import Data dari Google Sheets ke Database

## 📋 Langkah-langkah:

### 1. Download Data dari Google Sheets

Buka Google Sheets: https://docs.google.com/spreadsheets/d/12cAwcB-_UwaUFkDAegOlIpixoOEah_fyOjovFcj8X-I/edit?usp=sharing

Untuk setiap sheet, download sebagai CSV:

#### Sheet 1: Guru
1. Buka sheet "Guru"
2. Klik **File → Download → Comma-separated values (.csv)**
3. Rename file menjadi **Guru.csv**
4. Pindahkan ke folder `./upload/`

#### Sheet 2: Siswa
1. Buka sheet "Siswa"
2. Klik **File → Download → Comma-separated values (.csv)**
3. Rename file menjadi **Siswa.csv**
4. Pindahkan ke folder `./upload/`

#### Sheet 3: Absensi
1. Buka sheet "Absensi"
2. Klik **File → Download → Comma-separated values (.csv)**
3. Rename file menjadi **Absensi.csv**
4. Pindahkan ke folder `./upload/`

#### Sheet 4: Nilai
1. Buka sheet "Nilai"
2. Klik **File → Download → Comma-separated values (.csv)**
3. Rename file menjadi **Nilai.csv**
4. Pindahkan ke folder `./upload/`

### 2. Jalankan Script Import

Setelah semua file CSV ada di folder `./upload/`, jalankan:

```bash
# Untuk Semester Ganjil (Juli-Desember)
bun run import-data Ganjil 2025/2026

# Atau untuk Semester Genap (Januari-Juni)
bun run import-data Genap 2025/2026
```

### 3. Struktur File yang Diharapkan

Folder `./upload/` harus berisi:
```
upload/
├── Guru.csv      (Nama, NIP, Jabatan, Kontak, Alamat, Email, Motto, Password)
├── Siswa.csv      (ID, Nama, JK, Nama_Ortu, Pekerjaan_Ortu, Kelas)
├── Absensi.csv    (ID_Siswa, Tanggal, Status)
└── Nilai.csv      (ID_Siswa, Mapel, UH1, UH2, UH3, MID, PAS, Nilai_Raport)
```

## 📊 Cara Alternatif: Import via Web UI

Jika Anda lebih suka import via aplikasi web:

1. Login ke aplikasi ADS-Cyber-System
2. Buka menu yang sesuai (Data Siswa, Presensi, Nilai, dll)
3. Input data secara manual atau upload CSV (fitur ini bisa ditambahkan nanti)

## ⚠️ Catatan Penting

- Pastikan format kolom CSV sesuai dengan struktur yang diberikan
- Pastikan ID_Siswa di Absensi dan Nilai sama dengan ID di Siswa
- Pastikan nama Mapel di Nilai sesuai dengan daftar mapel di aplikasi
- Semester Ganjil: Juli - Desember
- Semester Genap: Januari - Juni

## 🔍 Troubleshooting

**Error: File not found**
- Pastikan semua file CSV ada di folder `./upload/`
- Pastikan nama file sesuai (case-sensitive)

**Error: Siswa dengan ID X tidak ditemukan**
- Import data Siswa terlebih dahulu sebelum Absensi dan Nilai
- Pastikan ID di semua file konsisten

**Error: Mapel X tidak ditemukan**
- Pastikan nama mapel di file Nilai.csv persis sama dengan daftar
- Mapel yang tersedia:
  - PAI
  - PKN
  - Bahasa Indonesia
  - Matematika
  - IPS
  - IPA
  - Seni (Budaya/Musik/Tari)
  - PJOK
  - Bahasa Inggris
  - Informatika (Koding & AI)
  - Mulok Bahasa Jawa
