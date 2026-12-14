# HepatoScan AI — Full-Stack Web Workspace (`web_app`)

Next.js (App Router) multi-section full-stack web application for **HepatoScan AI**, pairing an interactive anatomical liver SVG workspace, a 5-class liver conditions explorer, session-authenticated scan upload/triage, and per-user MongoDB scan history.

## Palette

Defined in `src/app/globals.css` CSS variables and mapped in `tailwind.config.ts`:

- **Jet Black**: `#1C1C1E` (`--color-jet-black`)
- **Muted Gold**: `#B08D57` (`--color-muted-gold`)
- **Deep Burgundy Accent**: `#7A1F2B` (`--color-deep-burgundy`)
- **Saddle Brown**: `#5C4A3A` (`--color-saddle-brown`)
- **Off White**: `#EDEBE6` (`--color-off-white`)

## Website Flow & Sections

1. **Top Navigation Bar (`src/components/Navbar.tsx`)**: Brand, section links (`Anatomy`, `Conditions`, `Triage & Upload`, `My Scans`), and `Sign In` / `Sign Up` / User status + `Sign Out`.
2. **Editorial Hero (`src/components/HeroSection.tsx`)**: Explains 5-class DenseNet121 liver screening, Grad-CAM explainability, and the academic/triage disclaimer.
3. **Interactive Liver Anatomy (`src/components/LiverAnatomySection.tsx` & `src/components/LiverDiagram.tsx`)**: 7 hoverable/focusable/selectable regions (**Right Lobe**, **Left Lobe**, **Caudate Lobe**, **Quadrate Lobe**, **Hepatic Portal Vein**, **Hepatic Artery**, **Bile Ducts / Gallbladder**) with immediate physiological function readout, zoom/reset, and Grad-CAM overlay preview toggle.
4. **5-Class Liver Conditions (`src/components/ConditionsSection.tsx`)**: Expands details in-box for **Angiosarcoma**, **Cholangiocarcinoma**, **Healthy**, **Hemangioma**, and **Hepatocellular Carcinoma**.
5. **Scan Triage & Saved History (`src/components/ScanTriageSection.tsx`)**:
   - Email + password Sign Up / Sign In backed by MongoDB and `bcryptjs` + signed HTTP-only session cookies.
   - Authenticated scan upload form sending multipart form data to `/api/scans`, displaying predicted class, confidence %, review threshold warning (`confidence < 0.70`), Grad-CAM image (when returned), and clearly labeled live vs mock/demo fallback status.
   - Per-user **My Saved Scans** list with in-box detail inspection, editable clinical notes (`PATCH /api/scans/[id]`), and deletion (`DELETE /api/scans/[id]`).

## API Routes

- `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me`
- `GET /api/scans` · `POST /api/scans`
- `PATCH /api/scans/[id]` · `DELETE /api/scans/[id]`
- `GET /api/health` · `GET /api/stats`

## Setup

1. Copy `.env.example` to `.env.local` and set `MONGODB_URI`, `SESSION_SECRET`, and optionally `INFERENCE_API_URL`.
2. Install dependencies and run:

```bash
npm install
npm run dev
```
