---
name: portfolio-brian-frontend
description: Next.js App Router, TanStack Query, Zod, full-section book-page scroll choreography, editorial photography UI/anti-AI-slop design, and Go backend API integration rules for portfolio_brian_chandra/frontend. Use whenever creating, editing, reviewing, or debugging frontend code, UI components, forms, or API hooks.
---

# Portfolio Brian Chandra — Frontend Guidelines

## Product & Route Structure
- **Brand:** Brian (freelance event and wedding photographer).
- **Backend API Base URL:** `https://demo-portfolio-brian-chandra-backen.vercel.app` (via `NEXT_PUBLIC_API_BASE_URL`). No local database or Prisma is used.
- **Exact Route Map:**
  - `/` (`app/(public)/page.tsx`): Public lookbook homepage. Displays a full-viewport (`100dvh`) **Initial Opening Screen** overlay/gate (`hasEntered = false`) showing a curated editorial AI image asset from `public/images/`, Brian's photography identity, and a primary entry button (`"Buka Portfolio"` / `"Buka Lookbook"`). It must NOT close on scroll, wheel, touch, or keyboard; once clicked (`hasEntered = true`), the opening screen exits and is excluded from `BookScrollContainer` so scrolling up from Section 1 stops at Section 1 until page refresh. `BookScrollContainer` contains 6 full-viewport (`100dvh`) sections:
    1. Section 1: `personal_information`
    2. Section 2: `services`
    3. Section 3: `advantages`
    4. Section 4: `gears`
    5. Section 5: `workflows` (step-by-step tree diagram)
    6. Section 6: Public `projects` list (NO video and NO `project_images`, plus clear CTA to contact Brian via `personal_information` for full portfolio access).
  - `/portfolio/[token]` (`app/portfolio/[token]/page.tsx`): Client-shared full portfolio. Fetches `GET /api/share/{token}` directly from the client browser so the visitor's real IP reaches the Go backend. Uses the same click-only **Initial Opening Screen (`100dvh`) overlay/gate** (`hasEntered` state) outside `BookScrollContainer`, followed by Section 1–5 shared with `/` (`personal_information`, `services`, `advantages`, `gears`, `workflows`), and then dynamically builds project sections after Section 5 (`workflows`) using `openedProjectIds` (initially empty):
    - If project `i` is **not** in `openedProjectIds`, render **only 1 section**: `ProjectCoverOpeningSection` (`100dvh` project `cover_image`, title, and **`"Buka Project"`** button); scrolling down without opening moves straight to the next project's section (or stops if last project).
    - When the user clicks **`"Buka Project"`** on project `i`, add project `i`'s ID to `openedProjectIds`, replace its `ProjectCoverOpeningSection` with **2 consecutive sections** (`ProjectDetailVideoSection i` followed by `ProjectImagesGallerySection i`), and immediately focus `ProjectDetailVideoSection i`.
    - **Auto-Close Rule:** Whenever the active section in `BookScrollContainer` moves outside both sections belonging to project `i` (scrolling up out of `ProjectDetailVideoSection i` to Section 4 / the previous project, scrolling down out of `ProjectImagesGallerySection i` to the next project, or jumping via chapter indicators), automatically remove project `i`'s ID from `openedProjectIds` while keeping `BookScrollContainer`'s active section synchronized to the exact target section via `activeSectionId`. Returning to project `i` later restores `ProjectCoverOpeningSection i` until **`"Buka Project"`** is clicked again.
    - Upward scroll from `ProjectDetailVideoSection 1` returns to Section 4 (`gears`); upward scroll from `ProjectDetailVideoSection 2` returns to Project 1's last section (`ProjectCoverOpeningSection 1` because leaving Project 1 auto-closed it, or `ProjectImagesGallerySection 1` only if still inside Project 1). Downward scroll from detail enters gallery, upward scroll from gallery returns to detail, and downward scroll from gallery advances to the next project while auto-closing project `i` without shifting the target index.
  - `/pbc-login` (`app/pbc-login/page.tsx`): Admin CMS login page (`/api/auth/login`).
  - `/dashboard` (`app/(dashboard)/dashboard/page.tsx`): Admin overview (quick metrics, active share links, multi-IP warnings).
  - `/dashboard/profile`: CRUD `personal_information`.
  - `/dashboard/services`: CRUD `services`.
  - `/dashboard/advantages`: CRUD `advantages`.
  - `/dashboard/gears`: CRUD `gears`.
  - `/dashboard/workflows`: CRUD `workflows`.
  - `/dashboard/projects`: CRUD `projects` (max 1 video <= 5 MB) & `project_images`.
  - `/dashboard/share-links`: Generate `/portfolio/[token]` client links, monitor IP logs, multi-IP warnings, allow/block IP, and set per-link & per-IP expiration.

