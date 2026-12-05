---
description: Standard execution, book-scroll/anti-AI-slop UI check, security verification, and worklog workflow for portfolio_brian_chandra/frontend
---

# Frontend Change Workflow

1. **Inspect Context & Existing Tree**
   - Read `.agents/skills/portfolio-brian-frontend/SKILL.md`, `.agents/docs/ARCHITECTURE.md`, and recent entries in `.agents/docs/AI_WORKLOG.md`.
   - Inspect existing files in `app/`, `modules/`, `components/`, `lib/`, and `utils/` before creating or modifying code.

2. **Check Design, Scroll Mechanics, Security & Architecture Fit**
   - Keep modular domain folders (`modules/public/*`, `modules/dashboard/*`) connected to `https://demo-portfolio-brian-chandra-backen.vercel.app`.
   - Enforce route rules: `/` (Initial Opening Screen overlay/gate `100dvh` hanya dibuka via klik tombol & keluar dari `BookScrollContainer` setelah masuk -> 6 sections: personal info, service, advantage, gear, workflow tree step-by-step, public projects without video/`project_images`), `/portfolio/[token]` (Initial Opening Screen overlay/gate `100dvh` -> same Section 1–5 -> daftar section proyek dinamis berbasis `openedProjectIds`: `ProjectCoverOpeningScreen` dengan tombol `"Buka Project"` bila belum dibuka, digantikan `[ProjectDetailVideoSection, ProjectImagesGallerySection]` saat dibuka, serta auto-close ke sampul saat active section berpindah keluar dari proyek tanpa menggeser indeks tujuan), `/pbc-login`, and `/dashboard/*`.
   - Enforce full-viewport book-page scroll transition (inner scroll to bottom/top before flipping to next/previous full section) and anti-AI-slop editorial design.
   - Verify Indonesian UI copy/Zod validation, centralized `utils/form-styles.ts`, and strict auth protection on `/dashboard/*`.

3. **Implement Changes Cleanly**
   - Define Zod schemas first, keep TanStack Query hooks clean with proper cache invalidation, and handle loading/empty/error states gracefully.
   - Update `.agents/docs/ARCHITECTURE.md` whenever routes, modules, or architectural responsibilities change.

4. **Run Verification**
   - Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` (once initialized). Fix any lint, type, or build errors before completing the task.

5. **Record Change Log**
   - Append a clear entry to `.agents/docs/AI_WORKLOG.md` documenting date/time, summary, files created/modified, API/UI/security impact, and verification results.