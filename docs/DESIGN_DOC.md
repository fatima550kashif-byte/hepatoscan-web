# HepatoScan — System Design Document

## 1. Problem Statement & Clinical Objectives
Junior practitioners, house officers, and early-career clinicians frequently face high diagnostic uncertainty when screening 2D axial liver MRI slices for primary liver cancers—especially when distinguishing aggressive malignancies (**Hepatocellular Carcinoma**, **Cholangiocarcinoma**, **Angiosarcoma**) from benign **Hemangioma** or **Healthy** hepatic parenchyma.

**HepatoScan** solves this by providing an accessible, web-based **Liver Cancer Detection and Clinical Triage System** tailored specifically for junior practitioners. It combines a 5-class **DenseNet121** cancer classifier with automatic specialist-escalation flags (`high` vs. `normal` urgency), **Grad-CAM** lesion localization overlays to guide anatomical review, educational anatomy/condition modules, and private case persistence in MongoDB Atlas.

## 2. User Stories
1. **Practitioner Authentication:** As a junior practitioner, I can create an account and sign in securely so my patient screening history and clinical notes stay private.
2. **Automated Liver Cancer Detection:** As a junior practitioner, I can upload a 2D axial liver MRI slice (`.png`, `.jpg`, `.webp`) and receive 5-class cancer probabilities, an urgent-referral flag (`needsSpecialistReview`), and a visual Grad-CAM focus map highlighting the suspicious region.
3. **Clinical Safety & Validation:** As a clinician, if I accidentally upload a non-MRI document (e.g., `.pdf`), the app blocks it cleanly with a clear error message instead of generating a misleading prediction.
4. **Case Tracking & Clinical Notes:** As a junior practitioner, I can review past liver cancer screenings in `/scans`, add follow-up clinical notes for senior review, and delete test records with strict isolation from other users.
5. **Interactive Learning Reference:** As an early-career doctor, I can study hepatic anatomy (`/anatomy`) and liver cancer imaging profiles (`/conditions`) directly inside the platform.

## 3. Application Pages (Next.js App Router)
| Route | File | Purpose |
| :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Landing overview, liver cancer screening workflow entry |
| `/anatomy` | `src/app/anatomy/page.tsx` | Interactive liver anatomy reference for junior practitioners |
| `/conditions` | `src/app/conditions/page.tsx` | Clinical reference for the 5 hepatic MRI diagnostic classes |
| `/signup` | `src/app/signup/page.tsx` | Practitioner account registration |
| `/login` | `src/app/login/page.tsx` | Authenticated session sign-in |
| `/triage` | `src/app/triage/page.tsx` | Live MRI upload, DenseNet121 liver cancer detection, and Grad-CAM viewer |
| `/scans` | `src/app/scans/page.tsx` | Authenticated case history, clinical notes, and record management |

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
| `needsSpecialistReview` | `Boolean` | Required specialist-escalation flag for malignant findings |
| `gradCam` | `Subdocument` | `{ x, y, radius, intensity }` lesion localization coordinates |
| `gradCamImageUrl` | `String` | Base64 / data URL of live Grad-CAM lesion overlay |
| `imagePreview` | `String` | Stored MRI preview |
| `inferenceSource` | `String` | `"densenet121-service"` \| `"densenet121-fallback"` |
| `notes` | `String` | Practitioner clinical notes, default `""`, max 4,000 chars |

## 5. REST API Contract
| Method | Endpoint | Auth | Description | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create practitioner account & issue `HttpOnly` cookie | `201`, `400`, `409` |
| `POST` | `/api/auth/login` | Public | Verify credentials & issue `HttpOnly` cookie | `200`, `400`, `401` |
| `POST` | `/api/auth/logout` | Session | Clear session cookie | `200` |
| `GET` | `/api/auth/me` | Session | Return current authenticated practitioner profile | `200`, `401` |
| `GET` | `/api/scans` | Session | List authenticated user's persisted liver MRI cases | `200`, `401` |
| `POST` | `/api/scans` | Session | Validate MRI image, call HF DenseNet121 `/predict`, persist case | `201`, `400`, `401`, `415` |
| `PATCH` / `DELETE` | `/api/scans/[id]` | Session (Owner) | Update clinical notes or delete owned scan record | `200`, `401`, `404` |
| `GET` | `/api/stats` | Session | Return aggregate triage analytics | `200`, `401` |
| `GET` / `POST` | `HF /health`, `/predict` | Service | Python FastAPI DenseNet121 liver cancer detection + Grad-CAM service | `200`, `422` |

## 6. Security Architecture
* **Session Security:** Signed `HttpOnly` cookies using server-side `SESSION_SECRET`; passwords hashed via `bcryptjs` and excluded via `select: false`.
* **Ownership Isolation:** All scan queries, note updates, and deletes filter strictly by authenticated `userId`, preventing cross-user IDOR access.
* **Input Validation:** Strict MIME-type allowlist (`image/png`, `image/jpeg`, `image/webp`) returning HTTP `415` on invalid uploads before invoking inference.
* **Dependency Hardening:** Upgraded `mongoose` to `9.13.6`, eliminating all critical production advisories (`0 critical` in `npm audit --omit=dev`).