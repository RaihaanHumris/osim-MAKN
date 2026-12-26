# Website OSIM MAKN Ende (Next.js + Prisma + Neon PostgreSQL)

Implementasi Website OSIM sesuai PRD, spesifikasi UI/UX (`desain-ui-ux-website-osim.md`), dan skema ERD 5 tabel (`jabatan`, `users`, `kegiatan`, `galeri`, `aspirasi`).

## Stack
- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS (`Plus Jakarta Sans` + `Inter`)
- **Database & ORM:** PostgreSQL (Neon) + Prisma ORM 6
- **Auth:** Cookie sesi `HttpOnly` bertanda tangan JWT (`jose`) + hash password `bcryptjs`
- **Validasi:** Zod

## Cara Menjalankan Lokal

```powershell
cd "e:\Aplikasi Kegiatan\WEB OSIM"
npm install
Copy-Item .env.example .env   # isi DATABASE_URL, DIRECT_URL (Neon), dan JWT_SECRET
npx prisma generate
npx prisma db push
npm run db:seed
npm run check:rules
npm run dev
```

Buka `http://localhost:3000`.

## Akun Login Demo (hasil `npm run db:seed`)

Hanya role **`admin`** dan **`pengurus`** yang dapat login (registrasi publik dinonaktifkan).

| Role | Username | Password |
| :--- | :--- | :--- |
| Admin | `admin` | `admin123` |
| Pengurus (Ketua) | `ketua_osim` | `osim123` |
| Pengurus (Sekretaris) | `sekretaris` | `osim123` |

## Deploy ke GitHub & Vercel

1. **Push ke GitHub (`RaihaanHumris/OSIM-MAKN`):**
   ```powershell
   cd "e:\Aplikasi Kegiatan\WEB OSIM"
   git init
   git branch -M main
   git add .
   git commit -m "feat: Website OSIM MAKN Ende aligned with PRD"
   gh repo create RaihaanHumris/OSIM-MAKN --private --source=. --remote=origin --push
   ```
2. **Deploy ke Vercel (via Dashboard atau CLI):**
   - Import repo `RaihaanHumris/OSIM-MAKN` di [vercel.com/new](https://vercel.com/new), atau jalankan `npx vercel --prod`.
   - Tambahkan **Environment Variables** berikut di Vercel Project Settings:
     - `DATABASE_URL` (connection string Neon **pooled**)
     - `DIRECT_URL` (connection string Neon **direct**)
     - `JWT_SECRET` (string acak minimal 32 karakter)
   - Script `npm run build` otomatis menjalankan `prisma generate && next build`.
   - Setelah database Neon siap, jalankan sekali dari komputer lokal: `npx prisma db push` lalu `npm run db:seed`.

## Catatan Upload Gambar di Vercel
Endpoint `/api/upload` menyimpan file lokal ke `public/uploads/`. Karena filesystem serverless Vercel bersifat *read-only*, gunakan input URL gambar (`https://...`) saat production atau pindahkan handler di `src/app/api/upload/route.ts` ke Vercel Blob / Cloudinary / S3.
