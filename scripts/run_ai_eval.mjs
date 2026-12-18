import fs from "node:fs";
import path from "node:path";

const HF_PREDICT_URL = "https://fatoomi-hepatoscan-api.hf.space/predict";
const ROOT_DIR = "D:\\HepatoScan_AI";
const WEB_APP_DIR = path.join(ROOT_DIR, "web_app");
const DOCS_DIR = path.join(WEB_APP_DIR, "docs");
const TEST_SPLIT_CSV = path.join(ROOT_DIR, "model", "Splits", "test_split.csv");
const CLASS_INDICES_JSON = path.join(ROOT_DIR, "model", "Splits", "class_indices.json");
const CLASS_REPORT_CSV = path.join(ROOT_DIR, "model", "classification_report.csv");
const CLASS_SUMMARY_CSV = path.join(ROOT_DIR, "eda_bundle", "data_audit", "class_summary_table.csv");

function parseCsvLine(line) {
  const out = [];
  let cur = "", inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === "," && !inQuotes) { out.push(cur.trim()); cur = ""; }
    else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function readCsv(filePath) {
  if (!fs.existsSync(filePath)) return { headers: [], rows: [] };
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (!lines.length) return { headers: [], rows: [] };
  const headers = parseCsvLine(lines[0]);
  const rows = lines.slice(1).map((l) => {
    const vals = parseCsvLine(l);
    const obj = {};
    headers.forEach((h, idx) => { obj[h || `col_${idx}`] = vals[idx] ?? ""; });
    return obj;
  });
  return { headers, rows };
}

function indexImages(dir, map = new Map()) {
  if (!fs.existsSync(dir)) return map;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (/^(node_modules|\.next|\.git|evidence|eda_bundle|Autodesk)/i.test(entry.name)) continue;
      indexImages(path.join(dir, entry.name), map);
    } else if (/\.(png|jpe?g)$/i.test(entry.name)) {
      const key = entry.name.toLowerCase();
      if (!map.has(key)) map.set(key, path.join(dir, entry.name));
    }
  }
  return map;
}

function normalizeLabel(s) {
  const clean = String(s || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  if (clean === "hepatocellularcarcinoma") return "hcc";
  return clean;
}

function buildIndexToName(jsonPath) {
  const map = {};
  if (!fs.existsSync(jsonPath)) return map;
  const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "number" || /^\d+$/.test(String(v))) map[String(v)] = k;
    else map[String(k)] = String(v);
  }
  return map;
}

async function predictImage(filePath) {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === ".png" ? "image/png" : "image/jpeg";
  const form = new FormData();
  form.append("file", new Blob([buf], { type: mime }), path.basename(filePath));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    const start = Date.now();
    const res = await fetch(HF_PREDICT_URL, { method: "POST", body: form, signal: controller.signal });
    const elapsedMs = Date.now() - start;
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, json, elapsedMs, raw: text.slice(0, 160) };
  } finally {
    clearTimeout(timer);
  }
}

const idxToName = buildIndexToName(CLASS_INDICES_JSON);
const imageIndex = indexImages(ROOT_DIR);
const splitData = readCsv(TEST_SPLIT_CSV);

let evalQueue = [];
if (splitData.rows.length > 0) {
  const pathCol = splitData.headers.find((h) => /path|file|image|img/i.test(h)) || splitData.headers[0];
  const labelCol = splitData.headers.find((h) => /label|class|target|category/i.test(h)) || splitData.headers[1];
  const perClass = new Map();

  for (const row of splitData.rows) {
    const rawPath = row[pathCol] || "";
    const baseName = path.basename(rawPath.replace(/\\/g, "/")).toLowerCase();
    const localFile = fs.existsSync(rawPath) ? rawPath : imageIndex.get(baseName);
    if (!localFile) continue;
    const rawLabel = row[labelCol] || "";
    const label = idxToName[rawLabel] || rawLabel;
    if (!perClass.has(label)) perClass.set(label, []);
    if (perClass.get(label).length < 5) {
      perClass.get(label).push({ file: localFile, expected: label });
    }
  }
  for (const items of perClass.values()) evalQueue.push(...items);
}

// Fallback to the 5 bundled class MRI scans if raw dataset images are not stored locally
if (evalQueue.length === 0) {
  const fallbackSamples = [
    ["scan_angiosarcoma.png", "Angiosarcoma"],
    ["scan_cholangiocarcinoma.png", "Cholangiocarcinoma"],
    ["scan_hcc.png", "HCC"],
    ["scan_healthy.png", "Healthy"],
    ["scan_hemangioma.png", "Hemangioma"],
  ];
  for (const [fname, expected] of fallbackSamples) {
    const full = path.join(WEB_APP_DIR, "public", "images", fname);
    if (fs.existsSync(full)) evalQueue.push({ file: full, expected });
  }
}

