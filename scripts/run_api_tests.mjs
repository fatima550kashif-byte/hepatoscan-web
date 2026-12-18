import fs from "node:fs";
import path from "node:path";

const BASE_URL = "https://hepatoscan-web-chi.vercel.app";
const HF_URL = "https://fatoomi-hepatoscan-api.hf.space";
const WEB_APP_DIR = "D:\\HepatoScan_AI\\web_app";
const API_ROOT = path.join(WEB_APP_DIR, "src", "app", "api");
const DOCS_DIR = path.join(WEB_APP_DIR, "docs");
const SAMPLE_SCAN = path.join(WEB_APP_DIR, "public", "images", "scan_hcc.png");

function walkRoutes(dir, list = []) {
  if (!fs.existsSync(dir)) return list;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkRoutes(full, list);
    else if (/^route\.(ts|js|tsx|jsx)$/.test(entry.name)) {
      const rel = path.relative(API_ROOT, dir).replace(/\\/g, "/");
      list.push({ route: "/api" + (rel ? "/" + rel : ""), file: full });
    }
  }
  return list;
}

async function fetchWithTimeout(url, options = {}, ms = 60000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const start = Date.now();
    const res = await fetch(url, { ...options, signal: controller.signal });
    const elapsedMs = Date.now() - start;
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, headers: res.headers, text, json, elapsedMs };
  } finally {
    clearTimeout(timer);
  }
}

function getCookieHeader(headers) {
  const rawList = typeof headers.getSetCookie === "function"
    ? headers.getSetCookie()
    : (headers.get("set-cookie") ? [headers.get("set-cookie")] : []);
  return rawList.map((c) => c.split(";")[0].trim()).filter(Boolean).join("; ");
}

function findScanId(obj) {
  if (!obj || typeof obj !== "object") return null;
  if (typeof obj._id === "string") return obj._id;
  if (typeof obj.id === "string") return obj.id;
  if (obj.scan) return findScanId(obj.scan);
  if (obj.data) return findScanId(obj.data);
  if (Array.isArray(obj.scans) && obj.scans[0]) return findScanId(obj.scans[0]);
  if (Array.isArray(obj) && obj[0]) return findScanId(obj[0]);
  return null;
}

const discovered = walkRoutes(API_ROOT);
const registerEntry = discovered.find((r) => /register|signup/i.test(r.route)) || { route: "/api/auth/register", file: "" };
const loginEntry = discovered.find((r) => /login|signin/i.test(r.route)) || { route: "/api/auth/login", file: "" };
const scansEntry = discovered.find((r) => /^\/api\/scans$/i.test(r.route)) || { route: "/api/scans", file: "" };
const scanIdEntry = discovered.find((r) => /scan/i.test(r.route) && r.route.includes("["));
const statsEntry = discovered.find((r) => /^\/api\/stats$/i.test(r.route));

