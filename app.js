// ---------- Data ----------
const QUICK_CODE_LINKS = [
  {
    title: "NC Plumbing Code (official)",
    desc: "NC State Plumbing Code (adopted + amendments).",
    href: "https://codes.iccsafe.org/content/NCPC2018P1",
  },
  {
    title: "NC Building Code Council / OSFM",
    desc: "Adoptions, interpretations, and updates.",
    href: "https://www.ncosfm.gov/building-codes",
  },
  {
    title: "NC Code Amendments",
    desc: "State-specific amendments to base codes.",
    href: "https://www.ncosfm.gov/building-codes/amendments",
  },
  {
    title: "ICC Code Library",
    desc: "Search ICC codes when referenced by inspectors.",
    href: "https://codes.iccsafe.org/",
  },
];

const INTERNAL_NOTES = [
  {
    id: "note-001",
    title: "Firestopping around penetrations",
    tags: ["fire caulk", "penetrations", "rated assemblies"],
    summary:
      "Maintain rating of fire-resistance-rated assemblies where piping penetrates walls/floors. Use approved systems and follow listing details.",
  },
  {
    id: "note-002",
    title: "DWV sizing and venting basics",
    tags: ["dwv", "vent", "stack", "fixture units"],
    summary:
      "Size drainage/vent based on fixture units and developed length. Verify branch/stack sizing and required vent connections.",
  },
  {
    id: "note-003",
    title: "PEX support & protection",
    tags: ["pex", "support", "nail plates"],
    summary:
      "Support per manufacturer/code. Protect where subject to damage (studs/plates) using nail plates or sleeves as required.",
  },
  {
    id: "note-004",
    title: "T&P discharge basics",
    tags: ["water heater", "t&p", "discharge"],
    summary:
      "Provide T&P discharge piping correctly terminated per code and manufacturer instructions.",
  },
];

// ---------- Storage helpers ----------
const LS_FAVS = "pp_favorites_v1";
const LS_REPORTS = "pp_reports_v1";

function loadFavs() {
  try {
    const arr = JSON.parse(localStorage.getItem(LS_FAVS) || "[]");
    return new Set(arr);
  } catch {
    return new Set();
  }
}
function saveFavs(set) {
  localStorage.setItem(LS_FAVS, JSON.stringify(Array.from(set)));
}

function loadReports() {
  try {
    return JSON.parse(localStorage.getItem(LS_REPORTS) || "[]");
  } catch {
    return [];
  }
}
function saveReports(reports) {
  localStorage.setItem(LS_REPORTS, JSON.stringify(reports));
}

// ---------- UI ----------
const views = ["dashboard", "report", "codes", "help"];

function setView(name) {
  // tabs
  document.querySelectorAll(".tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.nav === name);
  });

  // views
  views.forEach((v) => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.classList.toggle("active", v === name);
  });

  // update dynamic panels when switching
  if (name === "dashboard") renderRecentReports();
  if (name === "codes") renderCodes();
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else node.setAttribute(k, v);
  });
  children.forEach((c) => node.appendChild(c));
  return node;
}

// ---------- Render quick links ----------
function renderQuickLinks() {
  const wrap = document.getElementById("quick-links");
  wrap.innerHTML = "";
  QUICK_CODE_LINKS.forEach((l) => {
    const a = el("a", {
      class: "link-card",
      href: l.href,
      target: "_blank",
      rel: "noreferrer",
    });
    a.appendChild(el("div", { class: "link-title", html: l.title }));
    a.appendChild(el("div", { class: "link-desc", html: l.desc }));
    wrap.appendChild(a);
  });
}

// ---------- Codes ----------
let favs = loadFavs();

function updateFavCount() {
  document.getElementById("fav-count").textContent = String(favs.size);
}
updateFavCount();

function toggleFav(id) {
  if (favs.has(id)) favs.delete(id);
  else favs.add(id);
  saveFavs(favs);
  updateFavCount();
  renderCodes(); // re-render panels
}

function renderFavList() {
  const wrap = document.getElementById("fav-list");
  wrap.innerHTML = "";
  if (favs.size === 0) {
    wrap.appendChild(
      el("div", { class: "item muted", html: "No favorites yet. Save the stuff you actually use." })
    );
    return;
  }
  Array.from(favs).forEach((id) => {
    wrap.appendChild(el("div", { class: "item" }, [
      el("div", { class: "item-title", html: `<code>${id}</code>` }),
    ]));
  });
}

