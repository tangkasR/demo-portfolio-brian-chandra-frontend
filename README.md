# Brian Chandra Photography — Frontend

Aplikasi antarmuka portofolio publik & CMS admin untuk studio fotografi acara dan pernikahan **Brian Chandra**, dibangun menggunakan Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, TanStack Query v5, dan Zod.

## Pengembangan Lokal

```bash
npm install
npm run dev
```

Salin `.env.example` menjadi `.env.local` jika perlu menyesuaikan endpoint API backend.

## Deploy ke Vercel

Proyek ini telah dikonfigurasi agar siap langsung di-deploy ke **Vercel** (termasuk `vercel.json` di region Singapura `sin1`, `robots.ts`, `sitemap.ts`, *security headers* di `next.config.ts`, serta halaman `error.tsx` & `not-found.tsx`).

### 1. Melalui Dashboard Vercel (GitHub / Git Import)
1. Push folder `frontend` (atau seluruh repositori dengan mengatur **Root Directory** ke `frontend`) ke GitHub/GitLab/Bitbucket.
2. Buka [Vercel Dashboard](https://vercel.com/new) dan impor repositori.
3. Pastikan pengaturan berikut:
   - **Framework Preset:** `Next.js`
   - **Build Command:** `npm run build`
   - **Install Command:** `npm install`
   - **Node.js Version:** `20.x` atau `22.x` (`>=20.9.0`)
4. Tambahkan **Environment Variables** pada Project Settings:
   - `NEXT_PUBLIC_API_BASE_URL` = URL produksi backend Golang Anda (contoh: `https://demo-portfolio-brian-chandra-backen.vercel.app`).
   - `NEXT_PUBLIC_SITE_URL` *(opsional)* = domain kustom produksi Anda jika tidak memakai domain default `*.vercel.app`.
5. Klik **Deploy**.

### 2. Melalui Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

## Catatan Penting Backend (CORS)

Setelah frontend aktif di Vercel (misalnya `https://nama-project.vercel.app` atau domain kustom Anda), pastikan **origin** domain Vercel tersebut sudah didaftarkan ke konfigurasi **CORS** backend Golang agar permintaan login admin, CMS dashboard, dan tautan klien (`/portfolio/[token]`) tidak terblokir oleh browser.