const scansSrc = scansEntry.file && fs.existsSync(scansEntry.file) ? fs.readFileSync(scansEntry.file, "utf8") : "";
const scanIdSrc = scanIdEntry?.file && fs.existsSync(scanIdEntry.file) ? fs.readFileSync(scanIdEntry.file, "utf8") : "";
const uploadFieldMatch = scansSrc.match(/formData\.get\(\s*["'`](file\vert{}image\vert{}scan)["'`]\s*\)/i);
const uploadField = uploadFieldMatch ? uploadFieldMatch[1] : "file";

const scanIdMethods = [...scanIdSrc.matchAll(/export\s+(?:async\s+function|const)\s+(GET|POST|PATCH|PUT|DELETE)\b/g)].map((m) => m[1]);
const targetIdMethod = scanIdMethods.includes("GET")
  ? "GET"
  : (scanIdMethods.includes("DELETE") ? "DELETE" : (scanIdMethods.includes("PATCH") ? "PATCH" : "DELETE"));

const results = [];
function record(id, name, method, endpoint, expected, actual, pass, note) {
  results.push({ id, name, method, endpoint, expected, actual, pass, note });
  console.log(`[${pass ? "PASS" : "FAIL"}] ${id} | ${method} ${endpoint} | Expected: ${expected} | Actual: ${actual} | ${note}`);
}

const stamp = Date.now();
const userA = { name: "Stage8 Test User A", email: `stage8_a_${stamp}@hepatoscan.test`, password: "HepatoTest@2026!" };
const userB = { name: "Stage8 Test User B", email: `stage8_b_${stamp}@hepatoscan.test`, password: "HepatoTest@2026!" };
let cookieA = "";
let cookieB = "";
let createdScanId = null;

console.log("\n=== RUNNING LIVE API TESTS ===");

{
  const r = await fetchWithTimeout(`${HF_URL}/health`);
  record("API-01", "HF Model & Grad-CAM Health", "GET", `${HF_URL}/health`, "200 + gradcam_ready:true", `${r.status} (${r.elapsedMs}ms)`, r.status === 200 && r.json?.gradcam_ready === true, `version=${r.json?.version ?? "n/a"}`);
}
{
  const r = await fetchWithTimeout(`${BASE_URL}${scansEntry.route}`);
  record("API-02", "Unauthenticated History Blocked", "GET", scansEntry.route, "401 Unauthorized", `${r.status} (${r.elapsedMs}ms)`, r.status === 401 || r.status === 403, "No session cookie sent");
}
{
  const r = await fetchWithTimeout(`${BASE_URL}${loginEntry.route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "nonexistent_stage8@hepatoscan.test", password: "WrongPassword123!" }),
  });
  record("API-03", "Invalid Login Rejected", "POST", loginEntry.route, "400 or 401", `${r.status} (${r.elapsedMs}ms)`, r.status === 401 || r.status === 400, r.json?.error || "Rejected invalid credentials");
}
{
  const r = await fetchWithTimeout(`${BASE_URL}${registerEntry.route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userA),
  });
  cookieA = getCookieHeader(r.headers);
  record("API-04", "Register & Session Cookie (User A)", "POST", registerEntry.route, "200/201 + HttpOnly cookie", `${r.status} (${r.elapsedMs}ms)`, (r.status === 200 || r.status === 201) && Boolean(cookieA), cookieA ? "Session cookie issued" : "No Set-Cookie header");
}
{
  const form = new FormData();
  form.append(uploadField, new Blob(["not an MRI image"], { type: "application/pdf" }), "invalid_report.pdf");
  const r = await fetchWithTimeout(`${BASE_URL}${scansEntry.route}`, {
    method: "POST",
    headers: cookieA ? { Cookie: cookieA } : {},
    body: form,
  });
  record("API-05", "Invalid File Type Rejected (.pdf)", "POST", scansEntry.route, "400 or 415", `${r.status} (${r.elapsedMs}ms)`, r.status === 400 || r.status === 415 || r.status === 422, r.json?.error || "Validation error returned");
}
{
  const imgBuf = fs.readFileSync(SAMPLE_SCAN);
  const form = new FormData();
  form.append(uploadField, new Blob([imgBuf], { type: "image/png" }), "scan_hcc.png");
  const r = await fetchWithTimeout(`${BASE_URL}${scansEntry.route}`, {
    method: "POST",
    headers: cookieA ? { Cookie: cookieA } : {},
    body: form,
  }, 90000);
  createdScanId = findScanId(r.json);
  const pred = r.json?.scan?.predictedClass || r.json?.predictedClass || "returned";
  record("API-06", "Live DenseNet121 + Grad-CAM Scan", "POST", scansEntry.route, "200/201 + saved scan ID", `${r.status} (${r.elapsedMs}ms)`, (r.status === 200 || r.status === 201) && Boolean(createdScanId), `pred=${pred}, id=${createdScanId ?? "none"}`);
}
{
  const r = await fetchWithTimeout(`${BASE_URL}${scansEntry.route}`, {
    headers: cookieA ? { Cookie: cookieA } : {},
  });
  const textHasId = createdScanId ? r.text.includes(createdScanId) : false;
  record("API-07", "Persisted Scan Returned in History", "GET", scansEntry.route, "200 + contains User A scan", `${r.status} (${r.elapsedMs}ms)`, r.status === 200 && textHasId, textHasId ? "Verified in MongoDB Atlas" : "Scan ID not found");
}
{
  const regB = await fetchWithTimeout(`${BASE_URL}${registerEntry.route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userB),
  });
  cookieB = getCookieHeader(regB.headers);

  const listB = await fetchWithTimeout(`${BASE_URL}${scansEntry.route}`, {
    headers: cookieB ? { Cookie: cookieB } : {},
  });
  const leakedInList = createdScanId ? listB.text.includes(createdScanId) : false;
  record("API-08", "Cross-User Isolation (User B History)", "GET", scansEntry.route, "200 + User A scan hidden", `${listB.status} (${listB.elapsedMs}ms)`, listB.status === 200 && !leakedInList, leakedInList ? "DATA LEAK" : "Isolated properly");

  if (scanIdEntry && createdScanId) {
    const idBase = scanIdEntry.route.replace(/\/\[[^\]]+\].*$/, "");
    const makeOpts = (cookie) => {
      const headers = cookie ? { Cookie: cookie } : {};
      if (targetIdMethod === "PATCH" || targetIdMethod === "PUT") {
        headers["Content-Type"] = "application/json";
        return { method: targetIdMethod, headers, body: JSON.stringify({ notes: "stage8 check" }) };
      }
      return { method: targetIdMethod, headers };
    };

    const crossReq = await fetchWithTimeout(`${BASE_URL}${idBase}/${createdScanId}`, makeOpts(cookieB));
    record("API-09", `Cross-User Direct Scan ID Blocked (${targetIdMethod})`, targetIdMethod, `${idBase}/${createdScanId}`, "403 or 404", `${crossReq.status} (${crossReq.elapsedMs}ms)`, crossReq.status === 403 || crossReq.status === 404, `User B blocked (${scanIdMethods.join("/")})`);

    const missingReq = await fetchWithTimeout(`${BASE_URL}${idBase}/000000000000000000000000`, makeOpts(cookieA));
    record("API-10", `Non-Existent Scan ID Handling (${targetIdMethod})`, targetIdMethod, `${idBase}/000000000000000000000000`, "400 or 404", `${missingReq.status} (${missingReq.elapsedMs}ms)`, missingReq.status === 404 || missingReq.status === 400, "Clean 404/400 returned");

    if (scanIdMethods.includes("DELETE")) {
      const cleanDel = await fetchWithTimeout(`${BASE_URL}${idBase}/${createdScanId}`, { method: "DELETE", headers: { Cookie: cookieA } });
      record("API-11", "Owner Can Delete Own Scan (Cleanup)", "DELETE", `${idBase}/${createdScanId}`, "200 or 204", `${cleanDel.status} (${cleanDel.elapsedMs}ms)`, cleanDel.status === 200 || cleanDel.status === 204, "Temporary test scan removed");
    }
  }
}
if (statsEntry) {
  const st = await fetchWithTimeout(`${BASE_URL}${statsEntry.route}`, { headers: cookieA ? { Cookie: cookieA } : {} });
  record("API-12", "Stats / Analytics Endpoint", "GET", statsEntry.route, "200 OK", `${st.status} (${st.elapsedMs}ms)`, st.status === 200, "Dashboard analytics loaded");
}

const passed = results.filter((r) => r.pass).length;
const md = [
  "# HepatoScan Live API Test Report (Stage 8)",
  "",
  `- **Live Frontend URL:** ${BASE_URL}`,
  `- **Live Inference URL:** ${HF_URL}`,
  `- **Executed At:** ${new Date().toISOString()}`,
  `- **Summary:** **${passed}/${results.length} tests passed**`,
  "",
  "## Discovered API Routes",
  ...discovered.map((r) => `- \`${r.route}\``),
  "",
  "## Automated Test Results",
  "| Test ID | Scenario | Method | Endpoint | Expected | Actual | Status | Notes |",
  "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
  ...results.map((r) => `| ${r.id} | ${r.name} | \`${r.method}\` | \`${r.endpoint}\` | ${r.expected} | ${r.actual} | **${r.pass ? "PASS" : "FAIL"}** | ${String(r.note).replace(/\|/g, "/")} |`),
  "",
].join("\n");

fs.writeFileSync(path.join(DOCS_DIR, "API_TEST_REPORT.md"), md, "utf8");
fs.writeFileSync(path.join(DOCS_DIR, "api_test_results.json"), JSON.stringify({ generatedAt: new Date().toISOString(), discoveredRoutes: discovered.map((r) => r.route), results }, null, 2), "utf8");
console.log(`\n=== API TESTS DONE: ${passed}/${results.length} PASSED ===`);