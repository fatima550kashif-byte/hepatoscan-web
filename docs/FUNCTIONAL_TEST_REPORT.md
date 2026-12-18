# HepatoScan — Functional, Security & Cross-Device Test Report (Stage 7 & Stage 8)

- **Production Frontend:** https://hepatoscan-web-chi.vercel.app
- **Production Inference API:** https://fatoomi-hepatoscan-api.hf.space
- **Verification Date:** December 18, 2026

## 1. End-to-End Functional Test Cases

| Test ID | Feature / Scenario | Steps Performed on Production | Expected Behavior | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Account Registration | Registered `evaluatorAI@hepatoscan.demo` at `/signup` | User created in MongoDB Atlas; session cookie issued | Account created and authenticated immediately | **PASS** |
| **TC-02** | Invalid Login Handling | Entered invalid password on `/login` | Clear error message; access denied | Displayed `"Invalid email or password."` (`HTTP 401`) | **PASS** |
| **TC-03** | Unauthenticated Route Protection | Requested `/api/scans` without session cookie | Request rejected (`401 Unauthorized`) | Returned `401 Unauthorized` | **PASS** |
| **TC-04** | Live 5-Class MRI Triage | Uploaded real MRI scans across all 5 classes on `/triage` | `LIVE DENSENET121 GRAD-CAM`, probabilities, urgency, and heatmap | All 5 classes predicted accurately (`avg 1,993 ms`) with Grad-CAM | **PASS** |
| **TC-05** | Invalid File Rejection | Uploaded `.pdf` file to `/api/scans` | Clean validation error; inference not invoked | Rejected with `HTTP 415`: `"Unsupported file type. Upload a PNG, JPEG or WebP image."` | **PASS** |
| **TC-06** | Logout & DB Persistence | Logged out, closed tab, logged back in, opened `/scans` | Previously analyzed scans remain persisted | Saved scans and heatmaps persisted in MongoDB Atlas | **PASS** |
| **TC-07** | Cross-User Data Isolation | Signed in as User B and requested User A's scans and scan ID | User A records hidden and direct ID mutation blocked | User B history isolated; direct ID request blocked (`404`) | **PASS** |
| **TC-08** | Inference Microservice Health | Opened `https://fatoomi-hepatoscan-api.hf.space/health` | JSON confirms model & Grad-CAM readiness | Returned `200 OK`, `version: "1.4.0"`, `gradcam_ready: true` | **PASS** |

## 2. Device, Browser & Network Compatibility Verification

| Check Category | Environment Tested | Outcome |
| :--- | :--- | :--- |
| **Desktop Chrome** | Windows 11, Google Chrome (1920x1080) | Full layout, interactive Grad-CAM, and history table rendered cleanly |
| **Secondary Browser** | Windows 11, Microsoft Edge | Full feature parity across authentication, triage, and history |
| **Mobile Responsive (`360px`)** | Smartphone / 360px narrow viewport | Stacked mobile hero, readable typography, zero horizontal overflow |
| **Production Security Audit** | `npm audit --omit=dev` after upgrading `mongoose@9.13.6` | **0 critical vulnerabilities** (remaining `postcss` advisory is build-time-only inside `next@15.5.29` with no untrusted CSS runtime input) |
| **Lighthouse Audit** | Chrome Incognito Lighthouse (Desktop) | Completed on main production routes |