function renderCodeResults() {
  const q = (document.getElementById("code-search").value || "").trim().toLowerCase();
  const wrap = document.getElementById("code-results");
  wrap.innerHTML = "";

  const list = !q
    ? INTERNAL_NOTES
    : INTERNAL_NOTES.filter((c) => {
        const hay = `${c.title} ${c.summary} ${c.tags.join(" ")}`.toLowerCase();
        return hay.includes(q);
      });

  if (list.length === 0) {
    wrap.appendChild(el("div", { class: "item muted", html: "No matches." }));
    return;
  }

  list.forEach((c) => {
    const isFav = favs.has(c.id);

    const head = el("div", { class: "item-head" });
    head.appendChild(el("div", { html: `<div class="item-title">${c.title}</div><div class="muted small">ID: <code>${c.id}</code></div>` }));

    const btn = el("button", {
      class: `btn ${isFav ? "btn-primary" : "btn-outline"}`,
      type: "button",
    });
    btn.textContent = isFav ? "Saved" : "Save";
    btn.addEventListener("click", () => toggleFav(c.id));
    head.appendChild(btn);

    const item = el("div", { class: "item" });
    item.appendChild(head);
    item.appendChild(el("div", { class: "item-sub", html: c.summary }));

    const tags = el("div", { class: "tags" });
    c.tags.forEach((t) => tags.appendChild(el("span", { class: "tag", html: t })));
    item.appendChild(tags);

    wrap.appendChild(item);
  });
}

function renderCodes() {
  renderQuickLinks();
  renderFavList();
  renderCodeResults();
}

// ---------- Reports ----------
function renderRecentReports() {
  const wrap = document.getElementById("recent-reports");
  wrap.innerHTML = "";
  const reports = loadReports().slice(0, 8);

  if (reports.length === 0) {
    wrap.appendChild(el("div", { class: "item muted", html: "No reports on this device yet." }));
    return;
  }

  reports.forEach((r) => {
    const html = `
      <div class="item-title">${escapeHtml(r.jobName || "Daily Report")}</div>
      <div class="muted small">
        ${escapeHtml(r.date)} • ${escapeHtml(r.building || "—")} • ${escapeHtml(r.unitRange || "—")}
      </div>
      <div class="item-sub">${escapeHtml((r.notes || "").slice(0, 140))}${(r.notes || "").length > 140 ? "…" : ""}</div>
      ${r.files && r.files.length ? `<div class="muted small mt-xs">Files: ${r.files.map(escapeHtml).join(", ")}</div>` : ""}
    `;
    wrap.appendChild(el("div", { class: "item", html }));
  });
}

function escapeHtml(s) {
  return String(s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// File chips
const fileInput = document.getElementById("files");
const fileList = document.getElementById("file-list");
if (fileInput) {
  fileInput.addEventListener("change", () => {
    fileList.innerHTML = "";
    const files = Array.from(fileInput.files || []);
    files.forEach((f) => {
      fileList.appendChild(el("span", { class: "chip", html: f.name }));
    });
  });
}

const reportForm = document.getElementById("report-form");
const reportClear = document.getElementById("report-clear");
const reportToast = document.getElementById("report-toast");

if (reportClear) {
  reportClear.addEventListener("click", () => {
    reportForm.reset();
    fileList.innerHTML = "";
    reportToast.textContent = "";
    reportToast.className = "toast";
  });
}

if (reportForm) {
  reportForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = new FormData(reportForm);
    const files = Array.from(fileInput.files || []).map((f) => f.name);

    const report = {
      date: new Date().toLocaleString(),
      jobName: data.get("jobName") || "",
      building: data.get("building") || "",
      unitRange: data.get("unitRange") || "",
      crewLead: data.get("crewLead") || "",
      notes: data.get("notes") || "",
      files,
    };

    const reports = loadReports();
    reports.unshift(report);
    saveReports(reports);

    reportToast.textContent = "✅ Report saved on this device (mock).";
    reportToast.className = "toast ok";

    // keep form data if you want; if not, uncomment:
    // reportForm.reset(); fileList.innerHTML = "";

    updateFavCount();
    renderRecentReports();
  });
}

// ---------- Navigation wiring ----------
document.querySelectorAll("[data-nav]").forEach((btn) => {
  btn.addEventListener("click", () => setView(btn.dataset.nav));
});

// Code search handlers
const codeSearch = document.getElementById("code-search");
const codeClear = document.getElementById("code-clear");
if (codeSearch) codeSearch.addEventListener("input", renderCodeResults);
if (codeClear)
  codeClear.addEventListener("click", () => {
    codeSearch.value = "";
    renderCodeResults();
  });

// ---------- PWA (service worker) ----------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

// initial render
renderQuickLinks();
renderRecentReports();
renderCodes();
