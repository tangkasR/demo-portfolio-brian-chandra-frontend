# AI Worklog — `portfolio_brian_chandra/frontend`

Format tiap entri baru:
- **Tanggal & Waktu:** `YYYY-MM-DD HH:MM`
- **Ringkasan Perubahan:** ...
- **File Dibuat / Diubah:** ...
- **API, UI & Dampak Keamanan:** ...
- **Verifikasi:** ...

---

## [Initial Setup] - Persiapan Skill, Workflow, Arsitektur & Worklog Frontend
- **Tanggal & Waktu:** 2026-12-01 20:20 WIB
- **Ringkasan Perubahan:** Menyiapkan skill frontend, workflow perubahan, peta arsitektur modular (Next.js + TanStack Query + Zod + Go Backend), dan worklog awal.
- **File Dibuat / Diubah:**
  - `.agents/skills/portfolio-brian-frontend/SKILL.md` (dibuat)
  - `.agents/workflows/frontend-change-workflow.md` (dibuat)
  - `docs/ARCHITECTURE.md` (dibuat)
  - `docs/AI_WORKLOG.md` (dibuat)
- **API, UI & Dampak Keamanan:** Menghubungkan frontend ke backend Go di `https://demo-portfolio-brian-chandra-backen.vercel.app`, menetapkan rute `/`, `/portfolio/[token]`, `/pbc-login`, `/dashboard/*`, serta aturan book-page scroll dan desain editorial anti-AI slop.
- **Verifikasi:** Struktur dokumentasi dan workflow siap digunakan di Antigravity.


## [Context Alignment] - Penyelarasan Path Dokumen & Konsistensi Aturan Frontend
- **Tanggal & Waktu:** 2026-12-01 20:42 WIB
- **Ringkasan Perubahan:** Menyelaraskan seluruh rujukan path dokumentasi pada skill utama dan workflow agar konsisten mengarah ke `.agents/docs/ARCHITECTURE.md` dan `.agents/docs/AI_WORKLOG.md`, mengunci seluruh kontrak/batasan proyek, serta melakukan pemeriksaan struktur awal direktori sebelum inisialisasi kode Next.js.
- **File Dibuat / Diubah:**
  - `.agents/skills/portfolio-brian-frontend/SKILL.md` (diubah — penyelarasan path ke `.agents/docs/*`)
  - `.agents/skills/workflows/frontend-change-workflow.md` (diubah — penyelarasan path ke `.agents/docs/*`)
  - `.agents/docs/AI_WORKLOG.md` (diubah — penambahan entri log konsistensi)
- **API, UI & Dampak Keamanan:** Tidak ada perubahan kode aplikasi. Seluruh kontrak API (`https://demo-portfolio-brian-chandra-backen.vercel.app`), arsitektur tanpa `src/`, rute `/`, `/portfolio/[token]`, `/pbc-login`, `/dashboard/*`, mekanik `BookScrollContainer` `100dvh`, aturan anti-AI-slop + Bahasa Indonesia, serta batas video `<= 5242880` bytes telah dikonfirmasi.
- **Verifikasi:** Pemeriksaan struktur direktori awal selesai (belum ada kode aplikasi Next.js) dan seluruh rujukan path di kedua file target telah terverifikasi merujuk ke `.agents/docs/*`.


## [Tahap 1] - Fondasi Proyek Next.js, API Client, Sistem Desain Editorial & Autentikasi Admin
- **Tanggal & Waktu:** 2026-12-01 20:58 WIB
- **Ringkasan Perubahan:** Menginisialisasi proyek Next.js 16 App Router + TypeScript + Tailwind CSS v4 (tanpa `src/`), memasang `@tanstack/react-query`, `zod`, dan `lucide-react`, membangun sistem tipografi & palet editorial fotografi (`Newsreader` + `Plus Jakarta Sans`, alabaster/charcoal/bronze), menyiapkan `apiRequest` + `lib/auth.ts` + `QueryProvider`, membuat `utils/form-styles.ts` & `components/Modal.tsx`, serta membangun alur autentikasi `/pbc-login` dan proteksi server-side `/dashboard/*`.
- **File Dibuat / Diubah:**
  - `package.json`, `.gitignore`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs` (dibuat)
  - `.env.example`, `.env.local` (dibuat dengan `NEXT_PUBLIC_API_BASE_URL=https://demo-portfolio-brian-chandra-backen.vercel.app`)
  - `app/globals.css`, `app/layout.tsx`, `app/(public)/page.tsx` (dibuat)
  - `lib/query-provider.tsx`, `lib/api-client.ts`, `lib/auth.ts` (dibuat)
  - `utils/form-styles.ts`, `components/Modal.tsx`, `components/DashboardShell.tsx` (dibuat)
  - `modules/dashboard/auth/auth.schema.ts`, `modules/dashboard/auth/auth.hooks.ts`, `modules/dashboard/auth/components/LoginForm.tsx` (dibuat)
  - `app/pbc-login/page.tsx`, `app/(dashboard)/dashboard/layout.tsx`, `app/(dashboard)/dashboard/page.tsx` (dibuat)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Kontrak login diverifikasi langsung ke backend Go: `POST /api/auth/login` menerima `{ username, password }` dan mengembalikan token JWT; `GET /api/admin/me` memvalidasi header `Authorization: Bearer <token>`.
  - Proteksi `/dashboard/*` berjalan fail-closed di Server Component (`app/(dashboard)/dashboard/layout.tsx`) dengan memverifikasi cookie `pbc_admin_token` ke `GET /api/admin/me` sebelum merender `DashboardShell`, dan otomatis mengarahkan pengguna tanpa sesi valid ke `/pbc-login`.
  - Seluruh copy UI, placeholder, status, serta validasi Zod menggunakan Bahasa Indonesia; bebas inline `style=""` dan mengikuti aturan editorial anti-AI slop.
- **Verifikasi:**
  - `npm run lint` lulus (exit code 0, tanpa error/warning).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; rute `/`, `/_not-found`, `/dashboard`, `/pbc-login` terkompilasi penuh).
  - Pemeriksaan `style=` pada seluruh file `.tsx` di `app/`, `components/`, dan `modules/` mengembalikan 0 kecocokan.