## Full-Viewport Book-Page Scroll Mechanics
- Both `/` and `/portfolio/[token]` use a shared `BookScrollContainer` component where every section fills the viewport (`h-dvh`).
- **Scroll Behavior Rule:**
  - If a section's content fits within `100dvh`, wheel/touch/keyboard navigation immediately transitions cleanly (like turning a lookbook page) to the next/previous full section.
  - If a section's content overflows `100dvh`, the user scrolls inside that section first. Only after the inner scroll reaches the bottom boundary (`scrollTop + clientHeight >= scrollHeight - 2`) does the next downward scroll trigger the full-section transition to the next section (and symmetrically at `scrollTop <= 2` when scrolling upward).
  - Provide subtle editorial chapter indicators so visitors always know their position without cluttering the photography.
  - The Initial Opening Screen (`OpeningScreen`) renders as a fixed `100dvh` overlay/gate (`disabled={!hasEntered}` on `BookScrollContainer`) that only closes via explicit button click and stays removed until page refresh. Each unopened project's `ProjectCoverOpeningSection` inside `BookScrollContainer` lets visitors skip via scroll to the next project or expand that project in place into `[ProjectDetailVideoSection, ProjectImagesGallerySection]` via `"Buka Project"`; moving the active section outside an opened project auto-closes it back to `ProjectCoverOpeningSection` while `activeSectionId` keeps the target section index aligned without jumps.

## Visual Direction & Anti-AI-Slop Rules
- **Modern Professional Photography (Light & Dark Mode):** Primary **Oxford / Cobalt Blue & Sapphire Blue** (`--color-primary`) paired with **Cool Porcelain** (Light) / **Deep Obsidian-Navy** (Dark) surfaces and subtle **Warm Champagne / Sand** highlights (`--color-accent`) to flatter photographic skin tones and fine-art imagery. Support persistent Light & Dark mode switching via `components/ThemeToggle.tsx` (`localStorage` key `pbc_theme` + `html.dark` class). Pair editorial display serif (`Newsreader`) for headlines/wordmarks with clean sans-serif (`Plus Jakarta Sans`) for body copy and CMS controls.
- **Local AI Editorial Assets:** Generate and store curated web-ready editorial photography assets in `public/images/` (e.g., `public/images/login-showcase.jpg`, `public/images/studio-backdrop.jpg`). Render them via `next/image` with descriptive Indonesian `alt` text and accurate `sizes`/`priority`; never use stock placeholder clichés or decorative pseudo-illustrations.
- **Strict Anti-AI-Slop Bans:** Never use generic purple-blue SaaS gradients, repetitive 3-column icon-badge card grids, cliché floating blob shapes, unmotivated neon glows, ALL-CAPS eyebrow kickers above headings, or stock placeholder copy.
- **Ergonomic Admin Dashboard:** Clean, high-contrast, easy-to-maintain CMS interface for Brian with clear visual hierarchy, live media previews (respecting short-lived presigned URLs), straightforward ordering controls, and unmistakable multi-IP alert badges.
- **Styling & Copy Discipline:** Use Tailwind CSS classes and centralized form tokens (`utils/form-styles.ts`). Zero inline `style=""` attributes. All user-facing labels, buttons, empty states, and Zod error messages must be in Indonesian.

## Architecture & Data Rules
- **No `src/` directory:** `@/*` maps directly to root.
- **Modular Feature Layout:** Organize under `modules/public/<feature>/` and `modules/dashboard/<feature>/` with `<feature>.schema.ts` (Zod), `<feature>.api.ts`, `<feature>.hooks.ts` (TanStack Query), `components/`, and `pages/`.
- **Media & Security:** Enforce video upload limit `<= 5242880` bytes (5 MB), web-optimized image resizing + subtle watermark helper (`utils/media-processor.ts`), and protect `/dashboard/*` with valid admin JWT session (redirecting unauthenticated users to `/pbc-login`).
- **Documentation Discipline:** Update `.agents/docs/ARCHITECTURE.md` whenever routes or modules change and append every completed step to `.agents/docs/AI_WORKLOG.md`.