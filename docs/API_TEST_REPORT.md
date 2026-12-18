# HepatoScan Live API Test Report (Stage 8)

- **Live Frontend URL:** https://hepatoscan-web-chi.vercel.app
- **Live Inference URL:** https://fatoomi-hepatoscan-api.hf.space
- **Executed At:** 2026-12-18T10:33:28.471Z
- **Summary:** **12/12 tests passed**

## Discovered API Routes
- `/api/auth/login`
- `/api/auth/logout`
- `/api/auth/me`
- `/api/auth/register`
- `/api/scans`
- `/api/scans/[id]`
- `/api/stats`

## Automated Test Results
| Test ID | Scenario | Method | Endpoint | Expected | Actual | Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| API-01 | HF Model & Grad-CAM Health | `GET` | `https://fatoomi-hepatoscan-api.hf.space/health` | 200 + gradcam_ready:true | 200 (955ms) | **PASS** | version=1.4.0 |
| API-02 | Unauthenticated History Blocked | `GET` | `/api/scans` | 401 Unauthorized | 401 (1694ms) | **PASS** | No session cookie sent |
| API-03 | Invalid Login Rejected | `POST` | `/api/auth/login` | 400 or 401 | 401 (4294ms) | **PASS** | Invalid email or password. |
| API-04 | Register & Session Cookie (User A) | `POST` | `/api/auth/register` | 200/201 + HttpOnly cookie | 201 (1136ms) | **PASS** | Session cookie issued |
| API-05 | Invalid File Type Rejected (.pdf) | `POST` | `/api/scans` | 400 or 415 | 415 (336ms) | **PASS** | Unsupported file type. Upload a PNG, JPEG or WebP image. |
| API-06 | Live DenseNet121 + Grad-CAM Scan | `POST` | `/api/scans` | 200/201 + saved scan ID | 201 (5335ms) | **PASS** | pred=Hepatocellular Carcinoma, id=6b250bf1b0674fc3956a781d |
| API-07 | Persisted Scan Returned in History | `GET` | `/api/scans` | 200 + contains User A scan | 200 (739ms) | **PASS** | Verified in MongoDB Atlas |
| API-08 | Cross-User Isolation (User B History) | `GET` | `/api/scans` | 200 + User A scan hidden | 200 (535ms) | **PASS** | Isolated properly |
| API-09 | Cross-User Direct Scan ID Blocked (DELETE) | `DELETE` | `/api/scans/6b250bf1b0674fc3956a781d` | 403 or 404 | 404 (521ms) | **PASS** | User B blocked (PATCH/DELETE) |
| API-10 | Non-Existent Scan ID Handling (DELETE) | `DELETE` | `/api/scans/000000000000000000000000` | 400 or 404 | 404 (505ms) | **PASS** | Clean 404/400 returned |
| API-11 | Owner Can Delete Own Scan (Cleanup) | `DELETE` | `/api/scans/6b250bf1b0674fc3956a781d` | 200 or 204 | 200 (487ms) | **PASS** | Temporary test scan removed |
| API-12 | Stats / Analytics Endpoint | `GET` | `/api/stats` | 200 OK | 200 (514ms) | **PASS** | Dashboard analytics loaded |