## [Visual Upgrade] - Modern Professional Photography (Light & Dark Blue Palette) & Aset Gambar AI
- **Tanggal & Waktu:** 2026-12-01 21:11 WIB
- **Ringkasan Perubahan:** Memperbarui standar visual proyek ke arah *Modern Professional Photography* (mode Terang & Gelap) dengan warna utama Oxford/Cobalt Blue & Sapphire Blue yang dipadukan Cool Porcelain (Light), Deep Obsidian-Navy (Dark), dan aksen Warm Champagne/Sand, menambahkan `ThemeToggle` persisten, menghasilkan aset fotografi editorial AI di `public/images/`, serta merombak `utils/form-styles.ts` dan tampilan `/pbc-login`.
- **File Dibuat / Diubah:**
  - `.agents/skills/portfolio-brian-frontend/SKILL.md`, `.agents/docs/ARCHITECTURE.md` (diperbarui — standar palet biru Light/Dark & aturan aset AI di `public/images/`)
  - `public/images/login-showcase.jpg`, `public/images/studio-backdrop.jpg` (dibuat melalui generasi gambar AI & disimpan lokal)
  - `app/globals.css`, `app/layout.tsx`, `components/ThemeToggle.tsx` (diperbarui/dibuat — sistem tema Light/Dark CSS v4 dengan `pbc_theme` & skrip anti-FOUC)
  - `utils/form-styles.ts`, `components/Modal.tsx`, `components/DashboardShell.tsx`, `modules/dashboard/auth/components/LoginForm.tsx`, `app/(public)/page.tsx` (diperbarui — migrasi penuh ke token biru Light/Dark, layout *split editorial showcase* di `/pbc-login`, dan integrasi `ThemeToggle`)
  - `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:** Tidak mengubah kontrak API (`/api/auth/login`, `/api/admin/me`) maupun guard sesi `/dashboard/*`. Seluruh komponen bebas inline `style=""`, menjaga kontras aksesibel di mode Light maupun Dark, dan menampilkan gambar lokal melalui `next/image`.
- **Verifikasi:**
  - Pencarian sisa token `bronze` dan atribut `style=` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan.
  - `npm run lint` lulus (exit code 0, tanpa error/warning).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; rute `/`, `/_not-found`, `/dashboard`, `/pbc-login` terkompilasi penuh).


## [Spec Update] - Penambahan Initial Opening Screen & Alur 3 Tahap Dinamis per Project (Pra-Tahap 2)
- **Tanggal & Waktu:** 2026-12-01 21:20 WIB
- **Ringkasan Perubahan:** Memperbarui spesifikasi arsitektur, workflow, dan skill frontend sebelum memulai implementasi Tahap 2 untuk menambahkan aturan **Initial Opening Screen (`100dvh`)** pada `/` dan `/portfolio/[token]` serta alur dinamis **3 tahapan section per proyek** (`Project Cover Opening Screen` dengan `cover_image` + tombol `"Buka Project"` -> `Project Detail & Video` -> `Project Images Gallery`) pada `/portfolio/[token]`.
- **File Dibuat / Diubah:**
  - `.agents/skills/portfolio-brian-frontend/SKILL.md` (diubah — penambahan spesifikasi Opening Screen & 3 tahapan dinamis per proyek)
  - `.agents/skills/workflows/frontend-change-workflow.md` (diubah — pembaruan aturan rute untuk Opening Screen & alur 3 tahap `/portfolio/[token]`)
  - `.agents/docs/ARCHITECTURE.md` (diubah — pembaruan peta rute `/` dan `/portfolio/[token]` serta komponen terencana Tahap 2)
  - `.agents/docs/AI_WORKLOG.md` (diubah — pencatatan pembaruan spesifikasi)
- **API, UI & Dampak Keamanan:** Belum ada perubahan kode aplikasi Tahap 2 maupun kontrak API; seluruh aturan UI publik dan `BookScrollContainer` diselaraskan sebagai acuan implementasi Tahap 2.
- **Verifikasi:** Konsistensi teks spesifikasi di ketiga file `.agents` diverifikasi dan dipastikan belum ada komponen Tahap 2 yang dibuat.


## [Tahap 2] - Opening Screen, BookScrollContainer, & Homepage Publik (/)
- **Tanggal & Waktu:** 2026-12-01 21:30 WIB
- **Ringkasan Perubahan:** Menghasilkan aset gambar pembuka `public/images/opening-cover.webp`, membangun modul data publik `modules/public/home/` (Zod + API + TanStack Query), mengimplementasikan `BookScrollContainer` (`100dvh` penuh dengan inner-scroll boundary & `goToSection`) beserta `OpeningScreen`, dan menyusun 5 section lookbook publik `/` (`Personal Info`, `Services`, `Advantages`, `Gears`, dan `Public Projects` tanpa video/`project_images` beserta CTA kontak).
- **File Dibuat / Diubah:**
  - `public/images/opening-cover.webp` (dibuat via generasi gambar AI & dioptimasi ke WebP dengan `sharp`)
  - `next.config.ts` (diperbarui — menambahkan `images.remotePatterns` untuk `**.aws.neon.tech`)
  - `components/BookScrollContainer.tsx`, `components/OpeningScreen.tsx` (dibuat)
  - `modules/public/home/home.schema.ts`, `modules/public/home/home.api.ts`, `modules/public/home/home.hooks.ts`, `modules/public/home/home.utils.ts` (dibuat)
  - `modules/public/home/components/LookbookHeader.tsx`, `SectionState.tsx`, `PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `PublicProjectsSection.tsx` (dibuat)
  - `modules/public/home/pages/PublicHomePage.tsx`, `app/(public)/page.tsx` (dibuat/diperbarui)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Terhubung langsung ke 5 endpoint publik backend Go (`/api/public/profile`, `/api/public/services`, `/api/public/advantages`, `/api/public/gears`, `/api/public/projects`) dengan `staleTime` singkat (`QUERY_STALE_TIME.PRESIGNED_MEDIA` = 45 detik) untuk menghormati presigned URL Neon Bucket (`X-Amz-Expires=300`).
  - `publicProjectSchema` secara eksplisit membuang field video maupun galeri foto pada rute `/`, dan menampilkan CTA kontak langsung ke WhatsApp/Email/Instagram fotografer untuk permintaan akses portfolio penuh.
  - Seluruh animasi `BookScrollContainer` hanya memakai properti GPU-composited (`transform`/`opacity`) tanpa inline `style=""` serta mematuhi `prefers-reduced-motion`.
- **Verifikasi:**
  - Pemeriksaan `style=` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan.
  - `npm run lint` lulus (exit code 0, tanpa error/warning).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; rute `/`, `/_not-found`, `/dashboard`, `/pbc-login` terkompilasi penuh).


## [Tahap 3] - Halaman Klien Dinamis (/portfolio/[token]) dengan Opening Screen & Project Cover Opening Screen
- **Tanggal & Waktu:** 2026-12-01 21:40 WIB
- **Ringkasan Perubahan:** Membangun modul `modules/public/share/` (`share.schema.ts`, `share.api.ts`, `share.hooks.ts`), memperluas `ApiErrorReason` di `lib/api-client.ts` serta dukungan dialog pada `BookScrollContainer` & `OpeningScreen`, memanfaatkan ulang Section 1–4 dari `modules/public/home/components/`, membuat komponen 3 tahapan proyek dinamis (`ProjectCoverOpeningScreen`, `ProjectDetailVideoSection`, `ProjectImagesGallerySection` + lightbox) serta `ShareStatusScreen` untuk status akses ditolak/kedaluwarsa/IP diblokir, dan merangkainya pada `app/portfolio/[token]/page.tsx`.
- **File Dibuat / Diubah:**
  - `lib/api-client.ts` (diperbarui — penambahan `ApiErrorReason` dan pemetaan error `expired`/`ip_blocked`/`revoked`/HTTP 410)
  - `components/BookScrollContainer.tsx`, `components/OpeningScreen.tsx` (diperbarui — guard `[role="dialog"]` saat lightbox terbuka dan prop `dedication` opsional)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx` (diperbarui — prop opsional `stepLabel` & `nextLabel` untuk pemakaian ulang di `/portfolio/[token]`)
  - `modules/public/share/share.schema.ts`, `share.api.ts`, `share.hooks.ts` (dibuat)
  - `modules/public/share/components/ProjectCoverOpeningScreen.tsx`, `ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `ShareStatusScreen.tsx` (dibuat)
  - `modules/public/share/pages/SharedPortfolioPage.tsx`, `app/portfolio/[token]/page.tsx` (dibuat)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - `GET /api/share/{token}` selalu dipanggil langsung dari browser klien (bukan SSR) agar IP asli pengunjung terbaca backend Go; `useSharedPortfolioQuery` menonaktifkan retry pada HTTP `400/401/403/404/410/422` serta memakai `staleTime` 45 detik untuk presigned URL.
  - Halaman `/portfolio/[token]` ditandai `robots: noindex, nofollow`, bebas inline `style=""`, seluruh pesan/status penolakan & validasi Zod berbahasa Indonesia lengkap dengan kontak langsung Brian.
- **Verifikasi:**
  - Pemeriksaan `style=` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan.
  - `npm run lint` lulus (exit code 0, tanpa error/warning).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; rute `/`, `/_not-found`, `/dashboard`, `/pbc-login`, dan `/portfolio/[token]` terkompilasi penuh).


## [Tahap 4] - Dashboard CMS & CRUD Konten Utama (/dashboard, /profile, /services, /advantages, /gears, /workflows)
- **Tanggal & Waktu:** 2026-12-01 21:50 WIB
- **Ringkasan Perubahan:** Mengaktifkan seluruh navigasi `DashboardShell`, membangun komponen feedback & dialog konfirmasi (`components/StatusFeedback.tsx`) serta validasi/upload gambar (`utils/image-validation.ts`), membangun halaman ringkasan statistik & status share link (`/dashboard`), serta melengkapi modul CRUD penuh untuk Profil (`/dashboard/profile` + unggah foto), Services (`/dashboard/services`), Advantages (`/dashboard/advantages` + reorder), Gears (`/dashboard/gears` + unggah/pratinjau foto), dan Workflows (`/dashboard/workflows`), ditambah rute holding `/dashboard/projects` & `/dashboard/share-links`.
- **File Dibuat / Diubah:**
  - `utils/image-validation.ts`, `components/StatusFeedback.tsx` (dibuat)
  - `components/DashboardShell.tsx` (diperbarui — seluruh 8 rute navigasi aktif)
  - `modules/dashboard/overview/*` & `app/(dashboard)/dashboard/page.tsx` (dibuat/diperbarui)
  - `modules/dashboard/profile/*` & `app/(dashboard)/dashboard/profile/page.tsx` (dibuat)
  - `modules/dashboard/services/*` & `app/(dashboard)/dashboard/services/page.tsx` (dibuat)
  - `modules/dashboard/advantages/*` & `app/(dashboard)/dashboard/advantages/page.tsx` (dibuat)
  - `modules/dashboard/gears/*` & `app/(dashboard)/dashboard/gears/page.tsx` (dibuat)
  - `modules/dashboard/workflows/*` & `app/(dashboard)/dashboard/workflows/page.tsx` (dibuat)
  - `app/(dashboard)/dashboard/projects/page.tsx`, `app/(dashboard)/dashboard/share-links/page.tsx` (dibuat — placeholder Tahap 5)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Seluruh endpoint admin (`GET/PUT /api/admin/profile`, `POST /api/admin/profile/image`, `GET/POST/PUT/DELETE` untuk `services`, `advantages` + `/reorder`, `gears` + `/:id/image`, `workflows`, serta fetch ringkasan `projects` & `share-links`) memakai `auth: true` (`Authorization: Bearer <token>`) dan dilindungi oleh guard server-side `/dashboard/layout.tsx`.
  - Mutasi menginvalidasi cache TanStack Query modul terkait beserta `['public', 'home']` dan `['admin', 'overview']`; pratinjau presigned URL memakai `staleTime` 45 detik dan `unoptimized` pada `<Image>`.
  - Seluruh label, validasi Zod, konfirmasi hapus (`ConfirmDeleteModal`), dan pesan error berbahasa Indonesia tanpa inline `style=""`.
- **Verifikasi:**
  - Pemeriksaan `style=` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan.
  - `npm run lint` lulus (exit code 0, tanpa error/warning).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh rute `/`, `/pbc-login`, `/portfolio/[token]`, `/dashboard`, `/dashboard/profile`, `/dashboard/services`, `/dashboard/advantages`, `/dashboard/gears`, `/dashboard/workflows`, `/dashboard/projects`, `/dashboard/share-links` terkompilasi penuh).


## [Fix 405] - Perbaikan Endpoint GET Profil & Pengamanan Rute GET CMS Dashboard
- **Tanggal & Waktu:** 2026-12-01 21:58 WIB
- **Ringkasan Perubahan:** Memperbaiki error `405 Method Not Allowed` pada `/dashboard/profile` dengan mengalihkan fungsi baca profil (`fetchAdminProfile`) ke `GET /api/public/profile` sambil tetap mempertahankan `PUT /api/admin/profile` ber-Bearer token untuk penyimpanan, serta menambahkan pemetaan HTTP `405` dan helper `fetchAdminWithPublicFallback` agar panggilan `GET` pada `services`, `advantages`, `gears`, `workflows`, dan `overview` aman terhadap router backend Go.
- **File Dibuat / Diubah:**
  - `lib/api-client.ts` (diperbarui — pemetaan HTTP `405` & helper `fetchAdminWithPublicFallback` dengan fallback `405/404` ke endpoint `/api/public/*`)
  - `lib/query-provider.tsx` (diperbarui — menambahkan `405` ke daftar status non-retryable TanStack Query)
  - `modules/dashboard/profile/profile.api.ts` (diperbarui — `fetchAdminProfile` menggunakan `GET /api/public/profile`, `upsertAdminProfile` tetap `PUT /api/admin/profile` dengan `auth: true`)
  - `modules/dashboard/services/services.api.ts`, `advantages/advantages.api.ts`, `gears/gears.api.ts`, `workflows/workflows.api.ts`, `overview/overview.api.ts` (diperbarui — menggunakan `fetchAdminWithPublicFallback` pada operasi `GET`)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:** Tidak mengurangi keamanan autentikasi: seluruh mutasi (`PUT`, `POST`, `PATCH`, `DELETE`) dan rute sensitif (`/api/admin/share-links`, `/api/admin/me`) tetap mewajibkan `Authorization: Bearer <token>`, dan error `401/403` tetap diteruskan tanpa fallback ke endpoint publik.
- **Verifikasi:**
  - `npm run lint` lulus (exit code 0, tanpa error/warning).
  - `npx tsc --noEmit` lulus (exit code 0).


## [Tahap 5] - Manajemen Projects (projects & project_images) dan Client Share Links (/dashboard/projects & /dashboard/share-links)
- **Tanggal & Waktu:** 2026-12-01 22:12 WIB
- **Ringkasan Perubahan:** Membangun utilitas pemrosesan media client-side (`utils/media-processor.ts`), modul CRUD `projects` beserta pengelola galeri sub-project `project_images` (`/dashboard/projects`), modul manajemen tautan klien & pemantauan IP pengunjung `/portfolio/{token}` (`/dashboard/share-links`), serta memperbarui badge status modul Tahap 5 menjadi `Aktif` pada ringkasan `/dashboard`.
- **File Dibuat / Diubah:**
  - `utils/media-processor.ts` (dibuat — validasi video `<= 5242880` bytes / 5 MB format MP4/WebM/MOV berbahasa Indonesia, resize/kompresi gambar & watermark halus opsional via Canvas API, serta alur presigned upload `POST /api/admin/media/presign-upload` -> direct `PUT`)
  - `modules/dashboard/projects/projects.schema.ts`, `projects.api.ts`, `projects.hooks.ts` (dibuat)
  - `modules/dashboard/projects/components/ProjectFormModal.tsx`, `ProjectGalleryModal.tsx`, `modules/dashboard/projects/pages/ProjectsPage.tsx`, `app/(dashboard)/dashboard/projects/page.tsx` (dibuat/diperbarui)
  - `modules/dashboard/share-links/share-links.schema.ts`, `share-links.api.ts`, `share-links.hooks.ts` (dibuat)
  - `modules/dashboard/share-links/components/ShareLinkFormModal.tsx`, `ShareLinkDetailModal.tsx`, `modules/dashboard/share-links/pages/ShareLinksPage.tsx`, `app/(dashboard)/dashboard/share-links/page.tsx` (dibuat/diperbarui)
  - `modules/dashboard/overview/pages/DashboardOverviewClient.tsx` (diperbarui — status modul Tahap 5 menjadi `'Aktif'`)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Unggahan media memanfaatkan alur `POST /api/admin/media/presign-upload` dan mengunggah langsung ke bucket lewat `PUT` ke `upload_url` tanpa menyertakan header `Authorization: Bearer` aplikasi agar aman dari limit payload serta tidak membocorkan token admin ke URL presigned.
  - Seluruh endpoint CRUD `/api/admin/projects` (sampul, maks. 1 video `<= 5 MB`, `project_images` multi-upload/edit inline/hapus) dan `/api/admin/share-links` (`monitor`/`strict`, `allowed_project_ids`, salin URL `/portfolio/{token}`, indikator `has_multi_ip_warning`, toggle `allowed`/`blocked` & `expires_at` per IP, log akses) dilindungi token admin, bebas inline `style=""`, serta validasi Zod & pesan UI berbahasa Indonesia.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh rute `/`, `/_not-found`, `/pbc-login`, `/portfolio/[token]`, `/dashboard`, `/dashboard/profile`, `/dashboard/services`, `/dashboard/advantages`, `/dashboard/gears`, `/dashboard/workflows`, `/dashboard/projects`, `/dashboard/share-links` terkompilasi penuh).


## [UX Update] - Gate Opening Screen Klik-Saja & Alur Dinamis `openedProjectIds`
- **Tanggal & Waktu:** 2026-12-01 22:33 WIB
- **Ringkasan Perubahan:** Memperbarui perilaku Initial Opening Screen pada `/` dan `/portfolio/[token]` menjadi overlay/gate `100dvh` (`hasEntered`) yang hanya dapat ditutup lewat tombol masuk (bukan scroll/wheel/touch/keyboard) dan dikeluarkan dari `BookScrollContainer` setelah masuk, serta membangun daftar section proyek dinamis berbasis state `openedProjectIds` pada `/portfolio/[token]`.
- **File Dibuat / Diubah:**
  - `app/globals.css` (diperbarui — menambahkan keyframe `--animate-page-reveal` / `page-reveal`)
  - `components/OpeningScreen.tsx` (diperbarui — overlay/gate `isOpen`/`onEnter` dengan transisi GPU-composited + unmount setelah selesai, `inert={!isOpen}`, tanpa listener/tombol gulir keluar)
  - `components/BookScrollContainer.tsx` (diperbarui — dukungan prop `disabled`, controlled `activeSectionId` + `onActiveSectionChange`, ref `Map` berbasis `section.id`, serta perapihan pager mobile `1..totalSections`)
  - `modules/public/home/pages/PublicHomePage.tsx`, `modules/public/home/components/PublicProjectsSection.tsx` (diperbarui — state `hasEntered`, `OpeningScreen` terpisah di luar `BookScrollContainer`, footer `"Kembali ke Profil"`)
  - `app/portfolio/[token]/page.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx`, `ProjectCoverOpeningScreen.tsx`, `ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx` (diperbarui — `key={token}`, state `hasEntered` + `openedProjectIds` + `activeSectionId`, penggantian `ProjectCoverOpeningScreen` dengan `[ProjectDetailVideoSection, ProjectImagesGallerySection]` saat klik `"Buka Project"`, `animate-page-reveal` pada detail, footer `"Kembali ke Profil"`)
  - `.agents/skills/portfolio-brian-frontend/SKILL.md`, `.agents/skills/workflows/frontend-change-workflow.md`, `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API backend; seluruh fetch `GET /api/public/*` dan `GET /api/share/{token}` tetap berjalan sebagaimana sebelumnya.
  - Scroll ke atas di Section 1 (`personal-info`) tetap berhenti di Section 1 sampai refresh halaman; di `/portfolio/[token]`, proyek yang belum ada di `openedProjectIds` dirender sebagai 1 section sampul (scroll ke bawah melompat ke proyek berikutnya), dan setelah tombol `"Buka Project"` diklik, sampul digantikan `[ProjectDetailVideoSection, ProjectImagesGallerySection]` dengan posisi aktif langsung di `ProjectDetailVideoSection`.
  - Bebas inline `style=""` dan seluruh copy UI tetap berbahasa Indonesia.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh rute `/`, `/_not-found`, `/pbc-login`, `/portfolio/[token]`, `/dashboard`, `/dashboard/profile`, `/dashboard/services`, `/dashboard/advantages`, `/dashboard/gears`, `/dashboard/workflows`, `/dashboard/projects`, `/dashboard/share-links` terkompilasi penuh).


## [UX Update - Auto-Close Project] - Penutupan Otomatis Proyek saat Keluar Section & Sinkronisasi Indeks `/portfolio/[token]`
- **Tanggal & Waktu:** 2026-12-02 19:53 WIB
- **Ringkasan Perubahan:** Menambahkan mekanisme auto-close pada `SharedPortfolioPage` sehingga proyek `i` otomatis dihapus dari `openedProjectIds` saat active section berpindah keluar dari `[ProjectDetailVideoSection i, ProjectImagesGallerySection i]`, sekaligus memastikan `activeIndexRef` pada `BookScrollContainer` selalu tersinkronisasi tepat saat penyusutan array section (2 -> 1) ke section tujuan berikutnya.
- **File Dibuat / Diubah:**
  - `components/BookScrollContainer.tsx` (diperbarui — memperluas dependensi `useEffect` penyinkron `activeIndexRef` dengan `[clampedActiveIndex, activeSectionId, sections]` serta hanya memperbarui `uncontrolledActiveIndex` saat `activeSectionId === undefined`)
  - `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — memfilter `openedProjectIds` di `handleActiveSectionChange` agar ID proyek dipertahankan hanya bila `nextSectionId` masih berada di `project-${projectId}-detail` atau `project-${projectId}-gallery`)
  - `.agents/skills/portfolio-brian-frontend/SKILL.md`, `.agents/skills/workflows/frontend-change-workflow.md`, `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API backend; state `openedProjectIds` tetap lokal per kunjungan halaman.
  - Berpindah keluar ke atas (Section 4 / proyek sebelumnya), ke bawah (proyek berikutnya), atau via indikator bab otomatis menutup proyek yang ditinggalkan; saat mengunjungi proyek tersebut kembali, tampil `ProjectCoverOpeningScreen` dengan tombol `"Buka Project"`, sedangkan perpindahan ke `ProjectCoverOpeningSection i+1` tetap mendarat di indeks barunya yang tepat tanpa pergeseran.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh rute `/`, `/_not-found`, `/pbc-login`, `/portfolio/[token]`, `/dashboard`, `/dashboard/profile`, `/dashboard/services`, `/dashboard/advantages`, `/dashboard/gears`, `/dashboard/workflows`, `/dashboard/projects`, `/dashboard/share-links` terkompilasi penuh).


## [Brand & Dashboard UX Upgrade] - BrandLogo Dual-Mode, Favicon, Metadata & Responsivitas Mobile Dashboard
- **Tanggal & Waktu:** 2026-12-02 20:08 WIB
- **Ringkasan Perubahan:** Merancang identitas visual `BrandLogo` dual-mode (`full` & `compact`, mendukung Light & Dark), membuat favicon `app/icon.svg`, memperbarui metadata Bahasa Indonesia & OpenGraph di `app/layout.tsx`, merombak `DashboardShell` dengan sidebar desktop collapsible persisten + sticky mobile topbar + slide-over drawer auto-close, serta meningkatkan UI/UX dan responsivitas mobile (`< lg`) seluruh halaman dan modal dashboard.
- **File Dibuat / Diubah:**
  - `components/BrandLogo.tsx` (dibuat — mark lensa/viewfinder monogram `BC` biru + Warm Champagne dengan varian `full` & `compact` serta `tone` `adaptive`/`on-dark` tanpa inline `style=""`)
  - `app/icon.svg` (dibuat — ikon tab browser vektor selaras dengan mark `BrandLogo`)
  - `app/layout.tsx` (diperbarui — judul, deskripsi, `applicationName`, ikon SVG, dan OpenGraph Bahasa Indonesia untuk `Brian Chandra Photography`)
  - `utils/form-styles.ts`, `components/ThemeToggle.tsx`, `components/Modal.tsx` (diperbarui — target sentuh `min-h-10` / `h-10 w-10`, ekspor `buttonDangerSubtleCls`, dan panel modal `max-h-[90dvh]` ramah mobile)
  - `components/DashboardShell.tsx` (diperbarui — sidebar desktop collapsible persisten via `pbc_sidebar_collapsed` dengan tooltip & `BrandLogo` adaptif, sticky mobile topbar, serta slide-over drawer yang otomatis tertutup saat berpindah rute)
  - `components/OpeningScreen.tsx`, `modules/dashboard/auth/components/LoginForm.tsx`, `modules/public/home/components/LookbookHeader.tsx`, `modules/public/share/components/ProjectCoverOpeningScreen.tsx`, `modules/public/share/components/ShareStatusScreen.tsx` (diperbarui — integrasi `BrandLogo`)
  - `modules/dashboard/overview/pages/DashboardOverviewClient.tsx`, `modules/dashboard/profile/pages/ProfilePage.tsx`, `modules/dashboard/services/pages/ServicesPage.tsx`, `modules/dashboard/advantages/pages/AdvantagesPage.tsx`, `modules/dashboard/gears/pages/GearsPage.tsx`, `modules/dashboard/workflows/pages/WorkflowsPage.tsx`, `modules/dashboard/projects/pages/ProjectsPage.tsx`, `modules/dashboard/projects/components/ProjectGalleryModal.tsx`, `modules/dashboard/share-links/pages/ShareLinksPage.tsx`, `modules/dashboard/share-links/components/ShareLinkDetailModal.tsx` (diperbarui — peningkatan tata letak kartu, tombol aksi grid/stack ramah sentuhan, pemecahan URL token & `user_agent` agar bebas horizontal overflow di mobile)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API maupun mekanisme autentikasi `/dashboard/*`.
  - Seluruh label, tooltip, modal konfirmasi, dan validasi Zod tetap berbahasa Indonesia tanpa atribut inline `style=""`.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh rute termasuk `/icon.svg`, `/`, `/_not-found`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Workflows Public & Client Integration] - Section Alur Kerja Tree Step-by-Step di `/` & `/portfolio/[token]`
- **Tanggal & Waktu:** 2026-12-02 20:23 WIB
- **Ringkasan Perubahan:** Mengaudit serta menyinkronkan data `workflows` dari backend Go pada modul publik (`modules/public/home/` & `modules/public/share/`) beserta invalidasi cache dari CMS admin, membangun komponen `WorkflowsSection` bergaya diagram *tree step-by-step* responsif (Light & Dark, bebas inline `style=""`), dan menempatkannya tepat setelah `gears` sebelum proyek di halaman `/` maupun `/portfolio/[token]`.
- **File Dibuat / Diubah:**
  - `modules/public/home/home.schema.ts`, `modules/public/home/home.api.ts` (diperbarui — menambahkan `publicWorkflowSchema`, `publicWorkflowsEnvelopeSchema`, `fetchPublicWorkflows` ke `GET /api/public/workflows`, serta menyertakan `workflows` pada `fetchPublicHomeData`)
  - `modules/public/share/share.schema.ts`, `modules/public/share/share.api.ts` (diperbarui — dukungan `workflows` di `sharePayloadSchema` dan fallback paralel ke `fetchPublicWorkflows` pada `fetchSharedPortfolio`)
  - `modules/dashboard/workflows/workflows.hooks.ts` (diperbarui — invalidasi `['public', 'home']` dan `['public', 'share']` saat mutasi CRUD `workflows`)
  - `modules/public/home/components/WorkflowsSection.tsx` (dibuat — diagram *tree step-by-step* berurutan dengan root/end node, trunk vertikal + cabang kiri-kanan di desktop dan left-trunk di mobile, serta state loading/empty/error Bahasa Indonesia)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `PublicProjectsSection.tsx` (diperbarui — penyesuaian `Bagian 1..6 dari 6` dan `nextLabel` ke `Alur Kerja`)
  - `modules/public/home/pages/PublicHomePage.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — penyisipan section `workflows` tepat setelah `gears` dan sebelum proyek tanpa mengubah gate `OpeningScreen` maupun alur `openedProjectIds` + auto-close)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/skills/portfolio-brian-frontend/SKILL.md`, `.agents/skills/workflows/frontend-change-workflow.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - `GET /api/public/workflows` dipanggil bersama endpoint publik lainnya dan tetap memakai `staleTime` singkat (`QUERY_STALE_TIME.PRESIGNED_MEDIA`) pada query agregat maupun share.
  - Seluruh aturan `BookScrollContainer` (`100dvh`, inner scroll hingga batas sebelum berpindah section), gate `OpeningScreen` klik-saja, dan auto-close proyek pada `/portfolio/[token]` tetap terjaga.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh rute `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, `/dashboard`, `/dashboard/profile`, `/dashboard/services`, `/dashboard/advantages`, `/dashboard/gears`, `/dashboard/workflows`, `/dashboard/projects`, `/dashboard/share-links` terkompilasi penuh).


## [Lookbook Visual, Assets & Motion Overhaul] - Aset Editorial AI, Opening Screen & Perombakan `/` & `/portfolio/[token]`
- **Tanggal & Waktu:** 2026-12-02 20:53 WIB
- **Ringkasan Perubahan:** Menghasilkan 4 aset gambar fotografi editorial AI baru berformat WebP di `public/images/`, merombak tampilan **Initial Opening Screen** dan **Project Cover Opening Screen** dengan bingkai *viewfinder* serta komposisi editorial 2 kolom, menambahkan koreografi animasi GPU (`hero-settle`, `stage-up`, `.book-reveal`/`.book-image-reveal` berbasis `[data-active="true"]`), dan meningkatkan visual serta responsivitas mobile seluruh section halaman publik (`/`) dan klien (`/portfolio/[token]`).
- **File Dibuat / Diubah:**
  - `public/images/opening-hero.webp`, `editorial-services.webp`, `editorial-advantages.webp`, `project-cover-fallback.webp` (dibuat via generasi gambar AI & dioptimasi ke WebP dengan `sharp`)
  - `app/globals.css`, `components/BookScrollContainer.tsx` (diperbarui — menambahkan `--animate-hero-settle`, `--animate-stage-up`, kelas `.book-reveal`/`.book-image-reveal` adaptif `prefers-reduced-motion`, atribut `data-active` di `<section>`, dan pager mobile adaptif `dark-overlay`)
  - `components/OpeningScreen.tsx`, `modules/public/share/components/ProjectCoverOpeningScreen.tsx` (diperbarui — tata letak lookbook 2 kolom, bingkai *viewfinder*, panel aksi obsidian, metadata foto/video proyek, sambil mempertahankan 100% gate klik-saja & `onOpenProject`)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx`, `modules/public/home/pages/PublicHomePage.tsx` (diperbarui — integrasi aset editorial `editorial-services.webp`, `editorial-advantages.webp`, fallback `project-cover-fallback.webp`, koreografi reveal, dan perapihan spacing/rasio mobile `100dvh`)
  - `modules/public/share/components/ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — `opening-hero.webp`, fallback `project-cover-fallback.webp`, hover zoom & ikon perbesar galeri, serta koreografi aktif per section)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API maupun mekanisme autentikasi; seluruh aturan Initial Opening Screen (hanya buka lewat tombol, nonaktif setelah masuk hingga refresh), Project Cover Opening Screen (wajib klik `"Buka Project"`), dan auto-close proyek saat keluar section di `/portfolio/[token]` tetap terjaga.
  - Bebas inline `style=""`, tanpa kicker di atas heading maupun kartu ganda bermasalah, selaras palet biru modern Light & Dark, serta seluruh copy berbahasa Indonesia.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh 13 rute termasuk `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Lookbook Polish & Complete AI Visual Series] - Aset `workflow-editorial` & `studio-atmosphere`, Koreografi Berlapis & Mobile 100dvh
- **Tanggal & Waktu:** 2026-12-02 21:06 WIB
- **Ringkasan Perubahan:** Melengkapi seluruh rangkaian aset fotografi editorial AI di `public/images/` dengan `studio-atmosphere.webp` dan `workflow-editorial.webp` agar semua 6 section pada `/` maupun `/portfolio/[token]` memiliki visual kohesif, memperhalus transisi book-page berlapis di `BookScrollContainer` beserta *staggered reveal* `.stage-delay-1/2`, menyelaraskan gambar OpenGraph `app/layout.tsx`, serta merapikan proporsi mobile `100dvh`.
- **File Dibuat / Diubah:**
  - `public/images/studio-atmosphere.webp`, `public/images/workflow-editorial.webp` (dibuat via generasi gambar AI & dioptimasi ke WebP dengan `sharp`)
  - `app/globals.css`, `components/BookScrollContainer.tsx` (diperbarui — menambahkan `.stage-delay-1`/`.stage-delay-2`, transisi berlapis GPU `560ms` `translate-y-[18%]/translate-y-[22%]` + skala kedalaman halus, sambil menjaga aturan inner scroll `<= 2px`)
  - `app/layout.tsx`, `components/OpeningScreen.tsx`, `modules/public/share/components/ProjectCoverOpeningScreen.tsx` (diperbarui — penyelarasan `openGraph.images` ke `/images/opening-hero.webp`, strip pratinjau editorial di folio Opening Screen desktop, dan perapihan padding/tipografi mobile `100dvh`)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx` (diperbarui — pemasangan `studio-atmosphere.webp` di `GearsSection` & fallback `PersonalInfoSection`, pemasangan `workflow-editorial.webp` di `WorkflowsSection`, pratinjau `project-cover-fallback.webp` pada blok CTA `PublicProjectsSection`, dan perapihan spacing vertikal mobile)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API, struktur rute, maupun logika akses (`/api/public/*` dan `/api/share/{token}`); seluruh aturan Opening Screen klik-saja, `"Buka Project"`, dan auto-close tetap utuh.
  - Seluruh elemen bebas inline `style=""`, konsisten palet biru modern Light & Dark tanpa AI slop, serta seluruh copy berbahasa Indonesia.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh 13 rute termasuk `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Atmospheric Backdrops & Classic Opening Preservation] - Background AI Atmosferik & Perombakan Section Konten `/` & `/portfolio/[token]`
- **Tanggal & Waktu:** 2026-12-02 21:26 WIB
- **Ringkasan Perubahan:** Mengembalikan/mempertahankan tampilan maupun mekanisme **Initial Opening Screen** dan **Project Cover Opening Screen** klasik, menghasilkan 3 aset gambar AI khusus background atmosferik di `public/images/` (`bg-editorial-blue.webp`, `bg-lookbook-atmosphere.webp`, `bg-studio-depth.webp`), membangun komponen reusable `SectionEditorialBackdrop` berbingkai *viewfinder*, menghapus gambar AI dari dalam card, serta merombak seluruh 8 section konten agar beranimasi GPU halus dan nyaman pada mobile `100dvh` (+ ruang aman footer di atas pager mobile).
- **File Dibuat / Diubah:**
  - `public/images/bg-editorial-blue.webp`, `bg-lookbook-atmosphere.webp`, `bg-studio-depth.webp` (dibuat via generasi gambar AI & dioptimasi ke WebP dengan `sharp`)
  - `modules/public/home/components/SectionEditorialBackdrop.tsx` (dibuat — lapisan background atmosferik adaptif Light/Dark + scrim kontras + bingkai *viewfinder* tipis tanpa inline `style=""`)
  - `components/OpeningScreen.tsx`, `modules/public/share/components/ProjectCoverOpeningScreen.tsx`, `modules/public/home/pages/PublicHomePage.tsx`, `app/layout.tsx` (diperbarui — pemulihan tampilan klasik `opening-cover.webp`/`studio-backdrop.jpg` & `BrandLogo` dengan tetap menjaga gate klik-saja dan `"Buka Project"` + auto-close)
  - `modules/public/home/components/LookbookHeader.tsx`, `PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx`, `modules/public/share/components/ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — pemasangan `SectionEditorialBackdrop` di balik konten, pembersihan card dari gambar AI, `pb-16 md:pb-4` footer mobile, dan koreografi `.book-reveal`/`.book-image-reveal`)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API maupun mekanisme autentikasi; seluruh aturan `OpeningScreen` (klik tombol saja, hilang setelah masuk hingga refresh), `ProjectCoverOpeningScreen` (`"Buka Project"`, skip scroll, auto-close saat keluar section), serta *inner scroll* `<= 2px` tetap utuh.
  - Bebas inline `style=""`, bebas AI slop, kontras tinggi di mode Light & Dark, dan seluruh copy berbahasa Indonesia.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh 13 rute termasuk `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Section Asset Curation & Editorial Motion Polish] - Audit Aset `public/images/` & Peningkatan Section Konten `/` & `/portfolio/[token]`
- **Tanggal & Waktu:** 2026-12-02 21:44 WIB
- **Ringkasan Perubahan:** Mengaudit seluruh aset di `public/images/`, menghapus duplikat tak terpakai (`opening-hero.webp`), menerapkan seluruh 11 aset aktif secara kontekstual pada section konten di luar `OpeningScreen` dan `ProjectCoverOpeningScreen` (dengan menjaga kedua komponen pembuka tersebut sepenuhnya tanpa perubahan), menambahkan utilitas animasi GPU `.book-reveal-scale` dan `.book-line-reveal`, menambah proteksi swipe horizontal di `BookScrollContainer`, serta merapikan penomoran bab dan proporsi mobile `100dvh`.
- **File Dibuat / Diubah:**
  - `public/images/opening-hero.webp` (dihapus — duplikat tak terpakai agar 100% dari 11 file di `public/images/` aktif terpakai)
  - `app/globals.css`, `components/BookScrollContainer.tsx` (diperbarui — menambahkan `.book-reveal-delay-4`, `.book-reveal-scale`, `.book-line-reveal` adaptif `prefers-reduced-motion`, guard swipe horizontal `touchStartXRef`, serta penomoran 2 digit pada pager mobile)
  - `modules/public/home/components/LookbookHeader.tsx`, `SectionEditorialBackdrop.tsx` (diperbarui — dukungan prop `chapterLabel`, bingkai *viewfinder* lebih tajam, dan lapisan radial lembut Light/Dark)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx` (diperbarui — tata letak editorial bernomor bab `01`–`06`, pemasangan `editorial-services.webp`, `editorial-advantages.webp`, `studio-atmosphere.webp`, `workflow-editorial.webp`, serta `project-cover-fallback.webp` pada fallback proyek & CTA undangan akses, serta penyesuaian tinggi mobile `100dvh`)
  - `modules/public/share/components/ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — `chapterLabel`, fallback video/foto `project-cover-fallback.webp`, nomor bingkai galeri + `animate-modal-in` lightbox, tanpa menyentuh `OpeningScreen` atau `ProjectCoverOpeningScreen`)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API, struktur rute, maupun mekanisme gate `OpeningScreen` klik-saja, `"Buka Project"`, skip scroll, dan auto-close pada `/portfolio/[token]`.
  - Seluruh elemen bebas inline `style=""`, kontras tinggi di mode Light & Dark, tanpa kicker ALL-CAPS, serta seluruh copy berbahasa Indonesia.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 11 aset aktif, 0 file tak terpakai, 0 rujukan hilang.
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh 13 rute termasuk `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Total Editorial Content Refactor] - Adopsi Gaya `.agents/preference` untuk Seluruh Section di Luar Opening Screen
- **Tanggal & Waktu:** 2026-12-03 18:11 WIB
- **Ringkasan Perubahan:** Mengadopsi kekuatan gaya editorial eksentrik dari `.agents/preference` (tipografi display terkondensasi `Big_Shoulders`, tekstur kertas arsip `.editorial-paper-surface`, triptych darkroom 3 kolom, grid poster tonal 4-varian, ledger garis putus-putus dengan bingkai barok & botani, kamera masking tangga 3-langkah `.clip-camera-steps`, pohon alur kerja *speech-pill* zig-zag, *contact sheet* foto lead + grid, dan poster penutup two-tone `"TERIMA KASIH"`) ke dalam arsitektur App Router + TanStack Query + Zod serta palet biru fotografi modern (Light & Dark Mode) untuk seluruh section konten di luar `OpeningScreen` dan `ProjectCoverOpeningScreen`.
- **File Dibuat / Diubah:**
  - `public/images/` (disalin 8 aset dari `.agents/preference/public/images/`: `paper.jpg`, `intro-bg.jpg`, `intro-portrait.jpg`, `frame.webp`, `frame-photo.jpg`, `monstera.webp`, `camera.jpg`, `closing-man.webp`; dihapus `editorial-advantages.webp` & `studio-atmosphere.webp` sehingga tepat 17 aset aktif terpakai seluruhnya)
  - `app/layout.tsx`, `app/globals.css` (diperbarui — menambahkan font Google `Big_Shoulders` `--font-big-shoulders-display` -> `--font-display`, `.editorial-paper-surface` Light/Dark, `.clip-camera-steps`, `.book-reveal-left`, `.book-reveal-right`, serta reset `prefers-reduced-motion`)
  - `modules/public/home/components/LookbookHeader.tsx`, `SectionEditorialBackdrop.tsx` (diperbarui — penambahan prop `tone="on-dark"` untuk kanvas gelap `PersonalInfoSection` dan penyesuaian layering `z-0`)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx`, `modules/public/home/pages/PublicHomePage.tsx` (diperbarui — refactor total komposisi & animasi GPU seluruh 6 section publik + `themeVariant: 'dark-overlay'` di section profil, sambil mempertahankan 100% gate `OpeningScreen` & aturan proyek publik tanpa video/galeri)
  - `modules/public/share/components/ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — refactor stage video darkroom `REEL`, galeri *contact-sheet* foto utama + grid `4/5` dengan lightbox `animate-modal-in`, serta pembaruan `projects-empty`, tanpa mengubah `OpeningScreen`, `ProjectCoverOpeningScreen`, `openedProjectIds`, maupun auto-close)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak menyalin `src/`, routing terpisah, maupun SweetAlert2 dari `.agents/preference`; seluruh fetch API (`GET /api/public/*`, `GET /api/share/{token}`), validasi Zod, aturan *inner scroll* `<= 2px` di `BookScrollContainer`, serta mekanisme `OpeningScreen` dan `ProjectCoverOpeningScreen` tetap 100% utuh.
  - Bebas inline `style=""` dan seluruh copy berbahasa Indonesia.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode (`app/`, `components/`, `modules/`, `utils/`): 17 file aktif, 0 file tak terpakai, 0 rujukan hilang.
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh 13 rute termasuk `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Light Paper Depth & Dedicated Closing "Terima Kasih" Section] - Section Penutup 100dvh di `/` & `/portfolio/[token]`
- **Tanggal & Waktu:** 2026-12-03 18:28 WIB
- **Ringkasan Perubahan:** Memperkuat visibilitas tekstur kertas arsip (`paper.jpg`) & wash latar mode Light di `app/globals.css` dan `SectionEditorialBackdrop.tsx` agar latar terang tampak bertekstur elegan seperti referensi, memisahkan "Terima Kasih" menjadi **1 section penuh (`100dvh`) tersendiri** (`ClosingThankYouSection`) baik di `/` (Bagian `07 / 07`) maupun di `/portfolio/[token]` (`Penutup`) dengan memanfaatkan foto utama `personal_information` dari database (serta fallback aman `closing-man.webp`), tanpa menyentuh `OpeningScreen` maupun `ProjectCoverOpeningScreen`.
- **File Dibuat / Diubah:**
  - `app/globals.css`, `modules/public/home/components/SectionEditorialBackdrop.tsx` (diperbarui — menaikkan opasitas substrat `.editorial-paper-surface::before` di mode Light ke `0.88` dan menyesuaikan *sheer porcelain-sapphire scrim* agar tekstur kertas tampil nyata dengan kontras teks terjaga)
  - `modules/public/home/components/ClosingThankYouSection.tsx` (dibuat — section penutup `100dvh` full-bleed bertema two-tone Oxford Blue & Deep Obsidian dengan foto utama `profile_image_url` dari DB di atmosfer pita biru & bingkai potret museum — fallback `/images/closing-man.webp` — beserta tombol WhatsApp/Email/Sosial dan `"Kembali ke Profil"`)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx`, `modules/public/home/pages/PublicHomePage.tsx` (diperbarui — penomoran `01 / 07`..`07 / 07`, perapihan strip CTA di `PublicProjectsSection`, serta penambahan section `thank-you` di `/`)
  - `modules/public/share/components/ProjectImagesGallerySection.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — transisi akhir galeri ke `"Lanjut ke Penutup"` dan penambahan section `thank-you` pada `/portfolio/[token]`, sambil menjaga `OpeningScreen`, `ProjectCoverOpeningScreen`, `openedProjectIds`, dan auto-close 100% utuh)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API backend Go maupun skema Zod; seluruh teks tetap berbahasa Indonesia tanpa inline `style=""`.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode (`app/`, `components/`, `modules/`, `utils/`): 17 file aktif, 0 file tak terpakai, 0 rujukan hilang.
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh 13 rute termasuk `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Closing Backdrop Refinement] - Aset Lokal untuk Latar Pita Atas `ClosingThankYouSection`
- **Tanggal & Waktu:** 2026-12-03 19:17 WIB
- **Ringkasan Perubahan:** Mengganti lapisan gambar background atmosferik pita biru atas pada `ClosingThankYouSection` dari `profile_image_url` (DB) menjadi aset lokal `/images/bg-editorial-blue.webp` agar latar penutup selalu stabil dan selaras palet biru studio, sembari mempertahankan bingkai potret fokus di latar depan (`profile_image_url` dengan fallback `/images/closing-man.webp`).
- **File Dibuat / Diubah:**
  - `modules/public/home/components/ClosingThankYouSection.tsx` (diperbarui — lapisan background pita atas memakai `/images/bg-editorial-blue.webp`)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API backend Go maupun `OpeningScreen.tsx` / `ProjectCoverOpeningScreen.tsx`. Bebas inline `style=""`.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0; seluruh 13 rute terkompilasi penuh).


## [Font Override & MetadataBase Warning Fix] - Eliminasi Warning Build & Dev Next.js
- **Tanggal & Waktu:** 2026-12-03 19:32 WIB
- **Ringkasan Perubahan:** Menghilangkan warning `metadataBase property in metadata export is not set` dan warning `Failed to find font override values for font Big Shoulders` pada `next build` / `next dev` dengan menambahkan `metadataBase` dan mengganti font display kondensasi `Big_Shoulders` (yang metrik fallbacks-nya belum tersedia di Next.js 16) menjadi `Antonio` (proporsi tinggi terkondensasi serupa dengan metrik fallback lengkap).
- **File Dibuat / Diubah:**
  - `app/layout.tsx`, `app/globals.css` (diperbarui — `metadataBase` via `NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'` dan font `Antonio` `--font-editorial-display` -> `--font-display`)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah API, tata letak, maupun perilaku komponen; seluruh aplikasi membangun tanpa satu pun warning.
- **Verifikasi:**
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute terkompilasi penuh).


## [Fine-Art Photography Monograph Redesign] - Perombakan Total Section Konten `/` & `/portfolio/[token]`
- **Tanggal & Waktu:** 2026-12-03 19:51 WIB
- **Ringkasan Perubahan:** Merombak total seluruh section konten di luar `OpeningScreen` dan `ProjectCoverOpeningScreen` menuju gaya **Avant-Garde Fine-Art Photography Monograph** yang selaras langsung dengan kemewahan kedua opening screen: membuang chrome kotak ganda, border kartu berdempetan, *speech-bubble*, bingkai barok, cutout dekoratif, dan latar keruh; menggantinya dengan ritme bergantian *Darkroom Obsidian* (`#080c15`/`#090e1a`/`#070b14`) dan *Light Gallery* bersih, tipografi skulptural `Newsreader` (normal & *italic*), animasi tirai GPU `.book-curtain-reveal`, serta tata letak asimetris per section.
- **File Dibuat / Diubah:**
  - `public/images/` (membersihkan 7 aset dekoratif yang dihapus sehingga tepat **10 aset aktif** terpakai seluruhnya tanpa sisa menganggur)
  - `app/layout.tsx`, `app/globals.css` (diperbarui — menyatukan kembali tipografi ke `Newsreader` + `Plus_Jakarta_Sans` dengan `metadataBase`, menghapus `--font-display`/`.editorial-paper-surface`, serta menambahkan `.book-curtain-reveal` GPU + reset `prefers-reduced-motion`)
  - `modules/public/home/components/LookbookHeader.tsx`, `SectionEditorialBackdrop.tsx` (diperbarui / dihapus — header mengambang minimalis transparan dan penghapusan chrome *viewfinder* berlapis)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx`, `ClosingThankYouSection.tsx`, `modules/public/home/pages/PublicHomePage.tsx` (diperbarui — perombakan asimetris tiap bab, *Interactive Editorial Index* pada layanan, manifesto bertangga, *darkroom* 3-step kamera pada perangkat, *blueprint tree step-by-step*, grid pameran proyek berjenjang, kolofon penutup gelap dengan latar `/images/bg-editorial-blue.webp`, dan sinkronisasi `themeVariant: 'dark-overlay'`)
  - `modules/public/share/components/ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — ruang pemutaran video *screening room* gelap, galeri cetak murni tanpa ikon/badge penutup foto + lightbox darkroom, tanpa mengubah `OpeningScreen`, `ProjectCoverOpeningScreen`, `hasEntered`, `openedProjectIds`, maupun *auto-close*)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API backend Go (`GET /api/public/*`, `GET /api/share/{token}`), skema Zod, aturan *inner scroll* `<= 2px` di `BookScrollContainer`, maupun mekanisme `OpeningScreen` dan `ProjectCoverOpeningScreen`. Bebas inline `style=""` dan seluruh teks berbahasa Indonesia.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 10 file aktif, 0 tidak terpakai, 0 hilang.
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute termasuk `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Theme Consistency, SVG Optics Backdrop & Shutter Motion] - Konsistensi Light/Dark Penuh & Latar Optik SVG Animasi
- **Tanggal & Waktu:** 2026-12-03 20:01 WIB
- **Ringkasan Perubahan:** Menyelaraskan 100% seluruh section konten pada `/` dan `/portfolio/[token]` agar konsisten mengikuti tema Light maupun Dark secara utuh (`Light = Light semua`, `Dark = Dark semua`, kecuali `OpeningScreen` dan `ProjectCoverOpeningScreen` yang dibiarkan utuh), merancang komponen latar vektor optik fotografi animasi `EditorialCameraCanvas` (4 varian: `aperture`, `optics`, `grid`, `horizon`), serta memperkuat koreografi animasi GPU dengan `.book-title-reveal`, shutter wipe `.book-curtain-reveal`, `.optics-orbit`, `.optics-drift`, dan transisi folio `660ms` di `BookScrollContainer`.
- **File Dibuat / Diubah:**
  - `app/globals.css`, `components/BookScrollContainer.tsx` (diperbarui — menambahkan keyframe `optics-orbit`, `optics-drift`, `.book-title-reveal`, peningkatan `.book-curtain-reveal`, reset `prefers-reduced-motion`, serta transisi folio `660ms` + slide label navigasi desktop)
  - `modules/public/home/components/EditorialCameraCanvas.tsx` (dibuat — latar vektor SVG arsitektural bertema lensa/diafragma, skala exposure, fokus medium-format `6x7`, dan register film `35mm` yang beranimasi hanya saat section aktif dan adaptif Light/Dark tanpa inline `style=""`)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx`, `ClosingThankYouSection.tsx`, `modules/public/home/pages/PublicHomePage.tsx` (diperbarui — konversi penuh ke token adaptif `bg-canvas`/`bg-surface-subtle`/`text-ink`, penyematan `EditorialCameraCanvas` + `.book-title-reveal`, dan pembersihan `themeVariant: 'dark-overlay'` agar konsisten Light/Dark di semua bab)
  - `modules/public/share/components/ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — konsistensi tema penuh Light/Dark pada halaman detail/video & galeri dengan `EditorialCameraCanvas`, tanpa menyentuh `OpeningScreen` maupun `ProjectCoverOpeningScreen`)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API backend Go, skema Zod, gate `OpeningScreen`, `ProjectCoverOpeningScreen`, `openedProjectIds`, *auto-close*, maupun aturan *inner scroll* `<= 2px`. Bebas inline `style=""`.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 10 file aktif, 0 tidak terpakai, 0 hilang.
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute termasuk `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Perimeter Backdrop Harmony] - Penyederhanaan Latar SVG Optik agar Serasi & Tidak Mengganggu Keterbacaan
- **Tanggal & Waktu:** 2026-12-03 20:13 WIB
- **Ringkasan Perubahan:** Merancang ulang `EditorialCameraCanvas` dengan prinsip *Perimeter Framing + Sacred Quiet Center* (elemen optik digeser ke tepi/sudut luar tanpa garis melintas area tengah konten dan tanpa animasi putar terus-menerus), serta mengganti `.optics-orbit`/`.optics-drift` di `app/globals.css` dengan `.book-canvas-enter` yang tenang saat pergantian bab.
- **File Dibuat / Diubah:**
  - `app/globals.css` (diperbarui — menghapus `.optics-orbit`/`.optics-drift`, menambahkan `.book-canvas-enter` beserta reset `prefers-reduced-motion`)
  - `modules/public/home/components/EditorialCameraCanvas.tsx` (diperbarui — lengkung sudut kanan atas/bawah, skala fokal & register film margin luar, 4 crop-mark sudut `grid`, cahaya terarah tunggal)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Konsistensi penuh Light/Dark dan seluruh mekanik `BookScrollContainer`, `OpeningScreen`, serta `ProjectCoverOpeningScreen` tetap 100% utuh; bebas inline `style=""`.
- **Verifikasi:**
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute termasuk `/`, `/_not-found`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]`, dan `/dashboard/*` terkompilasi penuh).


## [Header Mobile Fix & 7-Variant Animated Concept Backdrops] - Perbaikan Logo Double Mobile, Header Bersih & Latar Optik Animasi per Konsep Halaman
- **Tanggal & Waktu:** 2026-12-03 20:26 WIB
- **Ringkasan Perubahan:** Menghapus tampilan nomor bab `01 / 07` dari `LookbookHeader`, memperbaiki bug logo ganda di mobile dengan wrapper responsif (`inline-flex sm:hidden` & `hidden sm:inline-flex` agar tidak ditimpa `inline-flex` internal `BrandLogo`), merapikan responsivitas header mobile (`max-w-[130px] truncate`, `whitespace-nowrap`), serta menghadirkan 7 varian latar SVG animasi kontekstual per section di `EditorialCameraCanvas` (terjangkar di margin/ruang kosong tepi tanpa memotong area baca tengah).
- **File Dibuat / Diubah:**
  - `modules/public/home/components/LookbookHeader.tsx` (diperbarui — hapus `chapterLabel`, perbaiki bug double-logo mobile, perapihan padding & truncation mobile)
  - `app/globals.css` (diperbarui — menambahkan 7 animasi GPU aktif-halaman `.bg-slow-spin`, `.bg-aura-breathe`, `.bg-bokeh-float`, `.bg-bokeh-float-alt`, `.bg-focus-pulse`, `.bg-flow-dash`, `.bg-film-advance` + reset `prefers-reduced-motion`)
  - `modules/public/home/components/EditorialCameraCanvas.tsx` (diperbarui — 7 varian konsep: `profile`, `services`, `advantages`, `gears`, `workflows`, `projects`, `closing`)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx`, `ClosingThankYouSection.tsx`, `modules/public/home/pages/PublicHomePage.tsx` (diperbarui — hubungkan varian konsep & bersihkan prop `chapterLabel`)
  - `modules/public/share/components/ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — hubungkan varian `projects`, hapus variabel tak terpakai `formattedTotal`, bersihkan prop `chapterLabel`)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Tidak mengubah kontrak API backend Go, `OpeningScreen`, `ProjectCoverOpeningScreen`, `openedProjectIds`, *auto-close*, maupun *inner scroll* `<= 2px`. Bebas inline `style=""`.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 10 file aktif, 0 tidak terpakai, 0 hilang.
  - Pemeriksaan `Select-String -Pattern "style="` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan 0 temuan (exit code 0).
  - `npm run lint` lulus (exit code 0, **0 warning**).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute terkompilasi penuh).


## [Default Dark, Clean Closing Canvas, True Ratio Portrait & Grid Header/Footer Lock] - Pemolesan Final Layout & Mode Default
- **Tanggal & Waktu:** 2026-12-03 20:44 WIB
- **Ringkasan Perubahan:** Mengatur Dark Mode sebagai tema default (`app/layout.tsx` & `components/ThemeToggle.tsx`), membersihkan garis lekukan/lingkaran serta garis horizon SVG pada bagian Penutup `"Terima Kasih"` sehingga hanya mempertahankan atmosfer warna dan pencahayaan tenang (`EditorialCameraCanvas`), mempertahankan rasio asli foto potret DB secara utuh dan tinggi penuh tanpa *cropping* `aspect-*` maupun masker gradien menutupi foto (`PersonalInfoSection` & `ClosingThankYouSection` dengan `object-contain`), serta mengunci posisi header dan footer pada baris atas dan bawah di seluruh section konten menggunakan CSS Grid `grid min-h-dvh grid-rows-[auto_1fr_auto]` (`shrink-0` header/footer dan menghapus `animate-page-reveal` dari kontainer luar `ProjectDetailVideoSection`) agar bebas *glitch* ketika *loading* atau perpindahan halaman tanpa `fixed`/`sticky`.
- **File Dibuat / Diubah:**
  - `app/layout.tsx`, `components/ThemeToggle.tsx` (diperbarui — default Dark Mode via `html.dark`, `THEME_INIT_SCRIPT` `t!=='light'`, dan fallback SSR `'dark'`)
  - `modules/public/home/components/EditorialCameraCanvas.tsx` (diperbarui — menghapus SVG lingkaran/garis horizon pada `variant === 'closing'`)
  - `modules/public/home/components/LookbookHeader.tsx` (diperbarui — menambahkan `shrink-0`)
  - `modules/public/home/components/PersonalInfoSection.tsx`, `modules/public/home/components/ClosingThankYouSection.tsx` (diperbarui — potret DB rasio asli penuh tinggi `object-contain` tanpa *cropping*, grid row `auto_1fr_auto`, `shrink-0` footer)
  - `modules/public/home/components/ServicesSection.tsx`, `AdvantagesSection.tsx`, `GearsSection.tsx`, `WorkflowsSection.tsx`, `PublicProjectsSection.tsx`, `modules/public/share/components/ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui — layout `grid min-h-dvh grid-rows-[auto_1fr_auto]` + `shrink-0` footer agar header & footer terkunci rapi tanpa `fixed`/`sticky`)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - `components/OpeningScreen.tsx` dan `modules/public/share/components/ProjectCoverOpeningScreen.tsx` tidak disentuh 100%; kontrak API backend Go tidak berubah; bebas inline `style=""`.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 10 file aktif, 0 tidak terpakai, 0 hilang.
  - Pemeriksaan `Select-String -Pattern 'style='` pada `app/`, `components/`, `modules/`, dan `utils/` mengembalikan `STYLE_HITS=0` (exit code 0).
  - `npm run lint` lulus (exit code 0, **0 warning**).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute termasuk `/`, `/_not-found`, `/dashboard/*`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]` terkompilasi penuh).


## [Skeleton Loading, Persistent Grid Header/Footer, Scoped Theme Mode & Mouse Interactivity] - Peningkatan Interaksi, Skeleton & Pemisahan Mode
- **Tanggal & Waktu:** 2026-12-03 21:12 WIB
- **Ringkasan Perubahan:**
  1. Memisahkan tema default dan penyimpanan preferensi antara rute publik (`/`, `/portfolio/[token]` -> default **Dark**, `pbc_theme_public`) dan rute admin (`/pbc-login`, `/dashboard/*` -> default **Light**, `pbc_theme_admin`) via `lib/theme.ts`, `app/layout.tsx`, `lib/query-provider.tsx`, dan `components/ThemeToggle.tsx`.
  2. Menghadirkan skeleton loading penuh untuk data maupun foto (`components/SkeletonImage.tsx` dengan `.pbc-skeleton-shimmer` dan deteksi cache gambar, `SectionLoadingSkeleton` bervarian `split`/`cards`/`timeline`, serta `ShareLoadingScreen` berskeleton penuh) agar foto tidak memakai aset `public/images/` saat masih loading.
  3. Mengangkat `<LookbookHeader>` dan footer navigasi ke level persisten `BookScrollContainer` (`grid h-dvh w-full grid-rows-[auto_1fr_auto]`) sehingga header selalu diam di atas dan footer diam di bawah tanpa *glitch* saat perpindahan section, dengan lapisan overlay `z-40` untuk menjaga `ProjectCoverOpeningScreen` tetap penuh layar.
  4. Menyeragamkan latar bagian Penutup `"Terima Kasih"` memakai `EditorialCameraCanvas variant="profile"` yang sama dengan Section 1 serta menghapus aset tak terpakai `public/images/bg-editorial-blue.webp`.
  5. Menghilangkan label angka bab `01 — / 02 — / 03 —` dan indikator angka bab di seluruh section konten.
  6. Menambahkan interaksi mouse sinematik (`requestAnimationFrame` reticle optik & *ambient light*, `.mouse-parallax-slow`/`.mouse-parallax-deep` pada `EditorialCameraCanvas`, `SpotlightCard` & `TiltMediaFrame` dengan sudut viewfinder, sorotan *node* & konektor alur kerja saat di-*hover*, serta kapsul `"Perbesar"` pada galeri proyek).
- **File Dibuat / Diubah:**
  - `lib/theme.ts`, `components/SkeletonImage.tsx`, `components/InteractiveSurface.tsx` (dibuat)
  - `app/layout.tsx`, `app/globals.css`, `lib/query-provider.tsx`, `components/ThemeToggle.tsx`, `components/BookScrollContainer.tsx` (diperbarui)
  - `modules/public/home/components/{LookbookHeader,EditorialCameraCanvas,SectionState,PersonalInfoSection,ServicesSection,AdvantagesSection,GearsSection,WorkflowsSection,PublicProjectsSection,ClosingThankYouSection}.tsx`, `modules/public/home/pages/PublicHomePage.tsx` (diperbarui)
  - `modules/public/share/components/{ShareStatusScreen,ProjectDetailVideoSection,ProjectImagesGallerySection}.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui)
  - `public/images/bg-editorial-blue.webp` (dihapus karena sudah tidak dipakai)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - `components/OpeningScreen.tsx` dan `modules/public/share/components/ProjectCoverOpeningScreen.tsx` tetap 100% utuh dan tidak disentuh; kontrak API Go tidak berubah; bebas inline `style=""`.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 9 file aktif, 0 tidak terpakai, 0 hilang.
  - Pemeriksaan `Select-String -Pattern 'style='` pada `app/`, `components/`, `modules/`, `lib/`, dan `utils/` mengembalikan `STYLE_HITS=0` (exit code 0).
  - `npm run lint` lulus (exit code 0, **0 warning**).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute termasuk `/`, `/_not-found`, `/dashboard/*`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]` terkompilasi penuh).


## [Transparent Header, Footer Removal, Top Scroll Reset, Opening Screen Sync & Service Hover Parity] - Penyeragaman Opening Screen, Header Transparan Non-Sticky & Interaksi Layanan
- **Tanggal & Waktu:** 2026-12-03 21:31 WIB
- **Ringkasan Perubahan:**
  1. Menghapus bar footer dari tampilan section publik dan mengganti kontrol navigasi mobile menjadi tombol pill Up & Down kaca yang seragam dengan `ProjectCoverOpeningScreen` (`components/BookScrollContainer.tsx`).
  2. Mengembalikan `<LookbookHeader>` ke aliran normal masing-masing section dengan latar transparan (`bg-transparent`, tidak `sticky`/`fixed`) disertai transisi `.lookbook-header-flow` di `app/globals.css` agar tidak berkedip/*glitch* ketika berpindah section (`useOptionalBookScroll()`).
  3. Memastikan setiap perpindahan bagian (baik ke atas, ke bawah, lompatan indikator bab, maupun pembukaan proyek) selalu mereset posisi ke paling atas (`scrollTop = 0` di `BookScrollContainer.tsx`).
  4. Menyeragamkan `components/OpeningScreen.tsx` dengan seluruh halaman publik lainnya: menggunakan `LookbookHeader` transparan (`"Portofolio"`), tema adaptif default **Dark Mode** (`bg-canvas text-ink` + `pbc_theme_public`), `EditorialCameraCanvas variant="profile"`, `SkeletonImage`, tipografi `Newsreader`, dan tombol CTA `"Buka Portfolio"`.
  5. Memperbarui kartu layanan di `ServicesSection.tsx` agar gaya visual & hover card (`SpotlightCard`, angka serif miring, garis pemisah atas `border-primary/50`, dan pergeseran judul + `ArrowUpRight`) selaras dengan `AdvantagesSection.tsx` ("Pendekatan di Balik Lensa").
  6. Menambahkan tombol inline `"Kembali ke Awal"` pada `ClosingThankYouSection.tsx` dan merapikan `ProjectDetailVideoSection.tsx`, `ProjectImagesGallerySection.tsx`, `PublicHomePage.tsx`, serta `SharedPortfolioPage.tsx`.
- **File Dibuat / Diubah:**
  - `app/globals.css`, `components/BookScrollContainer.tsx`, `components/OpeningScreen.tsx` (diperbarui)
  - `modules/public/home/components/{LookbookHeader,PersonalInfoSection,ServicesSection,AdvantagesSection,GearsSection,WorkflowsSection,PublicProjectsSection,ClosingThankYouSection}.tsx`, `modules/public/home/pages/PublicHomePage.tsx` (diperbarui)
  - `modules/public/share/components/{ProjectDetailVideoSection,ProjectImagesGallerySection}.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - `modules/public/share/components/ProjectCoverOpeningScreen.tsx` tetap tidak disentuh; kontrak API Go tidak berubah; bebas inline `style=""`.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 9 file aktif, 0 tidak terpakai, 0 hilang.
  - Pemeriksaan `Select-String -Pattern 'style='` pada `app/`, `components/`, `modules/`, `lib/`, dan `utils/` mengembalikan `STYLE_HITS=0` (exit code 0).
  - `npm run lint` lulus (exit code 0, **0 warning**).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute termasuk `/`, `/_not-found`, `/dashboard/*`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]` terkompilasi penuh).


## [Services & Gears Hover Polish, Portfolio Header Title, Thank You Clean-up & Smoother Transitions] - Pemolesan Layanan, Perangkat Interaktif & Transisi Halus
- **Tanggal & Waktu:** 2026-12-03 22:13 WIB
- **Ringkasan Perubahan:**
  1. Menyamakan `ServicesSection.tsx` persis seperti `AdvantagesSection.tsx` (grid 2 kolom dengan kartu hover `SpotlightCard`, angka serif miring, garis pemisah atas, tanpa *auto-active*, tanpa ikon panah, serta menghapus keterangan `figcaption` di bawah foto).
  2. Memperbarui `GearsSection.tsx`: menghapus thumbnail dari daftar kartu kanan, lalu menampilkan foto, judul, dan deskripsi perangkat secara dinamis di kolom kiri hanya ketika kartu di-*hover* (desktop) atau diketuk (mobile).
  3. Mengubah judul header Section 1 pada `PersonalInfoSection.tsx` dari `"Tentang Fotografer"` menjadi `"Portofolio"`.
  4. Menghapus teks dedikasi `"Disiapkan khusus untuk ..."` dari bagian Penutup `ClosingThankYouSection.tsx` pada `/portfolio/[token]` (`SharedPortfolioPage.tsx`), sambil mempertahankannya pada `OpeningScreen`.
  5. Menghaluskan transisi antar halaman pada `/` dan `/portfolio/[token]` (`BookScrollContainer.tsx`: durasi `820ms`, kurva `cubic-bezier(0.16,1,0.3,1)`, pergeseran vertikal lebih tenang `-6%`/`+8%`, skala `0.98`/`0.985`, `will-change-[transform,opacity]` pada section di dekat viewport aktif, serta penyelarasan kurva di `app/globals.css` dan `components/OpeningScreen.tsx`).
- **File Dibuat / Diubah:**
  - `modules/public/home/components/{ServicesSection,GearsSection,PersonalInfoSection,ClosingThankYouSection}.tsx` (diperbarui)
  - `modules/public/share/pages/SharedPortfolioPage.tsx` (diperbarui)
  - `components/BookScrollContainer.tsx`, `components/OpeningScreen.tsx`, `app/globals.css` (diperbarui)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - `modules/public/share/components/ProjectCoverOpeningScreen.tsx` tetap tidak disentuh; kontrak API Go tidak berubah; bebas inline `style=""`.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 9 file aktif, 0 tidak terpakai, 0 hilang.
  - Pemeriksaan `Select-String -Pattern 'style='` pada `app/`, `components/`, `modules/`, `lib/`, dan `utils/` mengembalikan `STYLE_HITS=0` (exit code 0).
  - `npm run lint` lulus (exit code 0, **0 warning**).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute termasuk `/`, `/_not-found`, `/dashboard/*`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]` terkompilasi penuh).


## [Services Stacked Layout, Gears Stepped Mask & Click/Hover Reset, Opening Screen Clean-up & 60fps GPU Transitions] - Penyempurnaan Interaksi Layanan, Perangkat & Transisi GPU
- **Tanggal & Waktu:** 2026-12-03 22:25 WIB
- **Ringkasan Perubahan:**
  1. Mengembalikan susunan kartu di `ServicesSection.tsx` ke layout vertikal atas-bawah (`space-y-4`, `lg:col-span-7` + `lg:col-span-5`) sembari mempertahankan gaya kartu `SpotlightCard` yang seragam dengan `AdvantagesSection.tsx`.
  2. Menambahkan paragraf pembuka di bawah judul `"Perangkat Produksi"` pada `GearsSection.tsx`, mempertahankan bentuk masker 3-langkah `.clip-camera-steps` (`#pbc-camera-steps`) secara konsisten ketika isi gambar berubah saat kartu di-*hover* atau diklik, mereset active state kembali ke default saat hover keluar (`onMouseLeave`) atau klik di luar daftar kartu (`pointerdown` di luar `listRef`).
  3. Menghapus prop & tampilan dedikasi `"Disiapkan khusus untuk ..."` dari `OpeningScreen.tsx` dan `SharedPortfolioPage.tsx`.
  4. Mengoptimalkan transisi pindah halaman ke animasi GPU murni (`translate3d` + `opacity` `560ms` tanpa *clip-path* dan tanpa skala section penuh, `.book-section-layer` dengan CSS containment, serta menjeda sementara animasi latar selama `data-transitioning="true"`).
- **File Dibuat / Diubah:**
  - `modules/public/home/components/{ServicesSection,GearsSection}.tsx` (diperbarui)
  - `components/{OpeningScreen,BookScrollContainer}.tsx`, `modules/public/share/pages/SharedPortfolioPage.tsx`, `app/globals.css` (diperbarui)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - `modules/public/share/components/ProjectCoverOpeningScreen.tsx` tetap tidak disentuh; kontrak API Go tidak berubah; bebas inline `style=""`.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 9 file aktif, 0 tidak terpakai, 0 hilang.
  - Pemeriksaan `Select-String -Pattern 'style='` pada `app/`, `components/`, `modules/`, `lib/`, dan `utils/` mengembalikan `STYLE_HITS=0` (exit code 0).
  - `npm run lint` lulus (exit code 0, **0 warning**).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, **0 warning**, seluruh 13 rute termasuk `/`, `/_not-found`, `/dashboard/*`, `/icon.svg`, `/pbc-login`, `/portfolio/[token]` terkompilasi penuh).


## [Vercel Production Readiness] - Konfigurasi Deployment Vercel, SEO, Security Headers & Halaman Error
- **Tanggal & Waktu:** 2026-12-05 16:04 WIB
- **Ringkasan Perubahan:** Menyiapkan proyek frontend agar siap di-deploy ke **Vercel** secara langsung tanpa warning maupun kebocoran indeks halaman privat: menambahkan resolver URL dinamis Vercel (`lib/site-url.ts`), rute SEO & privasi (`app/robots.ts`, `app/sitemap.ts`), *security headers* dan `X-Robots-Tag: noindex, nofollow` + format gambar AVIF/WebP pada `next.config.ts`, halaman `app/not-found.tsx` dan `app/error.tsx` berbahasa Indonesia, `vercel.json` (`sin1`), `engines.node >= 20.9.0` di `package.json`, `.vercel` di `.gitignore`, pembaruan `.env.example`, serta panduan deploy `README.md`.
- **File Dibuat / Diubah:**
  - `lib/site-url.ts`, `app/robots.ts`, `app/sitemap.ts`, `app/not-found.tsx`, `app/error.tsx`, `vercel.json`, `README.md` (dibuat)
  - `app/layout.tsx`, `next.config.ts`, `package.json`, `.gitignore`, `.env.example` (diperbarui)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **API, UI & Dampak Keamanan:**
  - Menambahkan header keamanan (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`) serta perlindungan `X-Robots-Tag: noindex, nofollow` untuk `/portfolio/*`, `/pbc-login`, dan `/dashboard/*`; bebas inline `style=""`.
- **Verifikasi:**
  - Audit `public/images/` vs rujukan `/images/` pada kode: 9 file aktif, 0 tidak terpakai, 0 hilang.
  - Pemeriksaan `Select-String -Pattern 'style='` pada `app/`, `components/`, `modules/`, `lib/`, dan `utils/` mengembalikan `STYLE_HITS=0` (exit code 0).
  - `npm run lint` lulus (exit code 0, **0 warning**).
  - `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` (dijalankan di luar sandbox agar `next/font/google` dapat mengunduh font & menyelesaikan write endpoint Turbopack) lulus (exit code 0, **0 warning**, seluruh 15 rute termasuk `/robots.txt`, `/sitemap.xml`, dan `/_not-found` terkompilasi penuh).


## [API Contract Audit & Media Upload Fix] - Penyelarasan Kontrak Backend Go & Direct Presigned Upload 2-Tahap
- **Tanggal & Waktu:** 2026-12-07 21:00 WIB
- **Ringkasan Perubahan:** Mengaudit seluruh API client, skema Zod, alur unggah media, serta halaman publik/admin/share terhadap `API_CONTRACT.md` untuk memperbaiki kegagalan unggah gambar/video sementara CRUD database berhasil, sekaligus menuntaskan seluruh ketidaksesuaian payload ketat backend Go (`decodeStrictJSON` / `DisallowUnknownFields`).
- **Akar Masalah Unggah Media yang Ditemukan & Diperbaiki:**
  1. Payload `POST /api/admin/media/presign-upload` sebelumnya mengirim field tidak dikenal (`folder`, `file_name`, `mime_type`, `file_size`) dan tidak mengirim `purpose` (`profile` | `gear` | `project_cover` | `project_gallery` | `project_video`). Diperbarui mengirim `PresignUploadRequest` ketat (`purpose`, `project_id?`, `content_type`, `size_bytes`, `filename?`) dengan normalisasi ekstensi & MIME (termasuk `.mov` -> `video/quicktime`).
  2. Batas gambar diselaraskan ke **3 MiB (`3_145_728` byte)** sesuai batas keras backend, dengan kompresi & penurunan dimensi iteratif via Canvas API agar gambar dari perangkat otomatis berada di bawah 3 MiB sebelum presigning.
  3. Menghapus pemanggilan endpoint fiktif (`POST /api/admin/profile/image`, `POST /api/admin/gears/{id}/image`, `PUT/POST /api/admin/projects/{id}/cover`, `PUT/POST/DELETE /api/admin/projects/{id}/video`, `GET /api/admin/projects/{id}/images`, `PATCH/DELETE /api/admin/project-images/{imageId}`).
  4. Seluruh unggah gambar Profil (`PUT /api/admin/profile` + `remove_profile_image`), Perangkat (`POST/PUT /api/admin/gears` dengan gambar wajib saat create), Sampul/Video Proyek (`POST/PUT /api/admin/projects` via `ProjectJSONRequest` + `remove_cover_image`/`remove_video`), serta Galeri Proyek (`GET /api/admin/projects/{id}` & batch `POST /api/admin/projects/{id}/images` dengan `AddProjectImagesJSONRequest` `{ images: [...] }` berespons array) kini menggunakan alur 2-tahap presigned upload resmi.
- **Ketidaksesuaian Non-Media yang Turut Diperbaiki:**
  - `advantages`: `PATCH /api/admin/advantages/reorder` mengirim `{ items: [{ id, sort_order }] }` tanpa `ordered_ids` ataupun `PUT`.
  - `services` & `workflows`: Mewajibkan `description` non-kosong di formulir Zod maupun payload JSON.
  - `share-links`: Memisahkan payload `CreateShareLinkRequest` (tanpa `is_active`, `expires_at` wajib di masa mendatang, `allowed_project_ids: []` diizinkan untuk semua proyek publik) vs `PATCH`, memetakan `ip_rules`, `first_seen_at`, `endpoint_accessed`, `was_blocked`, `block_reason`, dan `accessed_at` di skema & modal detail IP, serta memperjelas pesan error kebijakan IP ketat & HTTP `415`/`413`.
- **File Diubah / Dihapus:**
  - `utils/image-validation.ts`, `utils/media-processor.ts`, `lib/api-client.ts` (diperbarui; helper `uploadAdminImageFile` yang usang dihapus)
  - `modules/dashboard/profile/{profile.schema.ts,profile.api.ts,profile.hooks.ts,pages/ProfilePage.tsx}` (diperbarui)
  - `modules/dashboard/gears/{gears.schema.ts,gears.api.ts,gears.hooks.ts,components/GearFormModal.tsx,pages/GearsPage.tsx}` (diperbarui)
  - `modules/dashboard/projects/{projects.schema.ts,projects.api.ts,projects.hooks.ts,components/ProjectFormModal.tsx,components/ProjectGalleryModal.tsx,pages/ProjectsPage.tsx}` (diperbarui)
  - `modules/dashboard/advantages/{advantages.api.ts,advantages.schema.ts}`, `modules/dashboard/services/{services.api.ts,services.schema.ts}`, `modules/dashboard/workflows/{workflows.api.ts,workflows.schema.ts}`, `modules/dashboard/overview/overview.api.ts` (diperbarui)
  - `modules/dashboard/share-links/{share-links.schema.ts,share-links.api.ts,components/ShareLinkFormModal.tsx,components/ShareLinkDetailModal.tsx,pages/ShareLinksPage.tsx}` (diperbarui)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **Verifikasi:**
  - Pemeriksaan statis: `STYLE_HITS=0`, 9 file aset di `public/images/` utuh.
  - `npm run lint` dan `npx tsc --noEmit` lulus (exit code 0, tanpa warning/error).
  - `npm run build` dijalankan setelah pembersihan `.next` untuk memastikan seluruh 15 rute terkompilasi penuh.


## [API Contract Execution — Commit 82fe598] - Refaktor Gears 1-to-Many & Penyelarasan Penuh Kontrak Backend (48 Route)
- **Tanggal & Waktu:** 2026-12-07 21:36 WIB
- **Ringkasan Perubahan:** Menjalankan seluruh perintah dari `API_CONTRACT.md` terbaru (commit backend `82fe598`, 48 route): menyetel `.env.example` ke URL backend produksi, menambahkan pembersihan cookie sesi + redirect otomatis ke `/pbc-login` saat respons `401 Unauthorized` di rute admin browser, menambahkan dukungan `purpose: "gear_item"` dan `gear_id` pada presigned upload, merefaktor penuh modul `Gears` (publik dan CMS) dari struktur datar menjadi hierarki 1-to-many kategori (`gears`) + child items (`gear_items`), serta menyelaraskan batas karakter ketat JSON (`bio` 5000, `brand_name` default, `services`/`workflows` 4000, edit tautan klien kedaluwarsa).
- **File Dibuat / Diubah:**
  - `.env.example` (diperbarui ke `https://demo-portfolio-brian-chandra-backen.vercel.app`)
  - `lib/api-client.ts` (penanganan `401` hapus cookie `pbc_admin_token` & redirect ke `/pbc-login`)
  - `utils/media-processor.ts` (penambahan `purpose: 'gear_item'` dan `gear_id` di `PresignUploadRequest`)
  - `modules/public/home/{home.schema.ts,home.api.ts,components/GearsSection.tsx}` (refaktor ke `PublicGear` berisi `items: PublicGearItem[]`; foto/detail tampil dinamis saat hover/tap pada kategori atau tombol unit item dan kembali ke `/images/camera.jpg` saat keluar)
  - `modules/dashboard/gears/{gears.schema.ts,gears.api.ts,gears.hooks.ts,components/GearFormModal.tsx,components/GearItemFormModal.tsx,pages/GearsPage.tsx}` (refaktor kategori murni JSON `POST/PUT/DELETE /api/admin/gears` dan CRUD child item `POST/PUT/DELETE /api/admin/gears/{id}/items*` via `purpose: 'gear_item'`)
  - `modules/dashboard/overview/pages/DashboardOverviewClient.tsx`, `modules/dashboard/profile/{profile.schema.ts,profile.api.ts}`, `modules/dashboard/services/services.schema.ts`, `modules/dashboard/workflows/workflows.schema.ts`, `modules/dashboard/share-links/{share-links.api.ts,pages/ShareLinksPage.tsx}`
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md`
- **Verifikasi:**
  - Audit statis: `STYLE_HITS=0`, nol URL backend lama (hanya `https://demo-portfolio-brian-chandra-backen.vercel.app`), 9 file `public/images/` lengkap.
  - `npm run lint` dan `npx tsc --noEmit` lulus (exit code 0).
  - `npm run build` lulus (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Gears Active Item Image Polish] - Pratinjau Foto dari `gear_items` Aktif di `/` & `/portfolio/[token]`
- **Tanggal & Waktu:** 2026-12-07 21:41 WIB
- **Ringkasan Perubahan:** Menyempurnakan tampilan gambar perangkat pada section `GearsSection` (yang dipakai oleh `/` dan `/portfolio/[token]`) agar selalu memprioritaskan gambar dari `gear_items` berstatus aktif tanpa *flicker* saat berpindah antar pill item maupun saat mengarahkan kursor pada kartu kategori.
- **File Diubah:**
  - `modules/public/share/share.schema.ts` (memfilter item perangkat aktif dan mengurutkan berdasarkan `sort_order ASC` saat payload `share` menyertakan `gears`)
  - `modules/public/home/components/GearsSection.tsx` (normalisasi kategori/item aktif, `getDefaultActiveItem()` memilih item aktif pertama yang memiliki `image_url`, pemindahan `onMouseEnter`/`onMouseLeave` ke level kartu kategori agar bebas kedipan di celah antar tombol item, indikator urutan item aktif, serta klik luar kartu kembali ke `/images/camera.jpg`)
- **Verifikasi:** `STYLE_HITS=0`, `npm run lint`, `npx tsc --noEmit`, dan `npm run build` lulus (exit code 0, seluruh 15 rute terkompilasi).


## [Auto Video & Image Compressor + Project CMS Audit Fixes] - Kompresi Media Otomatis di Browser & Penyempurnaan Modul Proyek
- **Tanggal & Waktu:** 2026-12-07 22:10 WIB
- **Ringkasan Perubahan:** Menambahkan kompresor video otomatis di browser untuk file > 5 MB agar pasti memenuhi batas 5 MB backend (`5_242_880` byte), meningkatkan batas input gambar mentah hingga 40 MB dengan kompresi otomatis `<= 3 MiB`, sekaligus menerapkan seluruh temuan analisa modul Admin Project & Project Images.
- **File Dibuat / Diubah:**
  - `utils/video-compressor.ts` (dibuat — Web Worker inline Turbopack-safe dengan `@ffmpeg/core@0.12.6` UMD lazy-loaded hanya saat video `> 5 MB`, 2-pass adaptive bitrate/resolusi ke MP4 `<= 5 MB`, progress tracking, dan `AbortSignal`)
  - `utils/image-validation.ts` & `utils/media-processor.ts` (diperbarui — batas input gambar mentah 40 MB dengan fallback 960px/quality 0.42 untuk menjaga output `<= 3 MiB`; batas input video mentah 80 MB & helper `needsVideoCompression`)
  - `modules/dashboard/projects/projects.schema.ts` (diperbarui — validasi `event_date` `YYYY-MM-DD`, tambahan skema & tipe pagination `AdminProjectsPageResult`)
  - `modules/dashboard/projects/projects.api.ts` & `projects.hooks.ts` (diperbarui — `fetchAdminProjectsPage`, satu UUID presign bersama saat create, omit `slug` kosong pada `PUT`, penguncian `cover_has_watermark` bila sampul tidak diganti, pesan error `409 Conflict` khusus slug, progress bertahap kompresi video & penyimpanan galeri)
  - `modules/dashboard/projects/components/{ProjectFormModal.tsx,ProjectGalleryModal.tsx}` & `pages/ProjectsPage.tsx` (diperbarui — UI progres + `<progress>` & tombol `"Batalkan Proses"`, tombol `"Batalkan Pilihan"` cover/video, `<source type=...>`, live `editingProjectId` anti-URL basi, filter `Semua`/`Publik`/`Draf`/`Pilihan` & pagination, dirty-state & tombol pindah urutan cepat Naik/Turun pada galeri)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **Verifikasi:** `STYLE_HITS=0`, `npm run lint`, `npx tsc --noEmit`, dan `npm run build` seluruhnya lulus (exit code 0, semua 15 rute terkompilasi bersih).


## [Video Compressor 500 MB & WORKERFS] - Peningkatan Batas Upload Video ke 500 MB dengan Pembacaan Zero-Copy `WORKERFS`
- **Tanggal & Waktu:** 2026-12-07 22:17 WIB
- **Ringkasan Perubahan:** Menaikkan batas maksimal input video mentah sebelum kompresi otomatis dari 80 MB menjadi **500 MB**, dan menambahkan dukungan *zero-copy mount* (`WORKERFS`) pada Web Worker FFmpeg agar berkas video besar hingga 500 MB dapat dibaca bertahap oleh WASM tanpa menyalin seluruh file ke RAM `MEMFS`.
- **File Diubah:**
  - `utils/media-processor.ts` (`MAX_RAW_VIDEO_INPUT_BYTES` dinaikkan ke `500 * 1024 * 1024` & pesan validasi diperbarui ke 500 MB)
  - `utils/video-compressor.ts` (menambahkan perintah `MOUNT_FILE` & `UNMOUNT_DIR` berbasis `core.FS.filesystems.WORKERFS` dengan fallback otomatis ke `MEMFS`)
  - `modules/dashboard/projects/components/ProjectFormModal.tsx` (memperbarui teks bantuan ke batas 500 MB)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **Verifikasi:** `STYLE_HITS=0`, `npm run lint`, `npx tsc --noEmit`, dan `npm run build` lulus (exit code 0, seluruh 15 rute terkompilasi bersih).



## [Responsive & Compact 100dvh Polish] - Perbaikan Audit Browser (Desktop, Tablet, Mobile) & Penataan Ringkas Section
- **Tanggal & Waktu:** 2026-12-07 23:20 WIB
- **Ringkasan Perubahan:** Menerapkan seluruh 6 temuan audit browser Chrome DevTools (`1440×900`, `768×1024`, `390×844`) pada `/` dan `/portfolio/[token]` sekaligus merancang ulang kartu Layanan, Keunggulan, Perangkat, Alur Kerja, dan Galeri Proyek agar ringkas, proporsional, dan sebisa mungkin muat dalam `max 100dvh` di Desktop, Tablet, maupun Mobile.
- **File Diubah:**
  - `components/OpeningScreen.tsx` (menghapus `aria-hidden={!isOpen}` sambil mempertahankan `inert={!isOpen}` serta mem-blur elemen fokus aktif sebelum dismiss untuk mencegah peringatan fokus Chrome)
  - `modules/public/share/components/ProjectCoverOpeningScreen.tsx` (membungkus `BrandLogo` dalam span responsif agar tidak tampil ganda di 390px, menambah `whitespace-nowrap shrink-0` pada lencana `"Proyek X dari Y"`, menambah `priority` gambar sampul, dan memberi jarak aman bawah `pb-24` untuk pill navigasi mobile)
  - `modules/public/home/components/LookbookHeader.tsx` (memadatkan padding vertikal header `py-2.5 sm:py-3.5`)
  - `modules/public/home/components/ServicesSection.tsx` & `AdvantagesSection.tsx` (menghapus seluruh penomoran `01/02`, menghapus *caption* `"Observasi & Ketepatan Rasa / 35mm"` di bawah foto `AdvantagesSection`, menghapus stagger `sm:even:mt-8`, dan menata ulang menjadi kisi 2 kolom kartu `SpotlightCard` yang ringkas dan proporsional mendekati `<= 100dvh`)
  - `modules/public/home/components/GearsSection.tsx` (menghapus penomoran kategori, menghilangkan *nested scroll* di mobile/tablet, dan memadatkan kartu kategori & pill item dengan tetap mempertahankan masker `.clip-camera-steps` beserta interaksi hover/tap)
  - `modules/public/home/components/WorkflowsSection.tsx`, `PersonalInfoSection.tsx`, `ClosingThankYouSection.tsx`, `PublicProjectsSection.tsx`, `ProjectDetailVideoSection.tsx` (memadatkan tipografi/jarak vertikal, menambahkan `priority` pada potret/sampul utama, dan menetapkan ruang bawah aman `pb-24` agar bebas tabrakan dengan pill `^ v` mobile maupun tepi bawah tablet)
  - `modules/public/share/components/ProjectImagesGallerySection.tsx` (mengubah galeri mobile dari 1 kolom menjadi *masonry* 2 kolom `columns-2 sm:columns-3 lg:columns-4`, memperbesar foto lightbox pada mobile dengan memindahkan tombol Prev/Next ke baris kontrol bawah di `< sm`, serta menyembunyikan teks petunjuk `Esc` di mobile)
  - `.agents/docs/ARCHITECTURE.md`, `.agents/docs/AI_WORKLOG.md` (diperbarui)
- **Verifikasi:**
  - Audit statis: `STYLE_HITS=0`, seluruh 9 aset `public/images/` aktif terpakai.
  - `npm run lint` dan `npx tsc --noEmit` lulus (exit code 0, tanpa warning/error).
  - `npm run build` lulus penuh di Turbopack (exit code 0, seluruh 15 rute terkompilasi bersih).



## [Editorial Monograph Redesign] - Rombak Tata Letak & Gaya Konten Publik (`/`) dan `/portfolio/[token]` Bebas Kotak SaaS
- **Tanggal & Waktu:** 2026-12-07 23:42 WIB
- **Ringkasan Perubahan:** Merombak total tata letak dan komposisi visual seluruh section publik `/` dan `/portfolio/[token]` menjadi monograf fotografi editorial — mempertahankan palet Oxford/Sapphire Blue + Obsidian-Navy/Porcelain + Warm Champagne, tema Light/Dark, `EditorialCameraCanvas`, dan mekanika `BookScrollContainer` `100dvh`, sambil menghapus kotak-kotak kartu bergaya SaaS, menaikkan dominasi fotografi, dan memberi ritme visual berbeda pada setiap bab agar muat rapi di `<= 100dvh`.
- **File Diubah:**
  - `components/OpeningScreen.tsx` (*framed full-bleed monograph cover* terpusat dengan bingkai arsitektural tipis, tipografi `Newsreader` monumental, dan tombol `rounded-[2px]`)
  - `modules/public/home/components/PersonalInfoSection.tsx` (potret berbingkai alas tonal hingga `76dvh` di desktop, nama monograf, kontak *unboxed* dengan pemisah `/`)
  - `modules/public/home/components/ServicesSection.tsx` (membalik ritme: plat editorial dominan `74dvh` di kiri, kisi 2 kolom *unboxed hairline ledger* tanpa angka dan tanpa kotak di kanan)
  - `modules/public/home/components/AdvantagesSection.tsx` (komposisi panoramik horizontal penuh di atas dengan judul pada vignette gelap bawah + kisi manifesto terbuka 3 kolom tanpa kotak, tanpa angka, dan tanpa *caption*)
  - `modules/public/home/components/GearsSection.tsx` (masker `.clip-camera-steps` diperbesar hingga `400px`, plakat spesifikasi tergaris, serta daftar kategori *unboxed* berpenanda garis kiri Warm Champagne dan tag item minimalis dengan titik fokus aktif)
  - `modules/public/home/components/WorkflowsSection.tsx` (diagram pohon bercabang horizontal selang-seling atas/bawah di desktop agar semua tahap muat rapi dalam `100dvh`, serta vertical spine bersih di mobile/tablet tanpa kotak)
  - `modules/public/home/components/PublicProjectsSection.tsx` (pameran galeri foto `16/10` *unboxed* berujung tegas `rounded-[2px]`, lencana `"Kurasi Pilihan"` di pojok foto, dan pita CTA penuh tanpa kotak)
  - `modules/public/home/components/ClosingThankYouSection.tsx` (kolofon monograf `"Terima Kasih."` berpotret alas tonal + caption `Nama — 2026`)
  - `modules/public/share/components/{ProjectCoverOpeningScreen,ProjectDetailVideoSection,ProjectImagesGallerySection}.tsx` (bingkai arsitektural tipis & judul besar pada sampul proyek, *cinema letterbox screening frame* tanpa kotak kartu untuk video highlight, serta tepi fine-art `rounded-[2px]` pada galeri 2–4 kolom)
  - `.agents/docs/{ARCHITECTURE.md,AI_WORKLOG.md}` (diperbarui)
- **Verifikasi:**
  - Audit statis: `STYLE_HITS=0`, seluruh 9 aset `public/images/` aktif terpakai.
  - `npm run lint` dan `npx tsc --noEmit` lulus (exit code 0, tanpa warning/error).
  - `npm run build` lulus penuh di Turbopack (exit code 0, seluruh 15 rute terkompilasi bersih).



## [Interaction & Top-Aligned Layout Polish] - Interaksi Hover Elegan & Konten Section Mulai dari Atas
- **Tanggal & Waktu:** 2026-12-07 23:58 WIB
- **Ringkasan Perubahan:** Konten tiap section publik `/` dan `/portfolio/[token]` kini dimulai dari atas (di bawah header) dengan jarak proporsional (`pt-3 sm:pt-8 lg:pt-[6dvh]`, grid `items-start`) alih-alih diposisikan di tengah vertikal. Menambahkan sistem interaksi hover sederhana namun elegan di `app/globals.css` (hanya aktif di perangkat `hover: hover` & `pointer: fine`, mengikuti `prefers-reduced-motion`):
  - `.pbc-sweep-item` + `.pbc-sweep-title` / `.pbc-sweep-desc` / `.pbc-sweep-tick`: garis Warm Champagne menyapu dari kiri ke kanan di atas item, judul bergeser halus 6px & berubah warna, tick aksen memanjang, deskripsi menjadi lebih kontras.
  - `.pbc-dim-list`: saat satu item di-hover, item lain meredup (`opacity 0.42`) via `:has(> :hover)` sehingga fokus jatuh ke item aktif (Layanan, Pendekatan, Perangkat, Alur Kerja, Proyek, Galeri).
  - `.pbc-btn-sheen`: kilau cahaya tipis menyapu tombol utama (Buka Portfolio, WhatsApp, Buka Project).
  - `.pbc-link-host` + `.pbc-link-sweep`: garis bawah tautan email/sosial terisi dari kiri saat hover/fokus.
- **File Diubah:** `app/globals.css`, `components/OpeningScreen.tsx`, `modules/public/home/components/{PersonalInfoSection,ServicesSection,AdvantagesSection,GearsSection,WorkflowsSection,PublicProjectsSection,ClosingThankYouSection}.tsx`, `modules/public/share/components/{ProjectCoverOpeningScreen,ProjectDetailVideoSection,ProjectImagesGallerySection}.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npm run lint`, `npx tsc --noEmit`, dan `npm run build` lulus.


## [Optical Lumen Cards] - Hover Highlight Kartu Bebas Garis di Layanan, Pendekatan & Perangkat
- **Tanggal & Waktu:** 2026-12-08 18:15 WIB
- **Ringkasan Perubahan:** Menghapus seluruh garis pembatas statis dan efek sapuan garis pada kartu di **Layanan** (`ServicesSection`), **Pendekatan** (`AdvantagesSection`), dan **Perangkat** (`GearsSection`), menggantinya dengan efek **Optical Lumen Hover Highlight Card** (`SpotlightCard` `variant="lumen"` + CSS `.pbc-lumen-card`): sorotan cahaya ganda Warm Champagne & Sapphire mengikuti kursor, bingkai tepi optik 1px yang hanya berpendar mengikuti kursor via CSS `mask-composite: exclude`, kemiringan perspektif mikro `±2.2°` (*zero on touch*), serta peredupan lembut kartu tetangga (`.pbc-dim-list`).
- **File Diubah:** `components/InteractiveSurface.tsx`, `app/globals.css`, `modules/public/home/components/{ServicesSection,AdvantagesSection,GearsSection}.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, 9 aset `public/images/` utuh, `npm run lint` lulus (0 error/warning), `npx tsc --noEmit` lulus, dan `npm run build` lulus (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Services Readability & Advantages Mobile Image Fix] - Keterbacaan Penuh Layanan & Perbaikan Gambar Mobile Pendekatan
- **Tanggal & Waktu:** 2026-12-08 18:25 WIB
- **Ringkasan Perubahan:**
  1. Meningkatkan UX baca pada **Layanan** (`ServicesSection`): menghapus `line-clamp-3` agar deskripsi layanan tampil penuh (`whitespace-pre-line`, `13.5px`–`14px` dengan `leading-[1.65]`), melebarkan kontainer ke `max-w-7xl` (`lg:col-span-4` foto / `lg:col-span-8` konten), mengatur tata letak adaptif (`grid-cols-1` bila `<= 3` item atau `sm:grid-cols-2` dengan `sm:last:odd:col-span-2` bila `>= 4` item), serta menambahkan titik fokus Warm Champagne pada judul sambil mempertahankan penuh efek `SpotlightCard variant="lumen"`.
  2. Memperbaiki bug gambar tidak tampil di mobile pada **Pendekatan di Balik Lensa** (`AdvantagesSection`): mengganti `min-h-[185px]` pada `TiltMediaFrame` menjadi tinggi eksplisit `h-[195px] sm:h-[225px] lg:h-[34dvh]` serta menambahkan `priority` dan `wrapperClassName="!absolute inset-0"` pada `<SkeletonImage>` agar `height: 100%` tidak kolaps menjadi `0px` pada viewport `< 640px`.
- **File Diubah:** `modules/public/home/components/{ServicesSection,AdvantagesSection}.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, 9 aset `public/images/` utuh, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Profile & Closing Tablet/Mobile Choreography] - Penataan Ulang Grid 12-Kolom Tanpa Memotong Rasio Potret Vertikal
- **Tanggal & Waktu:** 2026-12-08 18:45 WIB
- **Ringkasan Perubahan:** Mengubah komposisi grid **Profil** (`PersonalInfoSection`) dan **Terima Kasih** (`ClosingThankYouSection`) di mobile (`< 768px`) dan tablet (`768px–1023px`) menggunakan `grid-cols-12` sehingga foto potret vertikal tetap tampil 100% dalam rasio alaminya tanpa terpotong dan tanpa menumpuk memakan ruang kosong:
  - **Mobile (`< md`):** *Asymmetric editorial masthead* pada baris pertama — judul serif besar (+ tagline pada Profil) di kiri (`col-span-6` / `sm:col-span-7`) sejajar berdampingan dengan foto potret vertikal di kanan (`col-span-6 col-start-7` / `sm:col-span-5 sm:col-start-8`, `max-h-[34dvh]`), diikuti bio, garis pemisah, dan tombol kontak penuh di baris kedua (`col-span-12 row-start-2`).
  - **Tablet (`md`):** Memajukan tata letak split editorial 2 kolom ke `md:` (`md:col-span-7` kiri + potret `md:col-span-5 md:row-span-2` di kanan hingga `62dvh`/`58dvh`), sejajar proporsional dengan tampilan desktop (`lg:`).
  - **Desktop (`lg+`):** Dipertahankan identik dengan sebelumnya (`lg:max-h-[76dvh]` pada Profil dan `lg:max-h-[68dvh]` pada Penutup).
- **File Diubah:** `modules/public/home/components/{PersonalInfoSection,ClosingThankYouSection}.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, 9 aset `public/images/` utuh, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Full-Bleed Magazine Cover — Profile & Closing] - Tata Letak Sampul Majalah Penuh untuk Mobile & Tablet
- **Tanggal & Waktu:** 2026-12-08 18:56 WIB
- **Ringkasan Perubahan:** Mengubah layout **Mobile (`< 768px`)** dan **Tablet (`768px–1023px`)** pada **Profil** (`PersonalInfoSection`) dan **Terima Kasih** (`ClosingThankYouSection`) menjadi **Full-Bleed Magazine Cover** — mempertahankan tampilan **Desktop (`>= 1024px`)** identik seperti sebelumnya (`lg:col-span-7` kiri + `lg:col-span-5` potret alas tonal di kanan), sementara pada layar `< lg`:
  - Foto potret vertikal tampil penuh layar (`lg:hidden`, `object-cover object-[50%_20%]`) dengan bingkai arsitektural tipis (`inset-3 sm:inset-5`) tanpa tertutup ornamen `EditorialCameraCanvas` di atas wajah.
  - Dilapisi *scrim* tipis di atas untuk kontras `LookbookHeader` serta gradasi bawah adaptif Dark Mode (`#060a14`) dan Light Mode (`bg-canvas`) sehingga seluruh teks nama/kolofon, bio/pesan penutup, serta tombol kontak tersusun rapi & mudah dibaca di bagian bawah sampul (`pb-24` clearance untuk pill navigasi mobile).
- **File Diubah:** `modules/public/home/components/{PersonalInfoSection,ClosingThankYouSection}.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, 9 aset `public/images/` utuh, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Gears Mobile & Tablet Showcase Stage] - Stage Pratinjau Horizontal Seimbang di Perangkat Produksi
- **Tanggal & Waktu:** 2026-12-08 19:03 WIB
- **Ringkasan Perubahan:** Memperbaiki tampilan **Perangkat Produksi** (`GearsSection`) di mobile dan tablet agar gambar `.clip-camera-steps` tampil proporsional dan menyatu rapi:
  - Pada `< lg` (*Mobile & Tablet*), judul `"Perangkat Produksi"` tampil di atas, diikuti *showcase stage* horizontal penuh berlatar `bg-surface/45` yang menyandingkan gambar masker kamera 3-langkah (`col-span-6 sm:col-span-5`, `priority` + `wrapperClassName="!absolute inset-0"`) dengan plakat nama & detail spesifikasi aktif di kanannya (`col-span-6 sm:col-span-7`).
  - Daftar kategori `SpotlightCard variant="lumen"` di bawahnya kini tampil 1 kolom di mobile (`< sm`) dan 2 kolom rapi di tablet (`sm:grid-cols-2`), sambil tetap menjaga tata letak desktop (`lg+`) persis seperti semula (`lg:col-span-5` di kiri & `lg:col-span-7` daftar vertikal dengan `max-h-[60dvh]` di kanan).
- **File Diubah:** `modules/public/home/components/GearsSection.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, 9 aset `public/images/` utuh, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Gears Preview Crossfade & Rectangular Mobile/Tablet Frame] - Bingkai Kotak, Ringkas Tanpa Angka/Unit & Transisi Mulus
- **Tanggal & Waktu:** 2026-12-08 19:33 WIB
- **Ringkasan Perubahan:** Menyempurnakan **Perangkat Produksi** (`GearsSection`) agar tampil lebih bersih, bebas kedipan saat berganti foto, dan proporsional di semua ukuran layar:
  1. **Bingkai kotak di Mobile & Tablet (`< lg`):** Menambahkan utilitas `.clip-camera-steps-lg` di `app/globals.css` (`@media (min-width: 1024px)`) sehingga pada mobile & tablet gambar pratinjau memakai bingkai kotak rapi `aspect-[4/3] rounded-[2px]`, sementara masker 3-langkah `#pbc-camera-steps` tetap tampil ikonik di desktop.
  2. **Transisi *crossfade* mulus saat hover & klik:** Membangun komponen `GearPreviewCrossfade` dua lapis (`baseLayer` + lapisan masuk baru) dengan animasi `opacity` & *scale-settle* `500ms` tanpa mengosongkan gambar di layar saat pengguna berpindah kategori atau pill perangkat.
  3. **Bebas angka, bebas label `unit`, dan deskripsi singkat di Mobile/Tablet:** Menghapus label `{gear.items.length} unit` dari seluruh kartu kategori, menyembunyikan counter `• 01 / 03` di `< lg` (`hidden lg:inline`), serta meringkas pengantar & deskripsi aktif/bawaan (`line-clamp-2 lg:line-clamp-none`).
- **File Diubah:** `app/globals.css`, `modules/public/home/components/GearsSection.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, 9 aset `public/images/` utuh, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Curated Services & Workflow Imagery] - Penerapan Foto Layanan Responsif & Foto Workflow Baru
- **Tanggal & Waktu:** 2026-12-08 19:58 WIB
- **Ringkasan Perubahan:**
  1. Memperbarui **Layanan & Liputan** (`ServicesSection`) agar menampilkan foto vertikal (`/images/services-option-vertikal.jpeg`, `1728×2304`) pada desktop (`lg+`) dan foto horizontal (`/images/services-option-horizontal.jpeg`, `2688×1512`) pada tablet serta mobile (`< lg`) dengan rasio yang proporsional (`aspect-[16/9] sm:aspect-[2/1] lg:aspect-auto lg:h-[70dvh]`).
  2. Memperbarui **Alur Kerja Terstruktur** (`WorkflowsSection`) menggunakan foto `/images/workflow2.jpeg` (`2688×1512`) dengan rasio bingkai `aspect-[16/9] sm:aspect-[21/9] lg:aspect-[16/8]` agar proporsi horizontal 16:9 tampil jernih tanpa terpotong berlebihan.
- **File Diubah:** `modules/public/home/components/{ServicesSection,WorkflowsSection}.tsx`, `.agents/docs/{ARCHITECTURE.md,AI_WORKLOG.md}`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Advantages Bento Grid & Optical AF-Lock Cards] - Penyempurnaan Kartu Pendekatan di Balik Lensa
- **Tanggal & Waktu:** 2026-12-08 20:11 WIB
- **Ringkasan Perubahan:** Memperkuat karakter fotografi editorial pada kartu **Pendekatan di Balik Lensa** (`AdvantagesSection`) tanpa garis pembatas statis dan tanpa penomoran:
  - Menambahkan penataan **bento grid adaptif** (`getGridLayoutClass` & `getCardSpanClass`, termasuk komposisi 3+2 untuk 5 poin di desktop serta penyeimbang kartu terakhir di tablet agar bebas celah kosong), dalam kontainer `max-w-7xl` yang selaras dengan `ServicesSection`.
  - Menggabungkan efek `SpotlightCard variant="lumen"` + `.pbc-dim-list` dengan **titik fokus AF-lock Warm Champagne bercahaya**, **sudut viewfinder optik** yang baru muncul halus saat hover (`.pbc-viewfinder-corner`), tipografi judul serif lebih tegas (`19px`–`21px`), dan deskripsi utuh (`whitespace-pre-line`, tanpa `line-clamp-3`) agar nyaman dibaca dalam bingkai `<= 100dvh`.
- **File Diubah:** `modules/public/home/components/AdvantagesSection.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Optical Cursor & Interactive Card Polish] - Penyelarasan Kartu Pendekatan-Layanan & Animasi Kursor/Item Lebih Hidup
- **Tanggal & Waktu:** 2026-12-08 20:19 WIB
- **Ringkasan Perubahan:**
  1. **Kartu Pendekatan = Kartu Layanan:** Menghapus sudut siku `.pbc-viewfinder-corner` pada kartu **Pendekatan di Balik Lensa** (`AdvantagesSection`) dan menyamakan kelas `.pbc-focus-dot` dengan **Layanan** (`ServicesSection`) sehingga kedua section tampil seragam dan bebas garis statis.
  2. **Sistem Kursor Dual-Velocity & Shutter Press (`BookScrollContainer`):** Memisahkan `.pbc-pointer-dot` (pelacakan instan) dari `.pbc-pointer-reticle` (cincin inersia *lerp* halus `0.17`), menambahkan status `[data-pointer-hover='card']` dengan cincin apertur putar dalam (`pbc-reticle-orbit`), serta efek *shutter press* (`scale(0.76)`) saat klik (`pointerdown`/`pointerup`).
  3. **Interaksi Item Optical Lumen (`InteractiveSurface` + `globals.css`):** Menambahkan kilau optik diagonal `.pbc-lumen-sheen` yang menyapu saat hover, paralaks magnetik `--card-tx`/`--card-ty` pada judul kartu, gelombang fokus `.pbc-focus-dot::after` (`pbc-af-ping`), efek *rack focus* menjauh pada kartu tetangga (`.pbc-dim-list`), serta *micro-lift* lembut pada pill **Perangkat** (`GearsSection`) sambil sepenuhnya nonaktif di sentuh maupun `prefers-reduced-motion`.
- **File Diubah:** `components/{BookScrollContainer,InteractiveSurface}.tsx`, `app/globals.css`, `modules/public/home/components/{ServicesSection,AdvantagesSection,GearsSection}.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Gears Last-Card Shadow Bleed Fix] - Perbaikan Pemotongan Bayangan Hover pada Item Perangkat Terakhir
- **Tanggal & Waktu:** 2026-12-08 20:25 WIB
- **Ringkasan Perubahan:** Memperbesar ruang padding dalam kontainer daftar `ul` pada **Perangkat Produksi** (`GearsSection`) menjadi `px-3 pt-3 pb-8` (`lg:px-5 lg:pt-3 lg:pb-10`, `lg:max-h-[calc(60dvh+3.25rem)]`) yang diimbangi margin negatif `-mx-3 -mt-3 -mb-8` (`lg:-mx-5 lg:-mt-3 lg:-mb-10`) agar bayangan hover difus pada kartu kategori terakhir tidak lagi terpotong batas kontainer `overflow-y-auto`.
- **File Diubah:** `modules/public/home/components/GearsSection.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Gears Debounced & Preloaded Preview] - Transisi Terjeda & TerSinkronisasi Tanpa Glitch pada Perangkat Produksi
- **Tanggal & Waktu:** 2026-12-08 20:40 WIB
- **Ringkasan Perubahan:** Menghilangkan kedipan dan *desync* foto/teks saat pengguna mengarahkan kursor cepat atau mengklik antar kategori/item pada **Perangkat Produksi** (`GearsSection`):
  1. Memisahkan sorotan aktif langsung kartu/pill (`hoveredTarget ?? selectedTarget`) dari pratinjau yang ditampilkan (`displayedTarget`) melalui pengendali `schedulePreviewChange` ber-*debounce* (`160ms` hover, `90ms` klik, `180ms` *leave*) dengan pembatalan permintaan lama (`requestIdRef`) serta pembersihan `onload`/`onerror` pada *preloader* gambar + pengaman *timeout* `3500ms`.
  2. Menunggu gambar target selesai di-*preload* (`new window.Image()`) bersama jeda transisi minimal `140ms`, lalu memperbarui foto (`GearPreviewCrossfade`) dan plakat deskripsi (`previewCategory`/`previewItem`) secara bersamaan.
  3. Menambahkan indikator loading lembut pada pratinjau (`isPreviewLoading`: lapisan shimmer tipis + ikon `Loader2` berputar di sudut kanan bawah bingkai foto, serta transisi redup lembut `translate-y-1 opacity-45` pada plakat spesifikasi) dan memindahkan `onMouseLeave` hanya ke kontainer `ul` agar perpindahan antarkartu tidak sempat memicu reset ke kondisi awal.
- **File Diubah:** `modules/public/home/components/GearsSection.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [Public Default Dark Reset on Load] - Reset Otomatis `pbc_theme_public` & Default Dark Mode Setiap Muat Ulang
- **Tanggal & Waktu:** 2026-12-08 20:51 WIB
- **Ringkasan Perubahan:** Memastikan halaman publik (`/` dan `/portfolio/[token]`) selalu menghapus key `localStorage` `pbc_theme_public` dan kembali ke **dark mode** setiap kali halaman dimuat ulang/refresh, tanpa memengaruhi persistensi tema admin (`pbc_theme_admin`):
  - `app/layout.tsx`: `THEME_INIT_SCRIPT` pada cakupan `public` langsung menambahkan kelas `dark` ke `<html>` serta memanggil `localStorage.removeItem('pbc_theme_public')`.
  - `lib/theme.ts`: menambahkan `clearPublicThemeStorage()`, memastikan `readStoredThemeForScope('public')` selalu mengembalikan `'dark'`, dan memperbarui `applyThemeForScope('public', ...)` agar tidak menyimpan preferensi publik ke `localStorage` (melainkan menghapus `pbc_theme_public`), sementara tombol toggle tema tetap bekerja selama sesi aktif sebelum refresh.
  - `lib/query-provider.tsx`: `ThemeRouteSync` menghapus `pbc_theme_public` saat berada di cakupan `public` serta mengembalikan tema ke default `dark` ketika berpindah dari rute admin ke rute publik.
- **File Diubah:** `app/layout.tsx`, `lib/theme.ts`, `lib/query-provider.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `npx tsc --noEmit` lulus, `npm run lint` lulus (0 error/warning), dan `npm run build` lulus penuh (exit code 0, seluruh 15 rute terkompilasi bersih).


## [RBAC & Flexible Menu Backend Blueprint] - Analisis Admin & Spesifikasi Skema DB + API Contract (`rbac_menu_analysis.md`)
- **Tanggal & Waktu:** 2026-12-09 17:02 WIB
- **Ringkasan Perubahan:** Menyusun dokumen analisis dan spesifikasi teknis AI-readable di root workspace ([`rbac_menu_analysis.md`](../../rbac_menu_analysis.md)) untuk membangun **Multi-User RBAC** dan **Flexible/Customizable Admin Menu** di backend Go + PostgreSQL Neon sesuai konvensi `api_contract.md`:
  - Audit gap frontend saat ini (`DashboardShell` `NAV_ITEMS` statis, `lib/auth.ts` & `dashboard/layout.tsx` penanganan `401` vs `403`, `OverviewPage` 6 fetch paralel, otorisasi dinamis `purpose` upload media).
  - Desain **39 canonical permissions** (`<resource>:<action>`), `token_version` untuk revokasi JWT instan tanpa Redis, aturan anti-lockout, serta hirarki menu fleksibel maksimal 2 level (`group`/`item`/`external`, label & ikon yang dapat diubah langsung oleh admin, `menu_roles` scoping, dan *empty group pruning*).
  - DDL migrasi PostgreSQL lengkap + seed idempoten + matriks permission seluruh `71` route (`48` eksisting + `23` route baru) + DTO TypeScript 1:1 dan contoh payload JSON.
- **File Dibuat/Diubah:** `rbac_menu_analysis.md`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** Dokumen root `rbac_menu_analysis.md` tervalidasi ada dan rapi (tanpa perubahan kode runtime TypeScript/Next.js).


## [RBAC & Flexible Admin Menu Frontend] - Implementasi Penuh Sesuai `rbac_api_contract.md`
- **Tanggal & Waktu:** 2026-12-09 17:48 WIB
- **Ringkasan Perubahan:** Mengimplementasikan sistem **Multi-User RBAC (39 Permissions, Roles, Admin Users)** dan **Flexible Admin Menu** di seluruh frontend admin sesuai kontrak backend commit `0cccee4`:
  1. **Pemisahan `401` vs `403` & Auth v2 + Logout (`POST /api/auth/logout`):** Memperbaiki `lib/auth.ts` dan `app/(dashboard)/dashboard/layout.tsx` agar hanya `401 Unauthorized` yang menghapus cookie token & redirect ke `/pbc-login?reason=expired`, sementara `403 Forbidden` mempertahankan sesi dan menampilkan `<AccessDeniedView>`. Menambahkan `lib/rbac.ts`, `AdminSessionProvider`, serta pemetaan pesan error RBAC & anti-lockout `409` di `lib/api-client.ts`.
  2. **Sidebar Dinamis 2-Level (`DashboardShell`) & Overview Terpadu (`GET /api/admin/overview`):** Mengganti `NAV_ITEMS` statis dengan render pohon `menus[]` dari `/api/admin/me` (`group` collapsible, `item` internal, `external` link, dan peta 24 ikon Lucide) serta beralih ke `GET /api/admin/overview` dengan penyembunyian otomatis metrik `null`.
  3. **Permission Guard Client-Side di Seluruh Modul CMS Eksisting:** Menambahkan guard `can(...)` / `canAny(...)` pada `profile`, `services`, `advantages`, `gears`, `workflows`, `projects` (`ProjectGalleryModal`), dan `share-links` (`ShareLinkDetailModal`).
  4. **3 Halaman Manajemen Baru:** Membangun `/dashboard/users` (CRUD, pencarian, filter status aktif, reset kata sandi, anti-lockout), `/dashboard/roles` (CRUD peran & matriks izin terkelompok per resource, proteksi `super_admin` & `is_system`), dan `/dashboard/menus` (rename label menu sistem/kustom, pemilih 24 ikon Lucide, kontrol visibilitas, pembatasan peran, reorder 2-level, & Reset Default).
- **File Dibuat/Diubah:** `lib/{rbac,auth,api-client}.ts`, `components/{AdminSessionProvider,DashboardShell,StatusFeedback}.tsx`, `app/pbc-login/page.tsx`, `app/(dashboard)/dashboard/layout.tsx`, `app/(dashboard)/dashboard/{users,roles,menus}/page.tsx`, `modules/dashboard/{auth,overview,profile,services,advantages,gears,workflows,projects,share-links,users,roles,menus}/*`, `.agents/docs/{ARCHITECTURE,AI_WORKLOG}.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus (exit code `0`), `npm run lint` lulus (exit code `0`, 0 error/warning), dan `npm run build` lulus penuh (exit code `0`, seluruh 18 rute terkompilasi bersih).


## [Admin RBAC, Menu & Modal UX Polish] - Perbaikan Fokus Modal & Penyederhanaan Form RBAC/Menu
- **Tanggal & Waktu:** 2026-12-09 18:36 WIB
- **Ringkasan Perubahan:**
  1. **Perbaikan Fokus Modal (`components/Modal.tsx`):** Memindahkan `onClose` & `closeOnEscape` ke `ref` sehingga `useEffect` pengunci fokus hanya berjalan saat modal dibuka (`[isOpen]`), serta mengarahkan fokus awal ke input form pertama yang aktif agar mengetik tidak melompat ke tombol tutup (`X`).
  2. **Sidebar Grup Tertutup Default & Judul Halaman Dinamis:** Grup menu seperti **Akses & Pengaturan** kini tertutup secara default (`expandedGroupIds` kosong), sementara judul `<h1>` pada seluruh 11 halaman dasbor serta `document.title` otomatis mengikuti label menu aktif melalui `useCurrentMenuTitle`.
  3. **Pengaturan Menu Tanpa Tambah/Hapus/Reset (`modules/dashboard/menus/*`):** Menghapus tombol *Tambah Menu*, *Reset Default*, seluruh tombol *Hapus*, serta menyembunyikan informasi teknis (`menu_key`, `Urutan 10`, `/dashboard`, `Izin: dashboard:read`), menyembunyikan seluruh field non-editable dari modal edit, menampilkan izin dengan label ramah Bahasa Indonesia (tanpa `services:read`), dan mengunci visibilitas menu penting **Akses & Pengaturan** agar selalu tampil.
  4. **Peran & Pengguna Lebih Bersih (`modules/dashboard/{roles,users}/*`):** Menghapus field `Kode Peran (Slug)` (diisi otomatis via `slugifyRoleCode(name)`), menghilangkan kode izin teknis dari daftar checkbox hak akses, menyembunyikan field/aksi yang terkunci (`super_admin` permissions, `username` saat edit, ubah aktif diri sendiri), serta menampilkan pesan peringatan ramah Bahasa Indonesia bila peran masih dipakai akun pengguna.
- **File Diubah:** `components/{Modal,AdminSessionProvider,DashboardShell}.tsx`, `modules/dashboard/menus/{menus.schema,components/MenuFormModal,pages/MenusPage}.ts*`, `modules/dashboard/roles/{roles.schema,roles.hooks,components/RoleFormModal,pages/RolesPage}.ts*`, `modules/dashboard/users/{components/UserFormModal,pages/UsersPage}.tsx`, `modules/dashboard/{overview,profile,services,advantages,gears,workflows,projects,share-links}/pages/*.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus (exit code `0`), `npm run lint` lulus (exit code `0`, 0 error/warning), dan `npm run build` lulus penuh (exit code `0`, seluruh 18 rute terkompilasi bersih).


## [Dynamic Brand Tagline] - Ganti Subtitle Hardcode "Photography" ke `profile.tagline` Database
- **Tanggal & Waktu:** 2026-12-09 18:54 WIB
- **Ringkasan Perubahan:** Menghapus default teks hardcode `"Photography"` pada subtitle logo di sidebar admin, halaman login, serta seluruh header/cover halaman publik (`/`) dan portofolio klien (`/portfolio/[token]`), dan menggantinya agar mengambil `profile.tagline` langsung dari database (`GET /api/public/profile` dan payload `profile` share link):
  - `components/BrandLogo.tsx`: default `subtitle` diubah menjadi `null` dan hanya merender subtitle bila tidak kosong.
  - `components/DashboardShell.tsx` & `modules/dashboard/auth/components/LoginForm.tsx`: menggunakan `useAdminProfileQuery()` untuk mengalirkan `brandTitle` dan `tagline` dari DB ke seluruh `<BrandLogo>` serta `document.title` dinamis tanpa akhiran `"Photography"`.
  - `modules/public/home/components/{LookbookHeader,PersonalInfoSection,ServicesSection,AdvantagesSection,GearsSection,WorkflowsSection,PublicProjectsSection,ClosingThankYouSection}.tsx`, `components/OpeningScreen.tsx`, `modules/public/home/pages/PublicHomePage.tsx`, `modules/public/share/components/{ProjectCoverOpeningScreen,ProjectDetailVideoSection,ProjectImagesGallerySection,ShareStatusScreen}.tsx`, dan `modules/public/share/pages/SharedPortfolioPage.tsx`: menambahkan serta mengalirkan prop `tagline` dari `profile.tagline` DB.
- **File Diubah:** `components/{BrandLogo,DashboardShell,OpeningScreen}.tsx`, `modules/dashboard/auth/components/LoginForm.tsx`, `modules/public/home/{components/*,pages/PublicHomePage.tsx}`, `modules/public/share/{components/*,pages/SharedPortfolioPage.tsx}`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus (exit code `0`), `npm run lint` lulus (exit code `0`, 0 error/warning), dan `npm run build` lulus penuh (exit code `0`, seluruh 18 rute terkompilasi bersih).


## [Admin Tagline & Sidebar Text Wrap] - Penambahan `tagline_admin` & Anti-Overflow Sidebar Admin
- **Tanggal & Waktu:** 2026-12-09 19:25 WIB
- **Ringkasan Perubahan:** Mengimplementasikan field `tagline_admin` sesuai [`profile_tagline_admin_update.md`](../../profile_tagline_admin_update.md) untuk memisahkan tagline area admin CMS dari tagline portofolio publik sekaligus menjaga lebar sidebar tetap rapi tanpa *horizontal scroll*:
  1. **Schema, API & Form Profil (`/dashboard/profile`):** Menambahkan `tagline_admin: string | null` (maks. `255` karakter) pada `profile.schema.ts`, `home.schema.ts`, payload `PUT /api/admin/profile` (`profile.api.ts`), dan input **Tagline Admin** tepat setelah **Tagline Publik** di `ProfilePage.tsx`.
  2. **Tagline Admin & Pembungkusan Teks Sidebar (`BrandLogo`, `DashboardShell`, `LoginForm`):** Dasbor admin & halaman login kini mengambil `profile.tagline_admin` (sementara halaman publik `/` & `/portfolio/[token]` tetap memakai `profile.tagline`). Menambahkan prop `wrapText` pada `BrandLogo.tsx` (`whitespace-normal break-words`) serta menerapkan pembungkusan teks vertikal dan `overflow-x-hidden` pada sidebar & drawer `DashboardShell.tsx` agar tagline panjang maupun label menu tidak menimbulkan overflow horizontal.
- **File Diubah:** `components/{BrandLogo,DashboardShell}.tsx`, `modules/dashboard/auth/components/LoginForm.tsx`, `modules/dashboard/profile/{profile.schema.ts,profile.api.ts,pages/ProfilePage.tsx}`, `modules/public/home/home.schema.ts`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus (exit code `0`), `npm run lint` lulus (exit code `0`, 0 error/warning), dan `npm run build` lulus penuh (exit code `0`, seluruh 18 rute terkompilasi bersih).


## [Admin Header Name & Logout Label Polish] - Tampilkan Full Name Admin & Ubah Label "Keluar"
- **Tanggal & Waktu:** 2026-12-09 19:36 WIB
- **Ringkasan Perubahan:** Menyederhanakan tampilan identitas pengguna di header & drawer dasbor admin serta memperjelas label aksi keluar:
  1. Menghapus awalan `"Masuk sebagai"` pada header desktop & kartu pengguna drawer mobile di `components/DashboardShell.tsx` sehingga hanya menampilkan nama lengkap admin di samping lencana peran, serta menambahkan fallback `studioProfile?.full_name` khusus untuk Super Admin apabila `admin.full_name` kosong di database agar tidak jatuh ke username mentah (`brian.chandra`).
  2. Mengubah seluruh label `"Keluar Sesi"` menjadi `"Keluar"` (tombol sidebar desktop, tooltip saat sidebar diciutkan, tombol drawer mobile, serta konfirmasi `"Ya, Keluar"` pada modal keluar).
- **File Diubah:** `components/DashboardShell.tsx`, `.agents/docs/AI_WORKLOG.md`.
- **Verifikasi:** `STYLE_HITS=0`, `npx tsc --noEmit` lulus (exit code `0`), `npm run lint` lulus (exit code `0`), dan `npm run build` lulus penuh (exit code `0`).
