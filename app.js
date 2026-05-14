// ══════════════════════════════════════════════════════════════════
//  ComplaintAI — App Logic
//  Depends on: ai-engine.js (classify), data.js (SAMPLE_COMPLAINTS)
// ══════════════════════════════════════════════════════════════════

/* ── State ── */
let complaints = [];
let sortAsc    = false;

/* ── Persistence ── */
function save() {
  try { localStorage.setItem("cms_v2", JSON.stringify(complaints)); } catch (e) {}
}

function load() {
  try { return JSON.parse(localStorage.getItem("cms_v2") || "[]"); } catch (e) { return []; }
}

/* ── Build a complaint object ── */
function buildComplaint(name, email, description) {
  const ai = classify(description);           // from ai-engine.js
  return {
    id:   String(Date.now()) + String(Math.floor(Math.random() * 10000)),
    name,
    email,
    description,
    ...ai,
    status: "New",
    date:   new Date().toISOString()
  };
}

/* ── Seed sample data (first load only) ── */
function seedIfEmpty() {
  if (complaints.length > 0) return;
  let offset = 0;
  SAMPLE_COMPLAINTS.forEach(s => {           // from data.js
    const c = buildComplaint(s.name, s.email, s.description);
    if (s.extraStatus) c.status = s.extraStatus;
    c.date = new Date(Date.now() - offset++ * 86_400_000).toISOString();
    complaints.push(c);
  });
  save();
}

// ── Navigation ────────────────────────────────────────────────────
function showPage(id) {
  document.querySelectorAll(".page")
          .forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-btn")
          .forEach(b => b.classList.remove("active"));
  document.getElementById("page-" + id).classList.add("active");
  document.getElementById("btn-"  + id).classList.add("active");
  if (id === "dashboard") { renderMetrics(); renderCards(); }
}

// ── Metrics ───────────────────────────────────────────────────────
function renderMetrics() {
  const total    = complaints.length;
  const open     = complaints.filter(c => c.status === "New").length;
  const inprog   = complaints.filter(c => c.status === "In Progress").length;
  const resolved = complaints.filter(c => c.status === "Resolved").length;

  document.getElementById("metrics").innerHTML = `
    <div class="metric-card">
      <div class="metric-label">Total Complaints</div>
      <div class="metric-value total">${total}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Open (New)</div>
      <div class="metric-value open">${open}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">In Progress</div>
      <div class="metric-value inprog">${inprog}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Resolved</div>
      <div class="metric-value resolved">${resolved}</div>
    </div>`;
}

// ── Cards ─────────────────────────────────────────────────────────
function toggleSort() { sortAsc = !sortAsc; renderCards(); }

function renderCards() {
  const catF = document.getElementById("filter-cat").value;
  const priF = document.getElementById("filter-pri").value;
  const staF = document.getElementById("filter-status").value;

  let list = complaints.filter(c => {
    if (catF && c.category !== catF) return false;
    if (priF && c.priority !== priF) return false;
    if (staF && c.status   !== staF) return false;
    return true;
  });

  list.sort((a, b) => sortAsc ? a.score - b.score : b.score - a.score);

  const el = document.getElementById("cards");
  if (!list.length) {
    el.innerHTML = `
      <div class="empty-state">
        <h3>No complaints found</h3>
        <p>Adjust your filters or submit a new complaint.</p>
      </div>`;
    return;
  }
  el.innerHTML = list.map((c, i) => cardHTML(c, i)).join("");
}

/* Helper maps */
function priorityClass(p) {
  return { Critical: "critical", High: "high", Medium: "medium", Low: "low" }[p] || "low";
}
function statusClass(s) {
  return {
    "New":         "badge-status-new",
    "In Progress": "badge-status-inprog",
    "Resolved":    "badge-status-resolved"
  }[s] || "badge-status-new";
}
function scoreColor(s) {
  if (s >= 75) return "#ef4444";
  if (s >= 50) return "#f97316";
  if (s >= 25) return "#3b82f6";
  return "#22c55e";
}

function cardHTML(c, i) {
  const canProgress = c.status === "New";
  const canResolve  = c.status === "In Progress";
  const canReopen   = c.status === "Resolved";
  const dateStr     = new Date(c.date).toLocaleDateString("en-US",
    { month: "short", day: "numeric", year: "numeric" });

  return `
<div class="card" style="animation-delay:${i * 0.05}s" id="card-${c.id}">
  <div class="card-header">
    <div>
      <div class="card-name">${esc(c.name)}</div>
      <div class="card-email">${esc(c.email)}</div>
    </div>
    <div class="badges">
      <span class="badge badge-${priorityClass(c.priority)}">${c.priority}</span>
      <span class="badge badge-cat">${c.category}</span>
      <span class="badge ${statusClass(c.status)}">${c.status}</span>
    </div>
  </div>
  <div class="card-desc">${esc(c.description)}</div>
  <div class="score-bar-wrap">
    <div class="score-bar">
      <div class="score-bar-fill"
           style="width:${c.score}%;background:${scoreColor(c.score)}">
      </div>
    </div>
    <span class="score-label">${c.score}</span>
  </div>
  <div class="ai-reason">
    <div class="ai-reason-label">🤖 AI Reasoning</div>
    ${esc(c.aiReason)}
  </div>
  <div class="card-footer">
    ${canProgress ? `<button class="status-btn"
        onclick="updateStatus('${c.id}','In Progress')">▶ Start</button>` : ""}
    ${canResolve  ? `<button class="status-btn"
        onclick="updateStatus('${c.id}','Resolved')">✓ Resolve</button>` : ""}
    ${canReopen   ? `<button class="status-btn"
        onclick="updateStatus('${c.id}','New')">↺ Reopen</button>` : ""}
    <span class="card-date">${dateStr}</span>
  </div>
</div>`;
}

function updateStatus(id, newStatus) {
  const c = complaints.find(x => x.id === id);
  if (!c) return;
  c.status = newStatus;
  save();
  renderMetrics();
  renderCards();
  showToast(`Status updated to "${newStatus}"`, false);
}

// ── Submit Form ───────────────────────────────────────────────────
function submitComplaint() {
  const name  = document.getElementById("f-name").value.trim();
  const email = document.getElementById("f-email").value.trim();
  const desc  = document.getElementById("f-desc").value.trim();

  if (!name || !email || !desc) {
    showToast("Please fill in all fields.", true); return;
  }
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
    showToast("Enter a valid email.", true); return;
  }
  if (desc.length < 10) {
    showToast("Complaint description too short.", true); return;
  }

  complaints.unshift(buildComplaint(name, email, desc));
  save();

  document.getElementById("f-name").value  = "";
  document.getElementById("f-email").value = "";
  document.getElementById("f-desc").value  = "";

  showToast("✅ Complaint submitted & analyzed!", false);
  setTimeout(() => showPage("dashboard"), 900);
}

// ── Utilities ─────────────────────────────────────────────────────
function showToast(msg, isError) {
  document.querySelectorAll(".toast").forEach(t => t.remove());
  const t = document.createElement("div");
  t.className  = "toast" + (isError ? " error" : "");
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Bootstrap ─────────────────────────────────────────────────────
complaints = load();
seedIfEmpty();
renderMetrics();
renderCards();