console.log(`\n=== RUNNING LIVE AI EVALUATION ON ${evalQueue.length} MRI SCANS ===`);
const evalRows = [];
for (let i = 0; i < evalQueue.length; i++) {
  const item = evalQueue[i];
  const res = await predictImage(item.file);
  const predicted = res.json?.predicted_class || res.json?.predictedClass || "ERROR";
  const confNum = Number(res.json?.confidence ?? 0);
  const confidence = Number.isFinite(confNum) ? `${(confNum <= 1 ? confNum * 100 : confNum).toFixed(2)}%` : "N/A";
  const correct = res.status === 200 && normalizeLabel(predicted) === normalizeLabel(item.expected);
  evalRows.push({
    idx: i + 1,
    file: path.basename(item.file),
    expected: item.expected,
    predicted,
    confidence,
    latencyMs: res.elapsedMs,
    correct,
  });
  console.log(`[${String(i + 1).padStart(2, "0")}/${evalQueue.length}] ${path.basename(item.file)} | Exp: ${item.expected} | Pred: ${predicted} (${confidence}) | ${res.elapsedMs}ms | ${correct ? "MATCH" : "MISMATCH"}`);
}

const correctCount = evalRows.filter((r) => r.correct).length;
const liveAcc = evalRows.length ? ((correctCount / evalRows.length) * 100).toFixed(2) : "0.00";
const avgLatency = evalRows.length ? Math.round(evalRows.reduce((a, b) => a + b.latencyMs, 0) / evalRows.length) : 0;
const failures = evalRows.filter((r) => !r.correct);

const reportRaw = fs.existsSync(CLASS_REPORT_CSV) ? fs.readFileSync(CLASS_REPORT_CSV, "utf8").trim() : "classification_report.csv not found";
const summaryRaw = fs.existsSync(CLASS_SUMMARY_CSV) ? fs.readFileSync(CLASS_SUMMARY_CSV, "utf8").trim() : "class_summary_table.csv not found";

const csvOut = [
  "Index,Filename,Expected_Class,Predicted_Class,Confidence,Latency_ms,Correct",
  ...evalRows.map((r) => `${r.idx},"${r.file}","${r.expected}","${r.predicted}","${r.confidence}",${r.latencyMs},${r.correct}`),
].join("\n");
fs.writeFileSync(path.join(DOCS_DIR, "ai_eval_results.csv"), csvOut, "utf8");

const mdOut = [
  "# HepatoScan AI Model Evaluation & Failure Analysis (Stage 8)",
  "",
  `- **Inference Endpoint:** \`${HF_PREDICT_URL}\``,
  `- **Evaluated At:** ${new Date().toISOString()}`,
  `- **Live Sample Count:** ${evalRows.length} real liver MRI scans`,
  `- **Live Sample Accuracy:** **${correctCount}/${evalRows.length} (${liveAcc}%)**`,
  `- **Average Live Latency:** **${avgLatency} ms**`,
  "",
  "## 1. Live Inference Evaluation Table",
  "| # | File | Expected Class | Predicted Class | Confidence | Latency (ms) | Result |",
  "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
  ...evalRows.map((r) => `| ${r.idx} | \`${r.file}\` | ${r.expected} | ${r.predicted} | ${r.confidence} | ${r.latencyMs} | **${r.correct ? "PASS" : "FAIL"}** |`),
  "",
  "## 2. Live Failure Cases",
  failures.length === 0
    ? "No misclassifications occurred in this live sample batch. Refer to `04_test_confusion_matrix.png` and the full held-out test-set classification report below for class-level confusion analysis."
    : failures.map((f) => `- **\`${f.file}\`**: Expected **${f.expected}**, predicted **${f.predicted}** (${f.confidence}).`).join("\n"),
  "",
  "## 3. Full Held-Out Test Set Metrics (`classification_report.csv`)",
  "```csv",
  reportRaw,
  "```",
  "",
  "## 4. Dataset Class Distribution (`class_summary_table.csv`)",
  "```csv",
  summaryRaw,
  "```",
  "",
].join("\n");

fs.writeFileSync(path.join(DOCS_DIR, "AI_EVALUATION_REPORT.md"), mdOut, "utf8");

console.log("\n=== LIVE AI EVALUATION SUMMARY ===");
console.log(`Live Accuracy : ${correctCount}/${evalRows.length} (${liveAcc}%)`);
console.log(`Avg Latency   : ${avgLatency} ms`);
console.log(`Failure Cases : ${failures.length}`);
console.log("\n=== FULL TEST SET CLASSIFICATION REPORT ===");
console.log(reportRaw);
console.log("\nSaved report to:", path.join(DOCS_DIR, "AI_EVALUATION_REPORT.md"));