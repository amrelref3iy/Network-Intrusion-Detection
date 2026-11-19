import { useCallback, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  Activity,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const API_URL = "http://127.0.0.1:8000/api/predict";
const PAGE_SIZE = 15;
const MAX_TABLE_COLUMNS = 8;

const COLORS = {
  benign: "#0f8b8d",
  attacks: ["#d1345b", "#e07a1f", "#7b4bc4", "#2f6fdb", "#b5179e", "#c9a227", "#3a7d44", "#8d5a3b"],
};

const LABEL_KEYS = [
  "prediction",
  "predicted_label",
  "predicted_class",
  "label",
  "class",
  "attack_type",
  "attack",
  "result",
  "predicted",
];
const CONFIDENCE_KEYS = ["confidence", "probability", "score", "prob", "confidence_score"];

const css = `
@import url("https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap");

.nids {
  --bg: #eef2f6;
  --panel: #ffffff;
  --ink: #12202f;
  --ink-soft: #4b5b6b;
  --line: #d6dde5;
  --benign: ${COLORS.benign};
  --benign-bg: #e1f3f3;
  --alert: #d1345b;
  --alert-bg: #fbe6ec;
  --accent: #12202f;
  --focus: #2f6fdb;
  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  font-family: "Schibsted Grotesk", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.nids *, .nids *::before, .nids *::after { box-sizing: border-box; }
.nids button, .nids input, .nids select { font: inherit; color: inherit; }
.nids :focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }

.nids-header {
  background: var(--accent);
  color: #fff;
  padding: 28px clamp(16px, 4vw, 48px);
}
.nids-header-inner {
  max-width: 1240px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 16px;
}
.nids-logo {
  width: 48px; height: 48px; border-radius: 12px;
  background: #fff; color: var(--accent);
  display: grid; place-items: center; flex: none;
}
.nids-header h1 { margin: 0; font-size: clamp(1.25rem, 2.6vw, 1.75rem); font-weight: 800; letter-spacing: -0.01em; }
.nids-header p { margin: 2px 0 0; color: #b7c4d1; font-size: 0.95rem; }

.nids-main {
  max-width: 1240px;
  margin: 0 auto;
  padding: 28px clamp(16px, 4vw, 48px) 64px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.nids-panel {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 22px;
}
.nids-panel h2 { margin: 0 0 4px; font-size: 1.1rem; font-weight: 700; }
.nids-panel .sub { margin: 0 0 16px; color: var(--ink-soft); font-size: 0.92rem; }

.nids-drop {
  border: 2px dashed #9fb0c1;
  border-radius: 12px;
  padding: 36px 20px;
  text-align: center;
  background: #f7f9fb;
  transition: background 0.15s, border-color 0.15s;
  cursor: pointer;
}
.nids-drop:hover, .nids-drop.dragging { background: #eaf1fb; border-color: var(--focus); }
.nids-drop .icon { color: var(--ink-soft); margin-bottom: 8px; }
.nids-drop strong { display: block; font-size: 1.05rem; }
.nids-drop span { color: var(--ink-soft); font-size: 0.92rem; }

.nids-file {
  display: flex; align-items: center; gap: 12px;
  border: 1px solid var(--line); border-radius: 10px;
  padding: 12px 14px; background: #f7f9fb;
}
.nids-file .meta { min-width: 0; flex: 1; }
.nids-file .name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.nids-file .size { color: var(--ink-soft); font-size: 0.88rem; }

.nids-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
.nids-btn {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 10px 18px; border-radius: 10px; border: 1px solid var(--line);
  background: #fff; cursor: pointer; font-weight: 600;
  transition: background 0.15s, border-color 0.15s;
}
.nids-btn:hover:not(:disabled) { background: #f0f4f8; border-color: #aebbc8; }
.nids-btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
.nids-btn.primary:hover:not(:disabled) { background: #1f3550; border-color: #1f3550; }
.nids-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.nids-icon-btn {
  border: none; background: transparent; cursor: pointer; padding: 6px; border-radius: 8px;
  color: var(--ink-soft); display: grid; place-items: center;
}
.nids-icon-btn:hover { background: #e4eaf0; color: var(--ink); }

.nids-progress { margin-top: 16px; }
.nids-progress .bar { height: 8px; background: #e1e7ed; border-radius: 999px; overflow: hidden; }
.nids-progress .fill { height: 100%; background: var(--focus); transition: width 0.2s; }
.nids-progress .label { display: flex; align-items: center; gap: 8px; margin-top: 8px; color: var(--ink-soft); font-size: 0.92rem; }

.nids-error {
  display: flex; gap: 12px; align-items: flex-start;
  background: var(--alert-bg); border: 1px solid #efb3c3; color: #7d1531;
  border-radius: 10px; padding: 12px 14px; margin-top: 16px;
}
.nids-error p { margin: 0; }
.nids-error .title { font-weight: 700; }

.spin { animation: nids-spin 0.9s linear infinite; }
@keyframes nids-spin { to { transform: rotate(360deg); } }

.nids-verdict {
  display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
  border-radius: 14px; padding: 18px 22px; border: 1px solid;
}
.nids-verdict.safe { background: var(--benign-bg); border-color: #a9d8d9; color: #0a5253; }
.nids-verdict.threat { background: var(--alert-bg); border-color: #efb3c3; color: #7d1531; }
.nids-verdict h2 { margin: 0; font-size: 1.2rem; }
.nids-verdict p { margin: 2px 0 0; font-size: 0.95rem; }
.nids-verdict .grow { flex: 1; min-width: 220px; }

.nids-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; }
.nids-stat { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 18px 20px; }
.nids-stat .row { display: flex; align-items: center; gap: 8px; color: var(--ink-soft); font-size: 0.92rem; font-weight: 500; }
.nids-stat .value { font-size: 2.1rem; font-weight: 800; letter-spacing: -0.02em; margin-top: 4px; font-variant-numeric: tabular-nums; }
.nids-stat .note { color: var(--ink-soft); font-size: 0.85rem; }
.nids-stat.attack .value { color: var(--alert); }
.nids-stat.benign .value { color: var(--benign); }

.nids-charts { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 16px; }
@media (max-width: 860px) { .nids-charts { grid-template-columns: minmax(0, 1fr); } }
.nids-chart { height: 300px; }
.nids-legend { display: flex; flex-wrap: wrap; gap: 8px 16px; margin-top: 8px; font-size: 0.88rem; color: var(--ink-soft); }
.nids-legend .item { display: inline-flex; align-items: center; gap: 6px; }
.nids-legend .dot { width: 10px; height: 10px; border-radius: 3px; }

.nids-summary { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 0.93rem; }
.nids-summary th, .nids-summary td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--line); }
.nids-summary th { color: var(--ink-soft); font-weight: 600; font-size: 0.85rem; }
.nids-summary td.num { text-align: right; font-variant-numeric: tabular-nums; }
.nids-summary th.num { text-align: right; }

.nids-toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 14px; }
.nids-toolbar .search {
  position: relative; flex: 1; min-width: 200px;
}
.nids-toolbar .search svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--ink-soft); pointer-events: none; }
.nids-toolbar input, .nids-toolbar select {
  height: 42px; border: 1px solid var(--line); border-radius: 10px; background: #fff; padding: 0 12px;
}
.nids-toolbar input { width: 100%; padding-left: 38px; }

.nids-table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 10px; }
.nids-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; min-width: 640px; }
.nids-table th {
  text-align: left; background: #f3f6f9; color: var(--ink-soft); font-weight: 600; font-size: 0.82rem;
  padding: 10px 12px; border-bottom: 1px solid var(--line); white-space: nowrap; position: sticky; top: 0;
}
.nids-table td { padding: 9px 12px; border-bottom: 1px solid #e8edf2; white-space: nowrap; font-variant-numeric: tabular-nums; }
.nids-table tr:last-child td { border-bottom: none; }
.nids-table tr.attack-row td:first-child { box-shadow: inset 3px 0 0 var(--alert); }
.nids-badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-weight: 600; font-size: 0.82rem; }
.nids-badge.benign { background: var(--benign-bg); color: #0a5253; }
.nids-badge.attack { background: var(--alert-bg); color: #7d1531; }
.nids-empty { text-align: center; padding: 28px 12px; color: var(--ink-soft); }

.nids-pager { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; flex-wrap: wrap; color: var(--ink-soft); font-size: 0.92rem; }
.nids-pager .btns { display: flex; align-items: center; gap: 8px; }

@media (prefers-reduced-motion: reduce) {
  .spin { animation: none; }
  .nids * { transition: none !important; }
}
`;

/* ---------- helpers ---------- */

const formatNumber = (n) => Number(n ?? 0).toLocaleString();

const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const isBenignLabel = (label) => {
  const l = String(label).trim().toLowerCase();
  return l === "benign" || l === "normal";
};

const getLabel = (row) => {
  if (row === null || typeof row !== "object") return String(row);
  for (const key of LABEL_KEYS) {
    if (row[key] !== undefined && row[key] !== null) {
      const v = row[key];
      if (v === 0 || v === "0") return "BENIGN";
      if (v === 1 || v === "1") return "ATTACK";
      return String(v);
    }
  }
  return "Unknown";
};

const getConfidence = (row) => {
  if (row === null || typeof row !== "object") return null;
  for (const key of CONFIDENCE_KEYS) {
    const raw = row[key];
    if (raw !== undefined && raw !== null && raw !== "" && !Number.isNaN(Number(raw))) {
      const n = Number(raw);
      return n <= 1 ? n * 100 : n;
    }
  }
  return null;
};

const formatCell = (value) => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : value.toFixed(4);
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const extractError = (err) => {
  if (axios.isAxiosError(err)) {
    if (err.response) {
      const detail = err.response.data?.detail ?? err.response.data?.message;
      if (typeof detail === "string") return detail;
      if (Array.isArray(detail)) {
        return detail.map((d) => d?.msg || JSON.stringify(d)).join("; ");
      }
      return `The server responded with status ${err.response.status}.`;
    }
    if (err.request) {
      return `Cannot reach the backend at ${API_URL}. Check that FastAPI is running and that CORS allows this origin.`;
    }
  }
  return err?.message || "Something went wrong while analyzing the file.";
};

const csvEscape = (value) => {
  const s = value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/* ---------- component ---------- */

export default function App() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  /* ----- file selection ----- */

  const selectFile = useCallback((selected) => {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setError("Only .csv files are supported. Choose a CSV file with network flow records.");
      return;
    }
    setError("");
    setFile(selected);
    setResult(null);
    setProgress(0);
    setSearch("");
    setClassFilter("ALL");
    setPage(1);
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    selectFile(e.dataTransfer.files?.[0]);
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError("");
    setProgress(0);
    setSearch("");
    setClassFilter("ALL");
    setPage(1);
    if (inputRef.current) inputRef.current.value = "";
  };

  /* ----- API call ----- */

  const analyze = async () => {
    if (!file || loading) return;
    setLoading(true);
    setError("");
    setProgress(0);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await axios.post(API_URL, formData, {
        onUploadProgress: (evt) => {
          if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setResult(response.data);
      setPage(1);
      setSearch("");
      setClassFilter("ALL");
    } catch (err) {
      setResult(null);
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  /* ----- derived data ----- */

  const predictions = useMemo(
    () => (Array.isArray(result?.predictions) ? result.predictions : []),
    [result]
  );

  const attackSummary = useMemo(() => result?.attack_summary ?? {}, [result]);

  const classNames = useMemo(() => Object.keys(attackSummary), [attackSummary]);

  const colorFor = useMemo(() => {
    const map = {};
    let i = 0;
    classNames.forEach((name) => {
      if (isBenignLabel(name)) map[name] = COLORS.benign;
      else {
        map[name] = COLORS.attacks[i % COLORS.attacks.length];
        i += 1;
      }
    });
    return (name) => map[name] ?? "#6b7a89";
  }, [classNames]);

  const summaryData = useMemo(
    () =>
      Object.entries(attackSummary)
        .map(([name, count]) => ({ name, count: Number(count) }))
        .sort((a, b) => b.count - a.count),
    [attackSummary]
  );

  const attackOnlyData = useMemo(() => summaryData.filter((d) => !isBenignLabel(d.name)), [summaryData]);

  const pieData = useMemo(
    () => [
      { name: "Benign", value: Number(result?.benign_records ?? 0), color: COLORS.benign },
      { name: "Attack", value: Number(result?.attack_records ?? 0), color: "#d1345b" },
    ],
    [result]
  );

  const columns = useMemo(() => {
    const keys = [];
    for (const row of predictions.slice(0, 50)) {
      if (row && typeof row === "object") {
        for (const k of Object.keys(row)) if (!keys.includes(k)) keys.push(k);
      }
    }
    if (keys.length === 0) return [];
    const labelKey = LABEL_KEYS.find((k) => keys.includes(k));
    const confKey = CONFIDENCE_KEYS.find((k) => keys.includes(k));
    const rest = keys.filter((k) => k !== labelKey && k !== confKey);
    const ordered = [...rest.slice(0, MAX_TABLE_COLUMNS - 2), confKey, labelKey].filter(Boolean);
    // keep label first for readability
    return labelKey ? [labelKey, ...ordered.filter((k) => k !== labelKey)] : ordered;
  }, [predictions]);

  const labelKey = useMemo(() => columns.find((k) => LABEL_KEYS.includes(k)), [columns]);
  const confKey = useMemo(() => columns.find((k) => CONFIDENCE_KEYS.includes(k)), [columns]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return predictions
      .map((row, index) => ({ row, index }))
      .filter(({ row }) => {
        const label = getLabel(row);
        if (classFilter === "ATTACKS_ONLY" && isBenignLabel(label)) return false;
        if (classFilter !== "ALL" && classFilter !== "ATTACKS_ONLY" && label !== classFilter) return false;
        if (!q) return true;
        const text = row && typeof row === "object" ? Object.values(row).join(" ") : String(row);
        return text.toLowerCase().includes(q);
      });
  }, [predictions, search, classFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const total = Number(result?.total_records ?? 0);
  const attacks = Number(result?.attack_records ?? 0);
  const benign = Number(result?.benign_records ?? 0);
  const attackRate = total > 0 ? (attacks / total) * 100 : 0;

  /* ----- export ----- */

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const headers = ["row", ...(columns.length ? columns : ["prediction"])];
    const lines = [headers.map(csvEscape).join(",")];
    filtered.forEach(({ row, index }) => {
      const cells =
        columns.length && row && typeof row === "object"
          ? columns.map((c) => csvEscape(row[c]))
          : [csvEscape(getLabel(row))];
      lines.push([index + 1, ...cells].join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nids-results-${(result?.filename || "export").replace(/\.csv$/i, "")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  /* ----- render ----- */

  return (
    <div className="nids">
      <style>{css}</style>

      <header className="nids-header">
        <div className="nids-header-inner">
          <div className="nids-logo" aria-hidden="true">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1>Network Intrusion Detection</h1>
            <p>Upload network flow records and classify each one as benign or an attack.</p>
          </div>
        </div>
      </header>

      <main className="nids-main">
        {/* Upload */}
        <section className="nids-panel" aria-labelledby="upload-title">
          <h2 id="upload-title">Analyze traffic</h2>
          <p className="sub">Choose a CSV file of network flows. The model checks every row.</p>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={(e) => selectFile(e.target.files?.[0])}
          />

          {!file ? (
            <div
              className={`nids-drop ${dragging ? "dragging" : ""}`}
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              <UploadCloud className="icon" size={40} />
              <strong>Drop a CSV file here, or click to browse</strong>
              <span>Only .csv files are accepted</span>
            </div>
          ) : (
            <div className="nids-file">
              <FileText size={28} aria-hidden="true" />
              <div className="meta">
                <div className="name">{file.name}</div>
                <div className="size">{formatBytes(file.size)}</div>
              </div>
              <button
                type="button"
                className="nids-icon-btn"
                onClick={reset}
                disabled={loading}
                aria-label="Remove file"
              >
                <X size={18} />
              </button>
            </div>
          )}

          <div className="nids-actions">
            <button type="button" className="nids-btn primary" onClick={analyze} disabled={!file || loading}>
              {loading ? <Loader2 size={18} className="spin" /> : <Activity size={18} />}
              {loading ? "Analyzing…" : "Run detection"}
            </button>
            {file && (
              <button type="button" className="nids-btn" onClick={() => inputRef.current?.click()} disabled={loading}>
                <UploadCloud size={18} />
                Choose another file
              </button>
            )}
            {(file || result) && (
              <button type="button" className="nids-btn" onClick={reset} disabled={loading}>
                <RotateCcw size={18} />
                Start over
              </button>
            )}
          </div>

          {loading && (
            <div className="nids-progress" role="status" aria-live="polite">
              <div className="bar">
                <div className="fill" style={{ width: `${progress}%` }} />
              </div>
              <div className="label">
                <Loader2 size={16} className="spin" />
                {progress < 100 ? `Uploading ${progress}%` : "Upload complete. Running the model…"}
              </div>
            </div>
          )}

          {error && (
            <div className="nids-error" role="alert">
              <AlertTriangle size={20} aria-hidden="true" style={{ flex: "none", marginTop: 2 }} />
              <div>
                <p className="title">Analysis failed</p>
                <p>{error}</p>
              </div>
            </div>
          )}
        </section>

        {/* Results */}
        {result && (
          <>
            <section
              className={`nids-verdict ${attacks > 0 ? "threat" : "safe"}`}
              aria-live="polite"
            >
              {attacks > 0 ? <ShieldAlert size={34} aria-hidden="true" /> : <ShieldCheck size={34} aria-hidden="true" />}
              <div className="grow">
                <h2>
                  {attacks > 0
                    ? `${formatNumber(attacks)} suspicious ${attacks === 1 ? "record" : "records"} found`
                    : "No attacks detected"}
                </h2>
                <p>
                  {attacks > 0
                    ? `${attackRate.toFixed(1)}% of ${formatNumber(total)} records in ${result.filename || file?.name} were classified as attacks.`
                    : `All ${formatNumber(total)} records in ${result.filename || file?.name} were classified as benign.`}
                </p>
              </div>
              <button type="button" className="nids-btn" onClick={exportCsv} disabled={filtered.length === 0}>
                <Download size={18} />
                Export results
              </button>
            </section>

            <section className="nids-stats" aria-label="Detection totals">
              <div className="nids-stat">
                <div className="row">
                  <Activity size={16} aria-hidden="true" /> Total records
                </div>
                <div className="value">{formatNumber(total)}</div>
                <div className="note">{result.filename}</div>
              </div>
              <div className="nids-stat benign">
                <div className="row">
                  <ShieldCheck size={16} aria-hidden="true" /> Benign
                </div>
                <div className="value">{formatNumber(benign)}</div>
                <div className="note">{total > 0 ? `${((benign / total) * 100).toFixed(1)}% of traffic` : "—"}</div>
              </div>
              <div className="nids-stat attack">
                <div className="row">
                  <ShieldAlert size={16} aria-hidden="true" /> Attacks
                </div>
                <div className="value">{formatNumber(attacks)}</div>
                <div className="note">{attackRate.toFixed(1)}% of traffic</div>
              </div>
              <div className="nids-stat">
                <div className="row">
                  <AlertTriangle size={16} aria-hidden="true" /> Attack types
                </div>
                <div className="value">{formatNumber(attackOnlyData.length)}</div>
                <div className="note">
                  {attackOnlyData.length > 0 ? `Most common: ${attackOnlyData[0].name}` : "None observed"}
                </div>
              </div>
            </section>

            <section className="nids-charts">
              <div className="nids-panel">
                <h2>Benign vs attack</h2>
                <p className="sub">Share of all records.</p>
                <div className="nids-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="58%"
                        outerRadius="85%"
                        paddingAngle={2}
                        stroke="none"
                      >
                        {pieData.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v, n) => [formatNumber(v), n]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="nids-legend">
                  {pieData.map((d) => (
                    <span className="item" key={d.name}>
                      <span className="dot" style={{ background: d.color }} />
                      {d.name}: {formatNumber(d.value)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="nids-panel">
                <h2>Records by class</h2>
                <p className="sub">How many records the model assigned to each class.</p>
                <div className="nids-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summaryData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e1e7ed" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#4b5b6b" }} interval={0} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#4b5b6b" }} width={48} />
                      <Tooltip formatter={(v) => [formatNumber(v), "Records"]} cursor={{ fill: "#eef2f6" }} />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {summaryData.map((d) => (
                          <Cell key={d.name} fill={colorFor(d.name)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            <section className="nids-panel" aria-labelledby="summary-title">
              <h2 id="summary-title">Class breakdown</h2>
              <table className="nids-summary">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th className="num">Records</th>
                    <th className="num">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {summaryData.map((d) => (
                    <tr key={d.name}>
                      <td>
                        <span className="nids-legend">
                          <span className="item">
                            <span className="dot" style={{ background: colorFor(d.name) }} />
                            {d.name}
                          </span>
                        </span>
                      </td>
                      <td className="num">{formatNumber(d.count)}</td>
                      <td className="num">{total > 0 ? `${((d.count / total) * 100).toFixed(1)}%` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="nids-panel" aria-labelledby="records-title">
              <h2 id="records-title">Record-level predictions</h2>
              <p className="sub">Search, filter by class, and page through every classified record.</p>

              {predictions.length === 0 ? (
                <div className="nids-empty">The backend did not return per-record predictions for this file.</div>
              ) : (
                <>
                  <div className="nids-toolbar">
                    <div className="search">
                      <Search size={16} aria-hidden="true" />
                      <input
                        type="search"
                        placeholder="Search records"
                        aria-label="Search records"
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value);
                          setPage(1);
                        }}
                      />
                    </div>
                    <select
                      aria-label="Filter by class"
                      value={classFilter}
                      onChange={(e) => {
                        setClassFilter(e.target.value);
                        setPage(1);
                      }}
                    >
                      <option value="ALL">All classes</option>
                      <option value="ATTACKS_ONLY">Attacks only</option>
                      {classNames.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="nids-table-wrap">
                    <table className="nids-table">
                      <thead>
                        <tr>
                          <th>Row</th>
                          {columns.length > 0 ? (
                            columns.map((c) => <th key={c}>{c}</th>)
                          ) : (
                            <th>prediction</th>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {pageRows.length === 0 ? (
                          <tr>
                            <td colSpan={(columns.length || 1) + 1} className="nids-empty">
                              No records match your search or filter.
                            </td>
                          </tr>
                        ) : (
                          pageRows.map(({ row, index }) => {
                            const label = getLabel(row);
                            const benignRow = isBenignLabel(label);
                            return (
                              <tr key={index} className={benignRow ? "" : "attack-row"}>
                                <td>{index + 1}</td>
                                {columns.length > 0 && row && typeof row === "object" ? (
                                  columns.map((c) => {
                                    if (c === labelKey) {
                                      return (
                                        <td key={c}>
                                          <span className={`nids-badge ${benignRow ? "benign" : "attack"}`}>
                                            {label}
                                          </span>
                                        </td>
                                      );
                                    }
                                    if (c === confKey) {
                                      const conf = getConfidence(row);
                                      return <td key={c}>{conf === null ? "—" : `${conf.toFixed(1)}%`}</td>;
                                    }
                                    return <td key={c}>{formatCell(row[c])}</td>;
                                  })
                                ) : (
                                  <td>
                                    <span className={`nids-badge ${benignRow ? "benign" : "attack"}`}>{label}</span>
                                  </td>
                                )}
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="nids-pager">
                    <span>
                      {filtered.length === 0
                        ? "0 records"
                        : `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                            safePage * PAGE_SIZE,
                            filtered.length
                          )} of ${formatNumber(filtered.length)}`}
                    </span>
                    <div className="btns">
                      <button
                        type="button"
                        className="nids-btn"
                        onClick={() => setPage(Math.max(1, safePage - 1))}
                        disabled={safePage <= 1}
                        aria-label="Previous page"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span>
                        Page {safePage} of {totalPages}
                      </span>
                      <button
                        type="button"
                        className="nids-btn"
                        onClick={() => setPage(Math.min(totalPages, safePage + 1))}
                        disabled={safePage >= totalPages}
                        aria-label="Next page"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}