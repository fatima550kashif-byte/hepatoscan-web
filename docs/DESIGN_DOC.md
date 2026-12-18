# HepatoScan — System Design Document

## 1. Problem Statement & Objectives
Early differentiation between benign liver lesions (Hemangioma), healthy parenchyma, and aggressive hepatic malignancies (Hepatocellular Carcinoma, Cholangiocarcinoma, Angiosarcoma) on 2D axial MRI is time-critical. HepatoScan provides an explainable web-based triage workflow that pairs rapid 5-class DenseNet121 inference with Grad-CAM spatial heatmaps, structured urgency flagging, and user-isolated clinical case persistence.

## 2. User Stories
1. **Clinician Registration & Authentication:** As a clinician, I can create an account and sign in securely so my patient triage records stay private.
2. **Explainable MRI Triage:** As a clinician, I can upload a 2D liver MRI image (`.png`, `.jpg`, `.webp`) and receive predicted class probabilities, an urgency badge (`high` / `normal`), and a Grad-CAM heatmap overlay.
3. **Invalid Input Protection:** As a user, if I upload a non-image file (e.g., `.pdf`) or enter invalid credentials, I receive a clear error message without crashing the app.
4. **Case Persistence & Notes:** As a clinician, I can view past scans in `/scans`, update clinical notes, and delete scans I no longer need, with full isolation from other users' records.
5. **Educational Reference:** As a medical student or clinician, I can explore hepatic anatomy (`/anatomy`) and condition summaries (`/conditions`) alongside triage metrics.

## 3. Application Pages (Next.js App Router)
| Route | File | Purpose |
| :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Landing hero, value proposition, quick triage entry |
| `/anatomy` | `src/app/anatomy/page.tsx` | Interactive liver anatomy reference view |
| `/conditions` | `src/app/conditions/page.tsx` | Overview of the 5 hepatic MRI diagnostic classes |
| `/signup` | `src/app/signup/page.tsx` | New account registration |
| `/login` | `src/app/login/page.tsx` | Session sign-in |
| `/triage` | `src/app/triage/page.tsx` | Live MRI upload, DenseNet121 inference, Grad-CAM viewer |
| `/scans` | `src/app/scans/page.tsx` | Authenticated user scan history, notes, and record management |

## 4. Database Schema (MongoDB Atlas via Mongoose)

### `users` Collection (`src/models/User.ts`)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary key |
| `name` | `String` | Required, trimmed, max 80 chars |
| `email` | `String` | Required, unique, lowercase, trimmed, max 160 chars |
| `passwordHash` | `String` | Required, `select: false` (never exposed in queries) |
| `createdAt` / `updatedAt` | `Date` | Auto-managed via Mongoose `timestamps: true` |

### `scans` Collection (`src/models/Scan.ts`)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary key |
| `userId` | `ObjectId` | Ref `User`, required, indexed (`{ userId: 1, createdAt: -1 }`) |
| `caseLabel` | `String` | Required, trimmed, max 80 chars |
| `fileName` / `fileSize` / `mimeType` | `String` / `Number` | Upload metadata |
| `predictedClass` | `String` | Enum of 5 `CLASS_NAMES`, required |
| `confidence` | `Number` | Required, `0.0` to `1.0` |
| `probabilities` | `Map<String, Number>` | Full 5-class probability distribution |
| `urgency` | `String` | Enum: `"high"` \| `"normal"` |
| `needsSpecialistReview` | `Boolean` | Required clinical escalation flag |
| `gradCam` | `Subdocument` | `{ x, y, radius, intensity }` focus coordinates |
| `gradCamImageUrl` | `String` | Base64 / data URL of live Grad-CAM heatmap overlay |
| `imagePreview` | `String` | Stored scan preview |
| `inferenceSource` | `String` | `"densenet121-service"` \| `"densenet121-fallback"` |
| `notes` | `String` | Clinical notes, default `""`, max 4,000 chars |

## 5. REST API Contract
| Method | Endpoint | Auth | Description | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create user & issue `HttpOnly` session cookie | `201`, `400`, `409` |
| `POST` | `/api/auth/login` | Public | Verify credentials & issue `HttpOnly` cookie | `200`, `400`, `401` |
| `POST` | `/api/auth/logout` | Session | Clear session cookie | `200` |
| `GET` | `/api/auth/me` | Session | Return current authenticated user profile | `200`, `401` |
| `GET` | `/api/scans` | Session | List authenticated user's persisted scans | `200`, `401` |
| `POST` | `/api/scans` | Session | Validate image, call HF DenseNet121 `/predict`, save scan | `201`, `400`, `401`, `415` |
| `PATCH` / `DELETE` | `/api/scans/[id]` | Session (Owner) | Update notes or delete owned scan record | `200`, `401`, `404` |
| `GET` | `/api/stats` | Session | Return aggregate triage analytics | `200`, `401` |
| `GET` / `POST` | `HF /health`, `/predict` | Service | Python FastAPI DenseNet121 + Grad-CAM microservice | `200`, `422` |

## 6. Security Architecture
* **Session Security:** Signed `HttpOnly` cookies using server-side `SESSION_SECRET`; passwords hashed before persistence and excluded via `select: false`.
* **Ownership Isolation:** All scan reads, note updates, and deletes filter strictly by the authenticated `userId`, preventing IDOR cross-user access.
* **Input Validation:** Strict MIME-type allowlist (`image/png`, `image/jpeg`, `image/webp`) returning HTTP `415` on invalid uploads before invoking inference.
* **Dependency Hardening:** Upgraded `mongoose` to `9.13.6`, eliminating all critical production advisories (`0 critical` in `npm audit --omit=dev`).