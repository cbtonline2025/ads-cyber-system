# 🚀 Panduan Deploy ADS-Cyber-System ke Vercel

## 📋 Langkah 1: Push Code ke GitHub

### 1.1 Create Repository GitHub

1. Buka [github.com](https://github.com)
2. Klik **"+" → "New repository"**
3. Isi:
   - **Repository name**: `ads-cyber-system`
   - **Public/Private**: Private (disarankan)
4. Klik **"Create repository"**

### 1.2 Inisialisasi Git dan Push

Buka terminal di project directory:

```bash
# 1. Inisialisasi git
git init

# 2. Tambah semua file
git add .

# 3. Commit pertama
git commit -m "Initial commit - ADS-Cyber-System complete"

# 4. Rename branch ke main
git branch -M main

# 5. Connect ke GitHub (GANTI USERNAME_ANDA)
git remote add origin https://github.com/USERNAME-ANDA/ads-cyber-system.git

# 6. Push ke GitHub
git push -u origin main
```

---

## 📋 Langkah 2: Setup Database

### Opsi A: Vercel Postgres (Disarankan)

1. Buka [vercel.com](https://vercel.com)
2. Login dengan GitHub
3. Go ke **"Storage"** (di sidebar)
4. Klik **"Create Database"**
5. Pilih **"Postgres"**
6. Isi:
   - **Database Name**: `ads-cyber-db`
   - **Region**: Pilih yang terdekat (misal: Singapore)
7. Klik **"Create"**

### Opsi B: Neon (Gratis)

1. Buka [neon.tech](https://neon.tech)
2. Klik **"Sign in with GitHub"**
3. Klik **"Create a project"**
4. Isi **Project name**: `ads-cyber-system`
5. Klik **"Create project"**
6. Copy **Connection string** (format: `postgresql://...`)

---

## 📋 Langkah 3: Deploy ke Vercel

### 3.1 Import Project ke Vercel

1. Di dashboard Vercel, klik **"Add New"** → **"Project"**
2. Pilih repository **"ads-cyber-system"**
3. Klik **"Import"**

### 3.2 Konfigurasi Build & Environment

#### Framework Preset (Default - sudah benar):
```
Framework Preset: Next.js
Root Directory: ./
Build Command: npm run build (atau bun install && bun run build)
Output Directory: .next
Install Command: (kosongkan)
```

#### Environment Variables (PENTING!)

Di bagian **"Environment Variables"**, tambahkan:

**Jika pakai Vercel Postgres:**
```
DATABASE_URL = (copy dari Vercel Storage → Postgres → .env)
```

**Jika pakai Neon:**
```
DATABASE_URL = (copy dari Neon dashboard → Connection string)
```

Klik **"Add"** untuk setiap variable.

### 3.3 Deploy!

1. Klik **"Deploy"**
2. Tunggu proses build (sekitar 1-2 menit)
3. Setelah selesai, Vercel akan berikan URL:
   ```
   https://ads-cyber-system-xxx.vercel.app
   ```

---

## 📋 Langkah 4: Update Prisma untuk PostgreSQL

### 4.1 Update Schema

Edit file `prisma/schema.prisma`:

```prisma
// GANTI provider dari sqlite ke postgresql
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### 4.2 Push Schema Changes

```bash
# Generate Prisma Client
bun run db:generate

# Push schema ke database
bun run db:push
```

**CATATAN**: Untuk production, jalankan perintah ini di Vercel (lihat langkah 5).

---

## 📋 Langkah 5: Run Database Migrations di Production

### Opsi A: Vercel CLI (Paling Mudah)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Login ke Vercel:
```bash
vercel login
```

3. Run migration:
```bash
vercel env pull .env.local
bun run db:push
vercel env rm .env.local
```

### Opsi B: Via Vercel Dashboard

1. Buka project di Vercel
2. Klik **"Settings"** → **"Environment Variables"**
3. Copy `DATABASE_URL`
4. Jalankan di local:
```bash
# Set temporary env var
export DATABASE_URL="paste-from-vercel"

# Push schema
bun run db:push
```

---

## 📋 Langkah 6: Setup Custom Domain (Opsional)

### 6.1 Add Domain di Vercel

1. Buka project di Vercel
2. Klik **"Settings"** → **"Domains"**
3. Masukkan domain Anda:
   ```
   ads.smpgri1kuwarasan.sch.id
   ```
4. Klik **"Add"**

### 6.2 Update DNS

Vercel akan menampilkan instruksi DNS:

**Jika pakai subdomain:**
```
Type: CNAME
Name: ads
Value: cname.vercel-dns.com
```

**Jika pakai root domain:**
```
Type: A
Name: @
Value: 76.76.21.21
```

Update di registrar domain Anda (GoDaddy, Niaga, dll).

---

## 📋 Langkah 7: Verifikasi Deploy

### Checklist:

- [ ] Akses URL Vercel (https://ads-cyber-system-xxx.vercel.app)
- [ ] Halaman login muncul
- [ ] Login berhasil dengan nama guru + password 123456
- [ ] Dashboard menampilkan data
- [ ] Semua menu berfungsi

---

## 🔧 Troubleshooting

### Error: "Database connection failed"

**Solusi:**
1. Cek `DATABASE_URL` di Vercel Environment Variables
2. Pastikan format: `postgresql://user:pass@host/db?sslmode=require`
3. Cek apakah database sudah active di Vercel/Neon

### Error: "Build failed"

**Solusi:**
1. Cek `package.json` - scripts harus benar
2. Pastikan tidak ada error di `bun run lint`
3. Pastikan `DATABASE_URL` tidak ada di `.env.local` saat deploy

### Error: "Prisma Client not generated"

**Solusi:**
```bash
bun run db:generate
git add .
git commit -m "Generate Prisma Client"
git push
```

---

## 📊 Architecture Production

```
┌─────────────────────────────────────┐
│         Vercel (Frontend)         │
│  - Next.js App Router              │
│  - Static Assets                  │
│  - Server Components              │
└──────────────┬──────────────────────┘
               │
               │ API Calls
               │
               ▼
┌─────────────────────────────────────┐
│      Vercel Postgres / Neon       │
│  - PostgreSQL Database            │
│  - Connection Pooling            │
│  - Auto-backup                  │
└─────────────────────────────────────┘
```

---

## 🎉 Selesai!

Aplikasi ADS-Cyber-System sekarang live di internet! 🚀

**URL contoh:**
- https://ads-cyber-system.vercel.app
- https://ads.smpgri1kuwarasan.sch.id (jika custom domain)

---

## 📝 Langkah Selanjutnya:

### 1. Import Data Production

Setelah deploy, gunakan script import untuk memasukkan data:

```bash
# Set production DATABASE_URL
export DATABASE_URL="copy-dari-vercel"

# Import data
bun run import-data Ganjil 2025/2026
```

### 2. Monitoring & Analytics

- **Vercel Analytics**: Cek usage di dashboard Vercel
- **Database Monitoring**: Cek di Vercel Storage / Neon

### 3. Backup Rutin

- Vercel Postgres auto-backup 7 hari
- Neon auto-backup
- Export data ke CSV secara berkala

---

## 📞 Bantuan Jika Error

Jika mengalami error:

1. **Cek Vercel Build Logs**:
   - Buka project → Deployments → Klik deployment terbaru

2. **Cek Environment Variables**:
   - Settings → Environment Variables
   - Pastikan `DATABASE_URL` benar

3. **Re-deploy**:
   - Push changes ke GitHub
   - Vercel auto-deploy

---

**Selamat meng-deploy! 🎊**
