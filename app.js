// ---------- Config ----------
const DEFAULT_EMAIL_TO = "YOUR_EMAIL_HERE@domain.com"; // <-- CHANGE THIS
const LS_FAVS = "pp_favorites_v1";
const LS_REPORTS = "pp_reports_v1";
const LS_LAST_REPORT = "pp_last_report_v1";

// ---------- Data ----------
const QUICK_CODE_LINKS = [
  {
    title: "NC Plumbing Code (official)",
    desc: "NC State Plumbing Code (adopted + amendments).",
    href: "https://codes.iccsafe.org/content/NCPC2018P1",
  },
  {
    title: "NC Building Codes (OSFM)",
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

function saveLastReport(report) {
  localStorage.setItem(LS_LAST_REPORT, JSON.stringify(report));
}
function loadLastReport() {
  try {
    return JSON.parse(localStorage.getItem(LS_LAST_REPORT) || "null");
  } catch {
    return null;
  }
}

// ---------- UI ----------
const views = ["dashboard", "report", "codes", "help"];

function setView(name) {
  document.querySelectorAll(".tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.nav === name);
  });

  views.forEach((v) => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.classList.toggle("active", v === name);
  });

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

function escapeHtml(s) {
  return String(s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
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
  const c = document.getElementById("fav-count");
  if (c) c.textContent = String(favs.size);
}
updateFavCount();

function toggleFav(id) {
  if (favs.has(id)) favs.delete(id);
  else favs.add(id);
  saveFavs(favs);
  updateFavCount();
  renderCodes();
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
  const input = document.getElementById("code-search");
  const q = (input?.value || "").trim().toLowerCase();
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
    head.appendChild(
      el("div", {
        html: `<div class="item-title">${escapeHtml(c.title)}</div>
              <div class="muted small">ID: <code>${escapeHtml(c.id)}</code></div>`,
      })
    );

    const btn = el("button", {
      class: `btn ${isFav ? "btn-primary" : "btn-outline"}`,
      type: "button",
    });
    btn.textContent = isFav ? "Saved" : "Save";
    btn.addEventListener("click", () => toggleFav(c.id));
    head.appendChild(btn);

    const item = el("div", { class: "item" });
    item.appendChild(head);
    item.appendChild(el("div", { class: "item-sub", html: escapeHtml(c.summary) }));

    const tags = el("div", { class: "tags" });
    c.tags.forEach((t) => tags.appendChild(el("span", { class: "tag", html: escapeHtml(t) })));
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
  if (!wrap) return;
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

// ---------- Camera + Files (show chips) ----------
const fileInput = document.getElementById("files");
const cameraInput = document.getElementById("camera");
const fileList = document.getElementById("file-list");

let selectedFiles = []; // we merge camera + files here (client-side only)

function renderFileChips() {
  if (!fileList) return;
  fileList.innerHTML = "";
  selectedFiles.forEach((f) => {
    fileList.appendChild(el("span", { class: "chip", html: escapeHtml(f.name) }));
  });
}

function addFilesFromInput(inputEl) {
  const files = Array.from(inputEl.files || []);
  if (!files.length) return;

  // Merge: keep existing + add new (avoid duplicates by name/size)
  files.forEach((nf) => {
    const exists = selectedFiles.some((ef) => ef.name === nf.name && ef.size === nf.size);
    if (!exists) selectedFiles.push(nf);
  });

  // Clear the input so you can take another camera pic even with same name
  inputEl.value = "";

  renderFileChips();
}

if (fileInput) {
  fileInput.addEventListener("change", () => addFilesFromInput(fileInput));
}
if (cameraInput) {
  cameraInput.addEventListener("change", () => addFilesFromInput(cameraInput));
}

// ---------- Daily report submit ----------
const reportForm = document.getElementById("report-form");
const reportClear = document.getElementById("report-clear");
const reportToast = document.getElementById("report-toast");

if (reportClear) {
  reportClear.addEventListener("click", () => {
    reportForm?.reset();
    selectedFiles = [];
    renderFileChips();
    if (reportToast) {
      reportToast.textContent = "";
      reportToast.className = "toast";
    }
  });
}

function buildReportFromForm() {
  const data = new FormData(reportForm);
  return {
    date: new Date().toLocaleString(),
    jobName: data.get("jobName") || "",
    building: data.get("building") || "",
    unitRange: data.get("unitRange") || "",
    crewLead: data.get("crewLead") || "",
    notes: data.get("notes") || "",
    files: selectedFiles.map((f) => f.name),
  };
}

if (reportForm) {
  reportForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const report = buildReportFromForm();

    const reports = loadReports();
    reports.unshift(report);
    saveReports(reports);
    saveLastReport(report);

    if (reportToast) {
      reportToast.textContent = "✅ Report saved on this device (mock).";
      reportToast.className = "toast ok";
    }

    updateFavCount();
    renderRecentReports();
  });
}

// ---------- PDF Export / Share ----------
function formatReportText(r) {
  return [
    `Pronto Plumbing — Daily Report`,
    `Date: ${r.date || ""}`,
    ``,
    `Job/Project: ${r.jobName || ""}`,
    `Building: ${r.building || ""}`,
    `Unit range/Area: ${r.unitRange || ""}`,
    `Crew lead: ${r.crewLead || ""}`,
    ``,
    `Work completed + blockers:`,
    `${r.notes || ""}`,
    ``,
    `Files: ${(r.files || []).join(", ") || "None"}`
  ].join("\n");
}

function generateReportPDF(r) {
  const jspdf = window.jspdf;
  if (!jspdf || !jspdf.jsPDF) throw new Error("jsPDF not loaded");

  const doc = new jspdf.jsPDF({ unit: "pt", format: "letter" });
  const margin = 48;
  const pageWidth = doc.internal.pageSize.getWidth();
  const usableWidth = pageWidth - margin * 2;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Daily Report", margin, 60);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  const text = formatReportText(r);
  const lines = doc.splitTextToSize(text, usableWidth);

  let y = 90;
  const lineHeight = 14;
  const pageHeight = doc.internal.pageSize.getHeight();

  lines.forEach((line) => {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(line, margin, y);
    y += lineHeight;
  });

  const filename = `Daily-Report_${(r.jobName || "Job").replace(/[^a-z0-9-_]+/gi, "_")}_${new Date()
    .toISOString()
    .slice(0, 10)}.pdf`;

  const blob = doc.output("blob");
  return { blob, filename };
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function sharePDF(blob, filename) {
  const file = new File([blob], filename, { type: "application/pdf" });

  if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
    await navigator.share({
      title: "Daily Report PDF",
      text: "Daily report attached.",
      files: [file],
    });
    return true;
  }
  return false;
}

function getReportForPDF() {
  // Prefer last submitted report; fallback to current form contents
  const last = loadLastReport();
  if (last) return last;
  return buildReportFromForm();
}

const exportBtn = document.getElementById("export-pdf");
const shareBtn = document.getElementById("share-pdf");

if (exportBtn) {
  exportBtn.addEventListener("click", () => {
    try {
      const r = getReportForPDF();
      const { blob, filename } = generateReportPDF(r);
      downloadBlob(blob, filename);

      if (reportToast) {
        reportToast.textContent = "✅ PDF downloaded. Use Share to send it.";
        reportToast.className = "toast ok";
      }
    } catch (err) {
      if (reportToast) {
        reportToast.textContent = "❌ Could not generate PDF. (jsPDF not loaded?)";
        reportToast.className = "toast";
      }
    }
  });
}

if (shareBtn) {
  shareBtn.addEventListener("click", async () => {
    try {
      const r = getReportForPDF();
      const { blob, filename } = generateReportPDF(r);

      const shared = await sharePDF(blob, filename);
      if (!shared) {
        // Fallback: download + open email draft (no attachment possible via mailto)
        downloadBlob(blob, filename);

        const subject = encodeURIComponent(
          `Daily Report - ${r.jobName || "Job"} - ${new Date().toLocaleDateString()}`
        );
        const body = encodeURIComponent(
          `Daily report PDF downloaded on your device as: ${filename}\n\n` +
            `Attach that PDF to this email and send.\n\n` +
            formatReportText(r)
        );

        window.location.href = `mailto:${DEFAULT_EMAIL_TO}?subject=${subject}&body=${body}`;

        if (reportToast) {
          reportToast.textContent = "📩 PDF downloaded. Email draft opened (attach the PDF).";
          reportToast.className = "toast ok";
        }
      } else {
        if (reportToast) {
          reportToast.textContent = "✅ Share sheet opened. Choose Mail/Text/etc.";
          reportToast.className = "toast ok";
        }
      }
    } catch (err) {
      if (reportToast) {
        reportToast.textContent = "❌ Could not share PDF.";
        reportToast.className = "toast";
      }
    }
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
    if (codeSearch) codeSearch.value = "";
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
