const API = "https://sabil-api.muhamedabufaris.workers.dev";
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const state = {
  view: "overview",
  enquiries: [],
  customers: [],
  mailItems: [],
  mailSelected: null,
  evisaItems: [],
  evisaSelected: null,
  quotations: [],
  bookings: [],
  payments: [],
  equipment: [],
  fleet: [],
  gmail: { connected: false, senderEmail: null, connectedAt: null },
};

const EVISA_STATUSES = [
  ["submitted_to_sabil", "Received by SABIL"],
  ["under_review", "Under review"],
  ["documents_required", "Documents required"],
  ["ready_for_sponsorship", "Ready for sponsorship"],
  ["submitted_to_authority", "Submitted to authority"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["withdrawn", "Withdrawn"],
];

const QUOTE_STATUSES = ["draft", "sent", "accepted", "rejected", "expired"];
const BOOKING_STATUSES = ["requested", "confirmed", "in_progress", "completed", "cancelled"];
const PAYMENT_STATUSES = ["pending", "submitted", "verified", "rejected", "refunded"];
const BOOKING_TYPE_LABELS = {
  travel: "Travel",
  mobility: "Mobility",
  hospitality: "Hospitality",
  equipment: "Media & Equipment",
  academy: "Discovery",
  events: "Events",
  outdoor: "Outdoor",
  business_solutions: "Business Solutions",
};

const fmtDate = (v) => {
  if (!v) return "—";
  const value = String(v);
  const normalized = value.includes("T") ? value : value.replace(" ", "T") + "Z";
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
};
const fmtMoney = (minor, currency = "LYD") => {
  const amt = (Number(minor || 0) / 100).toFixed(2);
  return `${amt} ${currency || "LYD"}`;
};
const toMinor = (v) => Math.max(0, Math.round((Number(v) || 0) * 100));
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const statusLabel = (s) => (s || "new").replaceAll("_", " ");

let noticeTimer;
function notify(message, error = false) {
  const n = $("#notice");
  if (!n) return;
  n.textContent = message;
  n.classList.toggle("error", error);
  n.classList.remove("hidden");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => n.classList.add("hidden"), 4500);
}

async function api(path, options = {}) {
  const r = await fetch(API + path, {
    ...options,
    credentials: "include",
    headers: { "content-type": "application/json", ...(options.headers || {}) },
  });
  let data = {};
  try {
    data = await r.json();
  } catch {}
  if (r.status === 401 || r.status === 403) {
    const err = new Error(data.error || "Your session has expired. Please sign in again.");
    err.status = r.status;
    throw err;
  }
  if (!r.ok) {
    const err = new Error(data.error || "Request failed.");
    err.status = r.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function compressCatalogImage(file, maxDim = 1400, quality = 0.82) {
  if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type || "")) return file;
  if (file.size <= 220 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * scale));
    const h = Math.max(1, Math.round(bmp.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bmp, 0, 0, w, h);
    if (typeof bmp.close === "function") bmp.close();
    const outType = "image/webp";
    let blob = await new Promise((res) => canvas.toBlob(res, outType, quality));
    if (!blob || blob.type !== outType) {
      blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
    }
    if (!blob || blob.size >= file.size) return file;
    const ext = blob.type === "image/webp" ? ".webp" : ".jpg";
    const base = (file.name || "photo").replace(/\.[^.]+$/, "");
    return new File([blob], base + ext, { type: blob.type });
  } catch {
    return file;
  }
}

async function uploadCatalogPhoto(entityType, entityId, file) {
  if (!file) return null;
  if (file.size > 12 * 1024 * 1024) throw new Error("Photo must be 12 MB or smaller.");
  const optimized = await compressCatalogImage(file);
  if (optimized.size > 5 * 1024 * 1024) throw new Error("Photo must be 5 MB or smaller after compression.");
  const fd = new FormData();
  fd.append("entity_type", entityType);
  if (entityId) fd.append("entity_id", entityId);
  fd.append("file", optimized);
  const r = await fetch(API + "/admin-api/catalog/upload", { method: "POST", credentials: "include", body: fd });
  const data = await r.json().catch(() => ({ error: "Upload failed." }));
  if (!r.ok) throw new Error(data.error || "Photo upload failed.");
  return data;
}

function updateGmailUI(g) {
  state.gmail = g || { connected: false, senderEmail: null, connectedAt: null };
  const pill = $("#topGmailBadge");
  if (pill) {
    pill.classList.remove("hidden", "connected", "disconnected");
    if (state.gmail.connected) {
      pill.textContent = "Google: " + (state.gmail.senderEmail || "connected");
      pill.classList.add("connected");
    } else {
      pill.textContent = "Google: not connected";
      pill.classList.add("disconnected");
    }
  }
  const statusEl = $("#gmailStatusText");
  if (statusEl) {
    statusEl.textContent = state.gmail.connected
      ? "Connected as " + state.gmail.senderEmail + " (Gmail + Google Drive storage — reconnect once if Drive uploads ask for permission)"
      : "Not connected — connect info@lm.com.ly to enable Gmail replies & Google One Drive file uploads.";
  }
  const connAt = $("#gmailConnectedAt");
  if (connAt) connAt.textContent = state.gmail.connectedAt ? "Connected: " + fmtDate(state.gmail.connectedAt) : "";
  const btn = $("#connectGmailBtn");
  if (btn) btn.textContent = state.gmail.connected ? "Reconnect Google (Gmail + Drive)" : "Connect Google (Gmail + Drive)";
  const statState = $("#statGmailState");
  if (statState) statState.textContent = state.gmail.connected ? "Connected" : "Not set";
  const statEmail = $("#statGmailEmail");
  if (statEmail) statEmail.textContent = state.gmail.connected ? state.gmail.senderEmail : "Connect in Mail Desk";
}

function showView(name, updateHash = true) {
  const validViews = ["overview", "enquiries", "mail", "evisa", "quotations", "bookings", "schedule", "payments", "analytics", "customers", "livemap", "team", "equipment", "fleet", "stafflog"];
  const target = validViews.includes(name) ? name : "overview";
  state.view = target;
  $$(".view").forEach((v) => v.classList.add("hidden"));
  $("#" + target + "View").classList.remove("hidden");
  $$(".nav[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === target));
  if (updateHash && location.hash !== "#" + target) history.replaceState(null, "", "#" + target);
  if (target === "overview") loadOverview();
  if (target === "enquiries") loadEnquiries();
  if (target === "mail") loadMailDesk();
  if (target === "evisa") loadEvisaDesk();
  if (target === "quotations") loadQuotations();
  if (target === "bookings") loadBookings();
  if (target === "schedule") loadScheduleView();
  if (target === "payments") { loadPayments(); loadPaymentSettings(); }
  if (target === "analytics") loadAnalyticsView();
  if (target === "customers") loadCustomers();
  if (target === "livemap") loadLiveMapView();
  if (target === "team") loadTeamDesk();
  if (target === "equipment") loadEquipmentDesk();
  if (target === "fleet") loadFleetDesk();
  if (target === "stafflog") loadStaffActivityLog();
}

$$(".nav[data-view]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
$$("[data-goto]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.goto)));
window.addEventListener("hashchange", () => {
  if (!$("#adminWorkspace").classList.contains("hidden")) {
    const h = location.hash.replace("#", "");
    if (h && h !== state.view) showView(h, false);
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("#detailPanel")?.classList.add("hidden");
});
$("#year").textContent = new Date().getFullYear();

/* ---------- REUSABLE IN-APP MODAL (REPLACES NATIVE CONFIRM/PROMPT) ---------- */
function openAdminDialog({ title = "Confirm Action", message = "", confirmText = "Confirm", danger = false, promptMode = false, inputLabel = "", inputType = "text", placeholder = "", minLength = 0 }) {
  return new Promise((resolve) => {
    const backdrop = $("#adminModal");
    if (!backdrop) return resolve(promptMode ? null : false);
    const titleEl = $("#admModalTitle");
    const msgEl = $("#admModalMsg");
    const wrapEl = $("#admModalInputWrap");
    const lblEl = $("#admModalInputLabel");
    const inpEl = $("#admModalInput");
    const errEl = $("#admModalErr");
    const okBtn = $("#admModalOk");
    const cancelBtn = $("#admModalCancel");
    const closeBtn = $("#admModalClose");

    titleEl.textContent = title;
    msgEl.textContent = message;
    okBtn.textContent = confirmText;
    okBtn.classList.toggle("danger", !!danger);
    okBtn.classList.toggle("primary", !danger);
    errEl.textContent = "";

    if (promptMode) {
      wrapEl.classList.remove("hidden");
      lblEl.textContent = inputLabel;
      inpEl.type = inputType;
      inpEl.placeholder = placeholder;
      inpEl.value = "";
    } else {
      wrapEl.classList.add("hidden");
    }

    const cleanup = (val) => {
      backdrop.classList.add("hidden");
      okBtn.removeEventListener("click", onOk);
      cancelBtn.removeEventListener("click", onCancel);
      closeBtn.removeEventListener("click", onCancel);
      backdrop.removeEventListener("click", onBackdrop);
      document.removeEventListener("keydown", onKey);
      resolve(val);
    };
    const onCancel = () => cleanup(promptMode ? null : false);
    const onBackdrop = (ev) => { if (ev.target === backdrop) onCancel(); };
    const onOk = () => {
      if (promptMode) {
        const val = inpEl.value;
        if (!val || val.length < minLength) {
          errEl.textContent = minLength ? `Must be at least ${minLength} characters.` : "This field is required.";
          inpEl.focus();
          return;
        }
        cleanup(val);
      } else {
        cleanup(true);
      }
    };
    const onKey = (ev) => {
      if (ev.key === "Escape") onCancel();
      else if (ev.key === "Enter" && promptMode) { ev.preventDefault(); onOk(); }
    };

    okBtn.addEventListener("click", onOk);
    cancelBtn.addEventListener("click", onCancel);
    closeBtn.addEventListener("click", onCancel);
    backdrop.addEventListener("click", onBackdrop);
    document.addEventListener("keydown", onKey);
    backdrop.classList.remove("hidden");
    setTimeout(() => (promptMode ? inpEl : okBtn).focus(), 30);
  });
}

const adminConfirm = (title, message, opts = {}) =>
  openAdminDialog({ title, message, confirmText: opts.confirmText || "Confirm", danger: !!opts.danger, promptMode: false });

const adminPrompt = (title, message, opts = {}) =>
  openAdminDialog({ title, message, confirmText: opts.confirmText || "Save", promptMode: true, ...opts });

async function loadAuditLog() {
  const wrap = $("#auditLogTable");
  if (!wrap) return;
  try {
    const res = await api("/admin-api/audit?limit=60");
    const items = res.items || [];
    if (!items.length) {
      wrap.innerHTML = '<div class="empty">No audit events recorded yet. Admin sign-ins and sensitive updates will appear here automatically.</div>';
      return;
    }
    wrap.innerHTML = `<table><thead><tr><th>Time</th><th>Action</th><th>Summary</th><th>Source IP Hash</th></tr></thead><tbody>${items
      .map(
        (r) => `<tr>
          <td><span class="subline">${esc(fmtDate(r.created_at))}</span></td>
          <td><span class="badge ${r.action.includes("failed") || r.action.includes("disabled") ? "declined" : "accepted"}">${esc(r.action.replace(/_/g, " "))}</span></td>
          <td>${esc(r.summary || "—")}</td>
          <td><code style="font-size:11px;color:var(--muted)">${esc(r.ip_hash || "—")}</code></td>
        </tr>`
      )
      .join("")}</tbody></table>`;
  } catch (err) {
    wrap.innerHTML = `<div class="empty">${esc(err.message)}</div>`;
  }
}
$("#refreshAuditBtn")?.addEventListener("click", loadAuditLog);


function enquiryRows(rows) {
  if (!rows.length) return '<div class="empty">No enquiries found.</div>';
  return `<table><thead><tr><th>Customer</th><th>Request</th><th>Received</th><th>Status</th><th></th></tr></thead><tbody>${rows
    .map(
      (e) =>
        `<tr><td><span class="customer">${esc(e.full_name)}</span><span class="subline">${esc(
          e.email || e.phone || "No contact details"
        )}</span></td><td>${esc(e.subject || e.division_name || "General enquiry")}<span class="subline">${esc(
          e.division_name || ""
        )}</span></td><td>${esc(fmtDate(e.created_at))}</td><td><span class="status ${esc(e.status)}">${esc(
          statusLabel(e.status)
        )}</span></td><td><button class="text-btn" data-open="${esc(e.id)}" type="button">Open →</button></td></tr>`
    )
    .join("")}</tbody></table>`;
}

function evisaOverviewRows(rows) {
  if (!rows || !rows.length) return '<div class="empty">No eVisa applications yet.</div>';
  return `<table><thead><tr><th>Reference</th><th>Applicant</th><th>Nationality / Purpose</th><th>Submitted</th><th>Status</th><th></th></tr></thead><tbody>${rows
    .map(
      (a) =>
        `<tr><td class="customer">${esc(a.application_number)}</td><td>${esc(a.full_name)}<span class="subline">${esc(
          a.email || ""
        )}</span></td><td>${esc(a.nationality)}<span class="subline">${esc(a.travel_purpose || "")}</span></td><td>${esc(
          fmtDate(a.created_at)
        )}</td><td><span class="status ${esc(a.status)}">${esc(statusLabel(a.status))}</span></td><td><button class="text-btn" data-open-evisa="${esc(
          a.id
        )}" type="button">Review →</button></td></tr>`
    )
    .join("")}</tbody></table>`;
}

async function loadOverview() {
  try {
    const [d, locRes] = await Promise.all([
      api("/admin-api/overview"),
      api("/admin-api/team/locations").catch(() => ({ items: [] })),
    ]);
    $("#statTotal").textContent = d.stats.total;
    $("#statNew").textContent = d.stats.new;
    $("#statReview").textContent = d.stats.in_review;
    $("#statCustomers").textContent = d.stats.customers;
    $("#newCount").textContent = d.stats.new;
    const evTotal = d.stats.evisa_total ?? 0;
    const evPending = d.stats.evisa_pending ?? 0;
    $("#statEvisaPending").textContent = evPending;
    $("#statEvisaTotal").textContent = `Of ${evTotal} total applications`;
    $("#evisaPendingCount").textContent = evPending;
    const qTotal = d.stats.quotations_total ?? 0;
    const bkActive = d.stats.bookings_active ?? 0;
    const payVer = d.stats.payments_verified ?? 0;
    if ($("#statQuotations")) $("#statQuotations").textContent = qTotal;
    if ($("#statBookings")) $("#statBookings").textContent = bkActive;
    if ($("#statPayments")) $("#statPayments").textContent = payVer;
    if ($("#quotationsCount")) $("#quotationsCount").textContent = qTotal;
    if ($("#bookingsActiveCount")) $("#bookingsActiveCount").textContent = bkActive;
    if (d.gmail) updateGmailUI(d.gmail);
    $("#recentTable").innerHTML = enquiryRows(d.recent || []);
    $("#recentEvisaTable").innerHTML = evisaOverviewRows(d.recentEvisa || []);
    gpsRadar.items = locRes.items || [];
    if (locRes.traccar_url) gpsRadar.traccarUrl = locRes.traccar_url;
    updateLiveMapBadge();
    renderOverviewTeamRadar();
    wireOverviewLinks();
  } catch (e) {
    notify(e.message, true);
  }
}

function wireOverviewLinks() {
  $$("#recentTable [data-open]").forEach((b) =>
    b.addEventListener("click", async () => {
      showView("enquiries");
      await openEnquiry(b.dataset.open);
    })
  );
  $$("#recentEvisaTable [data-open-evisa]").forEach((b) =>
    b.addEventListener("click", async () => {
      state.evisaSelected = b.dataset.openEvisa;
      showView("evisa");
    })
  );
}

/* ---------- ENQUIRIES ---------- */
async function loadEnquiries() {
  try {
    const q = encodeURIComponent($("#searchEnquiries").value || "");
    const s = encodeURIComponent($("#statusFilter").value || "");
    const d = await api(`/admin-api/enquiries?q=${q}&status=${s}`);
    state.enquiries = d.items || [];
    $("#enquiriesTable").innerHTML = enquiryRows(state.enquiries);
    $("#newCount").textContent = d.newCount;
    $$("#enquiriesTable [data-open]").forEach((b) => b.addEventListener("click", () => openEnquiry(b.dataset.open)));
  } catch (e) {
    notify(e.message, true);
  }
}

function renderReplyHistoryHtml(replies) {
  if (!replies || !replies.length) return '<p class="muted">No email replies sent yet.</p>';
  return replies
    .map(
      (r) => `<div class="reply-card ${esc(r.status)}">
        <div class="reply-card-head">
          <span><span class="status ${esc(r.status)}">${esc(r.status)}</span> · ${esc(r.subject || "")}</span>
          <span>${esc(fmtDate(r.created_at))}</span>
        </div>
        <div class="reply-card-body">${esc(r.body || "")}${r.error_message ? "\n\nError: " + esc(r.error_message) : ""}</div>
      </div>`
    )
    .join("");
}

async function openEnquiry(id) {
  try {
    const e = await api(`/admin-api/enquiries/${encodeURIComponent(id)}`);
    $("#detailTitle").textContent = e.full_name || "Enquiry";
    const defaultSubject = "Re: " + (e.subject || "Your SABIL enquiry");
    const canEmail = !!e.email && state.gmail.connected;
    const emailReason = !e.email
      ? "Customer did not provide an email address."
      : !state.gmail.connected
      ? "Connect Gmail in Mail Desk to send replies."
      : `Will send from ${state.gmail.senderEmail} to ${e.email}`;

    $("#detailBody").innerHTML = `
      <div class="detail-grid">
        <div class="detail-item"><label>Customer</label><p>${esc(e.full_name)}</p></div>
        <div class="detail-item"><label>Contact</label><p>${esc(e.email || "—")}<br>${esc(e.phone || "—")}</p></div>
        <div class="detail-item"><label>Division / service</label><p>${esc(e.division_name || "—")} · ${esc(e.subject || "General")}</p></div>
        <div class="detail-item"><label>Received</label><p>${esc(fmtDate(e.created_at))}</p></div>
      </div>
      <label class="eyebrow">CUSTOMER MESSAGE</label>
      <div class="message-box">${esc(e.message)}</div>
      <div class="edit-row">
        <div class="field"><label>Status</label><select id="editStatus">${["new", "in_review", "quoted", "accepted", "declined", "closed"]
          .map((s) => `<option value="${s}" ${e.status === s ? "selected" : ""}>${statusLabel(s)}</option>`)
          .join("")}</select></div>
        <div class="field"><label>Internal notes</label><textarea id="editNotes" placeholder="Internal notes, next action, follow-up…">${esc(
          e.internal_notes || ""
        )}</textarea></div>
        <button id="saveEnquiry" class="btn primary" type="button">Save changes</button>
      </div>
      <div class="quick-actions-bar">
        <button id="enquiryToQuote" class="btn secondary" type="button">Issue quotation →</button>
        <button id="enquiryToBooking" class="btn secondary" type="button">Create booking →</button>
      </div>
      <div class="reply-section">
        <label class="eyebrow">EMAIL REPLY HISTORY</label>
        <div id="detailReplies">${renderReplyHistoryHtml(e.replies)}</div>
        <h3>Send email reply</h3>
        <p class="muted">${esc(emailReason)}</p>
        <div class="reply-composer">
          <div class="field"><label>Subject</label><input id="detailReplySubject" value="${esc(defaultSubject)}" ${
      canEmail ? "" : "disabled"
    }></div>
          <div class="field"><label>Message</label><textarea id="detailReplyBody" placeholder="Write your reply to the customer…" ${
      canEmail ? "" : "disabled"
    }></textarea></div>
          <div class="reply-actions">
            <span class="muted">${e.email ? "Recipient: " + esc(e.email) : ""}</span>
            <button id="sendDetailReply" class="btn gold" type="button" ${canEmail ? "" : "disabled"}>Send email reply</button>
          </div>
        </div>
      </div>`;

    $("#detailPanel").classList.remove("hidden");
    $("#enquiryToQuote")?.addEventListener("click", async () => {
      showView("quotations");
      await openNewQuoteForm(e.id);
    });
    $("#enquiryToBooking")?.addEventListener("click", async () => {
      showView("bookings");
      await openNewBookingForm(e.customer_id, e.id, e.division_id);
    });
    $("#saveEnquiry").addEventListener("click", async () => {
      const b = $("#saveEnquiry");
      b.disabled = true;
      try {
        await api(`/admin-api/enquiries/${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: JSON.stringify({ status: $("#editStatus").value, internal_notes: $("#editNotes").value }),
        });
        notify("Enquiry updated.");
        await loadEnquiries();
      } catch (err) {
        notify(err.message, true);
      } finally {
        b.disabled = false;
      }
    });

    $("#sendDetailReply")?.addEventListener("click", async () => {
      const body = ($("#detailReplyBody").value || "").trim();
      const subject = ($("#detailReplySubject").value || "").trim();
      if (!body) {
        notify("Write a reply message first.", true);
        return;
      }
      if (!(await adminConfirm('Send Email Reply', `Send this email reply to ${e.email}?`, { confirmText: 'Send email' }))) return;
      const b = $("#sendDetailReply");
      b.disabled = true;
      b.textContent = "Sending…";
      try {
        await api(`/admin-api/enquiries/${encodeURIComponent(id)}/reply`, {
          method: "POST",
          body: JSON.stringify({ subject, body }),
        });
        notify("Email reply sent.");
        await openEnquiry(id);
      } catch (err) {
        notify(err.message, true);
        await openEnquiry(id);
      }
    });

    $("#detailPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    notify(err.message, true);
  }
}

/* ---------- MAIL DESK ---------- */
async function loadMailDesk() {
  try {
    const q = encodeURIComponent(($("#searchMail").value || "").trim());
    const [gmail, list] = await Promise.all([api("/admin-api/gmail/status"), api(`/admin-api/enquiries?q=${q}`)]);
    updateGmailUI(gmail);
    state.mailItems = list.items || [];
    renderMailList();
    if (state.mailSelected && state.mailItems.some((x) => x.id === state.mailSelected)) {
      await openMailItem(state.mailSelected);
    }
  } catch (e) {
    notify(e.message, true);
  }
}

function renderMailList() {
  const root = $("#mailList");
  if (!state.mailItems.length) {
    root.innerHTML = '<div class="empty">No matching enquiries.</div>';
    return;
  }
  root.innerHTML = state.mailItems
    .map(
      (x) => `<div class="split-item ${state.mailSelected === x.id ? "active" : ""}" data-mail-id="${esc(x.id)}">
        <strong>${esc(x.subject || "(No subject)")}</strong>
        <small>${esc(x.full_name || "Customer")} · ${esc(x.email || "No email")}</small>
        <span class="status ${esc(x.status)}">${esc(statusLabel(x.status))}</span>
      </div>`
    )
    .join("");
  $$("#mailList [data-mail-id]").forEach((el) =>
    el.addEventListener("click", () => openMailItem(el.dataset.mailId))
  );
}

async function openMailItem(id) {
  state.mailSelected = id;
  renderMailList();
  const pane = $("#mailDetail");
  pane.innerHTML = '<div class="loading">Loading conversation…</div>';
  try {
    const d = await api(`/admin-api/enquiries/${encodeURIComponent(id)}`);
    const defaultSubject = "Re: " + (d.subject || "Your SABIL enquiry");
    const canSend = !!d.email && state.gmail.connected;
    const helper = !d.email
      ? "This customer did not provide an email address."
      : !state.gmail.connected
      ? "Connect Gmail above before sending email replies."
      : `Sending from ${state.gmail.senderEmail} to ${d.email}`;

    pane.innerHTML = `
      <div class="panel-head">
        <div>
          <p class="eyebrow">${esc(d.division_name || "CUSTOMER ENQUIRY")}</p>
          <h2>${esc(d.subject || "Customer enquiry")}</h2>
          <p class="muted">${esc(d.full_name || "Customer")} · ${esc(d.email || "No email")} · ${esc(fmtDate(d.created_at))}</p>
        </div>
        <span class="status ${esc(d.status)}">${esc(statusLabel(d.status))}</span>
      </div>
      <div class="message-box">${esc(d.message || "No message text was provided.")}</div>
      <div class="reply-section">
        <label class="eyebrow">REPLY HISTORY</label>
        <div>${renderReplyHistoryHtml(d.replies)}</div>
      </div>
      <div class="reply-section">
        <label class="eyebrow">COMPOSE REPLY</label>
        <p class="muted">${esc(helper)}</p>
        <div class="reply-composer">
          <div class="field"><label>Subject</label><input id="mailReplySubject" value="${esc(defaultSubject)}" ${
      canSend ? "" : "disabled"
    }></div>
          <div class="field"><label>Message</label><textarea id="mailReplyBody" placeholder="Write your reply to the customer…" ${
      canSend ? "" : "disabled"
    }></textarea></div>
          <div class="reply-actions">
            <span class="muted">${d.email ? "To: " + esc(d.email) : ""}</span>
            <button id="mailSendBtn" class="btn gold" type="button" ${canSend ? "" : "disabled"}>Send email</button>
          </div>
        </div>
      </div>`;

    $("#mailSendBtn")?.addEventListener("click", async () => {
      const body = ($("#mailReplyBody").value || "").trim();
      const subject = ($("#mailReplySubject").value || "").trim();
      if (!body) {
        notify("Write a message first.", true);
        return;
      }
      if (!(await adminConfirm('Send Email', `Send this email to ${d.email}?`, { confirmText: 'Send email' }))) return;
      const btn = $("#mailSendBtn");
      btn.disabled = true;
      btn.textContent = "Sending…";
      try {
        await api(`/admin-api/enquiries/${encodeURIComponent(id)}/reply`, {
          method: "POST",
          body: JSON.stringify({ subject, body }),
        });
        notify("Email sent successfully.");
        await openMailItem(id);
      } catch (err) {
        notify(err.message, true);
        await openMailItem(id);
      }
    });
  } catch (err) {
    pane.innerHTML = `<div class="empty">${esc(err.message)}</div>`;
  }
}

/* ---------- EVISA DESK ---------- */
async function loadEvisaDesk() {
  try {
    const d = await api("/admin-api/evisa");
    state.evisaItems = d.items || [];
    const pending = state.evisaItems.filter((x) => !["approved", "rejected", "withdrawn"].includes(x.status)).length;
    $("#evisaPendingCount").textContent = pending;
    renderEvisaList();
    if (state.evisaSelected && state.evisaItems.some((x) => x.id === state.evisaSelected)) {
      await openEvisaItem(state.evisaSelected);
    }
  } catch (e) {
    notify(e.message, true);
  }
}

function renderEvisaList() {
  const root = $("#evisaList");
  const q = ($("#searchEvisa").value || "").toLowerCase().trim();
  const st = $("#evisaStatusFilter").value || "";
  const filtered = state.evisaItems.filter((x) => {
    if (st && x.status !== st) return false;
    if (!q) return true;
    return `${x.application_number} ${x.full_name} ${x.email || ""} ${x.nationality}`.toLowerCase().includes(q);
  });
  if (!filtered.length) {
    root.innerHTML = '<div class="empty">No matching eVisa applications.</div>';
    return;
  }
  root.innerHTML = filtered
    .map(
      (x) => `<div class="split-item ${state.evisaSelected === x.id ? "active" : ""}" data-evisa-id="${esc(x.id)}">
        <strong>${esc(x.application_number)}</strong>
        <small>${esc(x.full_name || "Applicant")} · ${esc(x.nationality || "")} · ${esc(x.travel_purpose || "")}</small>
        <span class="status ${esc(x.status)}">${esc(statusLabel(x.status))}</span>
      </div>`
    )
    .join("");
  $$("#evisaList [data-evisa-id]").forEach((el) =>
    el.addEventListener("click", () => openEvisaItem(el.dataset.evisaId))
  );
}

async function openEvisaItem(id) {
  state.evisaSelected = id;
  renderEvisaList();
  const pane = $("#evisaDetail");
  pane.innerHTML = '<div class="loading">Loading eVisa application…</div>';
  try {
    const d = await api(`/admin-api/evisa/${encodeURIComponent(id)}`);
    const a = d.application;
    let submittedLocal = "";
    if (a.submitted_to_authority_at) {
      const dt = new Date(a.submitted_to_authority_at);
      if (!Number.isNaN(dt.getTime())) {
        submittedLocal = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      }
    }

    const driveFiles = d.files || [];
    const legacyDocs = d.documents || [];
    const docsHtml =
      driveFiles.length || legacyDocs.length
        ? [
            ...driveFiles.map(
              (f) =>
                `<div class="event-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                  <div>
                    <strong>${esc(statusLabel(f.label || "Document"))}</strong> · ${esc(f.original_name || "File")}
                    <small>${esc(fmtDate(f.created_at))}${f.size_bytes ? " · " + Math.max(1, Math.round(Number(f.size_bytes) / 1024)) + " KB" : ""} · Google Drive Vault</small>
                  </div>
                  <a class="btn secondary sm" href="${API}/admin-api/files/${encodeURIComponent(f.id)}" target="_blank" rel="noopener">View / Download ↗</a>
                </div>`
            ),
            ...legacyDocs.map(
              (doc) =>
                `<div class="event-row"><strong>${esc(doc.document_type || "Document")}</strong> · ${esc(
                  doc.original_filename || doc.filename || "File"
                )} <span class="status ${esc(doc.verification_status)}">${esc(
                  statusLabel(doc.verification_status || "uploaded")
                )}</span></div>`
            ),
          ].join("")
        : '<div class="callout">No passport or personal-photo files are attached yet. Applicants can upload documents directly on /evisa.html (stored privately in SABIL Google One Drive).</div>';

    const eventsHtml =
      d.events && d.events.length
        ? d.events
            .map(
              (ev) => `<div class="event-row">
                <strong>${esc(statusLabel(ev.new_status || ev.event_type || "Update"))}</strong> — ${esc(ev.message || "")}
                <small>${esc(fmtDate(ev.created_at))} · ${ev.visible_to_customer ? "Visible to applicant" : "Internal only"}</small>
              </div>`
            )
            .join("")
        : '<p class="muted">No events recorded yet.</p>';

    pane.innerHTML = `
      <div class="panel-head">
        <div>
          <p class="eyebrow">LIBYA EVISA APPLICATION</p>
          <h2>${esc(a.application_number)}</h2>
          <p class="muted">${esc(a.full_name)} · ${esc(a.email || "No email")}${a.phone ? " · " + esc(a.phone) : ""}</p>
        </div>
        <span class="status ${esc(a.status)}">${esc(statusLabel(a.status))}</span>
      </div>
      <div class="detail-grid">
        <div class="detail-item"><label>Nationality</label><p>${esc(a.nationality)}</p></div>
        <div class="detail-item"><label>Country of residence</label><p>${esc(a.country_of_residence)}</p></div>
        <div class="detail-item"><label>Travel purpose</label><p>${esc(a.travel_purpose)}</p></div>
        <div class="detail-item"><label>Intended travel dates</label><p>${esc(a.intended_arrival_date || "—")} → ${esc(
      a.intended_departure_date || "—"
    )}</p></div>
        <div class="detail-item"><label>Entry point</label><p>${esc(a.entry_point || "—")}</p></div>
        <div class="detail-item"><label>Payment status</label><p>${esc(statusLabel(a.payment_status || "unpaid"))}</p></div>
        <div class="detail-item"><label>Accommodation details</label><p>${esc(a.accommodation_details || "—")}</p></div>
        <div class="detail-item"><label>Applicant notes</label><p>${esc(a.applicant_notes || "—")}</p></div>
      </div>
      <h3>Supporting documents</h3>
      ${docsHtml}
      <h3>Application management</h3>
      <form id="evisaUpdateForm" class="detail-grid">
        <div class="field">
          <label>Application status</label>
          <select id="evStatus">${EVISA_STATUSES.map(
            ([val, lbl]) => `<option value="${val}" ${a.status === val ? "selected" : ""}>${lbl}</option>`
          ).join("")}</select>
        </div>
        <div class="field">
          <label>Official authority reference</label>
          <input id="evAuthorityRef" value="${esc(a.authority_reference || "")}" placeholder="Required when submitted to authority">
        </div>
        <div class="field wide">
          <label>Actual official submission date / time</label>
          <input id="evSubmittedAt" type="datetime-local" value="${esc(submittedLocal)}">
        </div>
        <div id="evAuthorityHint" class="callout field wide ${a.status === "submitted_to_authority" ? "" : "hidden"}">
          Both the official authority reference and actual submission date/time are required before marking an application as <strong>Submitted to authority</strong>.
        </div>
        <div class="field wide">
          <label>Internal notes (not visible to applicant)</label>
          <textarea id="evInternalNotes" placeholder="Internal review notes…">${esc(a.internal_notes || "")}</textarea>
        </div>
        <div class="field wide">
          <label>Update message for applicant</label>
          <textarea id="evMessage" placeholder="Leave blank to use a standard status update."></textarea>
        </div>
        <label class="check-inline">
          <input id="evVisible" type="checkbox" checked>
          <span>Show this update in the customer dashboard</span>
        </label>
        <label class="check-inline">
          <input id="evSendEmail" type="checkbox" ${a.email && state.gmail.connected ? "checked" : "disabled"}>
          <span>${
            a.email && state.gmail.connected
              ? `Email this update to ${esc(a.email)} via Gmail`
              : !a.email
              ? "Email unavailable (applicant has no email address)"
              : "Email unavailable (connect Gmail in Mail Desk first)"
          }</span>
        </label>
        <div class="field wide">
          <button id="evSaveBtn" class="btn gold" type="submit">Save application update</button>
        </div>
      </form>
      <h3>Application history</h3>
      <div>${eventsHtml}</div>`;

    const statusSel = $("#evStatus");
    statusSel.addEventListener("change", () => {
      $("#evAuthorityHint").classList.toggle("hidden", statusSel.value !== "submitted_to_authority");
    });
    $("#evVisible")?.addEventListener("change", () => {
      const emailBox = $("#evSendEmail");
      if (emailBox && !$("#evVisible").checked) emailBox.checked = false;
    });

    $("#evisaUpdateForm").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const btn = $("#evSaveBtn");
      btn.disabled = true;
      btn.textContent = "Saving…";
      try {
        const out = await api(`/admin-api/evisa/${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            status: statusSel.value,
            authority_reference: $("#evAuthorityRef").value,
            submitted_to_authority_at: $("#evSubmittedAt").value,
            internal_notes: $("#evInternalNotes").value,
            message: $("#evMessage").value,
            visible_to_customer: $("#evVisible").checked,
            send_email: !!$("#evSendEmail")?.checked && $("#evVisible").checked,
          }),
        });
        if (out.email_sent) notify("eVisa application updated and email sent to applicant.");
        else if (out.email_error) notify(`eVisa updated, but email was not sent: ${out.email_error}`, true);
        else notify("eVisa application updated.");
        await loadEvisaDesk();
        await openEvisaItem(id);
      } catch (err) {
        notify(err.message, true);
      } finally {
        btn.disabled = false;
        btn.textContent = "Save application update";
      }
    });
  } catch (err) {
    pane.innerHTML = `<div class="empty">${esc(err.message)}</div>`;
  }
}

/* ---------- QUOTATIONS ---------- */
function updateQuoteTotalPreview() {
  const cur = $("#qCurrency")?.value || "LYD";
  const total = toMinor($("#qSubtotal")?.value) + toMinor($("#qFees")?.value);
  if ($("#qTotalPreview")) $("#qTotalPreview").value = fmtMoney(total, cur);
}

async function populateQuoteEnquiries(preselectId = "") {
  const sel = $("#qEnquiryId");
  if (!sel) return;
  try {
    const d = await api("/admin-api/enquiries");
    state.enquiries = d.items || [];
    sel.innerHTML =
      '<option value="">Select an enquiry…</option>' +
      state.enquiries
        .map(
          (e) =>
            `<option value="${esc(e.id)}">${esc(e.full_name)} — ${esc(e.subject || e.division_name || "General enquiry")} (${esc(
              statusLabel(e.status)
            )})</option>`
        )
        .join("");
    if (preselectId) sel.value = preselectId;
  } catch (err) {
    notify(err.message, true);
  }
}

async function openNewQuoteForm(preselectEnquiryId = "") {
  $("#newQuotePanel").classList.remove("hidden");
  await populateQuoteEnquiries(preselectEnquiryId);
  updateQuoteTotalPreview();
  $("#newQuotePanel").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadQuotations() {
  try {
    const d = await api("/admin-api/quotations");
    state.quotations = d.items || [];
    if ($("#quotationsCount")) $("#quotationsCount").textContent = state.quotations.length;
    renderQuotations();
  } catch (e) {
    notify(e.message, true);
  }
}

function renderQuotations() {
  const q = ($("#searchQuotations")?.value || "").toLowerCase().trim();
  const st = $("#quoteStatusFilter")?.value || "";
  const rows = state.quotations.filter((item) => {
    if (st && item.status !== st) return false;
    if (!q) return true;
    return `${item.quote_number} ${item.full_name || ""} ${item.email || ""} ${item.enquiry_subject || ""}`
      .toLowerCase()
      .includes(q);
  });
  $("#quotationsTable").innerHTML = rows.length
    ? `<table><thead><tr><th>Quote #</th><th>Customer / Enquiry</th><th>Breakdown</th><th>Valid Until</th><th>Status</th><th>Update</th></tr></thead><tbody>${rows
        .map(
          (item) => `<tr>
            <td class="customer">${esc(item.quote_number)}<span class="subline">${esc(fmtDate(item.created_at))}</span></td>
            <td><span class="customer">${esc(item.full_name || "—")}</span><span class="subline">${esc(
            item.enquiry_subject || item.email || ""
          )}</span></td>
            <td><strong>${esc(fmtMoney(item.total_minor, item.currency))}</strong><span class="subline">Sub: ${esc(
            fmtMoney(item.subtotal_minor, item.currency)
          )} · Fees: ${esc(fmtMoney(item.fees_minor, item.currency))}</span></td>
            <td>${esc(item.valid_until || "—")}</td>
            <td><span class="status ${esc(item.status)}">${esc(statusLabel(item.status))}</span></td>
            <td><div class="inline-status-cell">
              <select class="inline-select" data-q-status="${esc(item.id)}">${QUOTE_STATUSES.map(
            (s) => `<option value="${s}" ${item.status === s ? "selected" : ""}>${statusLabel(s)}</option>`
          ).join("")}</select>
              <button class="btn secondary sm" data-save-q="${esc(item.id)}" type="button">Save</button>
              ${item.status === "sent" && item.email ? `<button class="text-btn" data-remind-q="${esc(item.id)}" type="button">Remind ✉</button>` : ""}
              <button class="text-btn" data-pay-q="${esc(item.id)}" type="button">+ Pay</button>
              <button class="text-btn" data-pdf-q="${esc(item.id)}" type="button">PDF ↗</button>
            </div></td>
          </tr>`
        )
        .join("")}</tbody></table>`
    : '<div class="empty">No quotations recorded yet. Click "+ New quotation" to issue one.</div>';

  $$("[data-save-q]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const id = btn.dataset.saveQ;
      const status = $(`[data-q-status="${CSS.escape(id)}"]`)?.value;
      btn.disabled = true;
      try {
        await api(`/admin-api/quotations/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
        notify("Quotation updated.");
        await loadQuotations();
      } catch (err) {
        notify(err.message, true);
      } finally {
        btn.disabled = false;
      }
    })
  );
  $$("[data-remind-q]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const item = state.quotations.find((x) => x.id === btn.dataset.remindQ);
      if (!item) return;
      if (!(await adminConfirm("Send Quotation Reminder", `Send a quotation & 1-click acceptance reminder for ${item.quote_number} to ${item.email}?`, { confirmText: "Send reminder" }))) return;
      btn.disabled = true;
      btn.textContent = "Sending…";
      try {
        await api(`/admin-api/quotations/${encodeURIComponent(item.id)}/remind`, { method: "POST", body: "{}" });
        notify(`Reminder email sent to ${item.email}!`);
      } catch (err) {
        notify(err.message, true);
      } finally {
        btn.disabled = false;
        btn.textContent = "Remind ✉";
      }
    })
  );
  $$("[data-pay-q]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const item = state.quotations.find((x) => x.id === btn.dataset.payQ);
      showView("payments");
      await openNewPaymentForm({ quotationId: item?.id || "", amountMinor: item?.total_minor || 0, currency: item?.currency || "LYD" });
    })
  );
  $$("[data-pdf-q]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const item = state.quotations.find((x) => x.id === btn.dataset.pdfQ);
      if (item && window.SabilExport) window.SabilExport.quotation(item, "en");
    })
  );
}

/* ---------- BOOKINGS ---------- */
async function populateBookingRefs(preCustomerId = "", preEnquiryId = "", preType = "") {
  const cSel = $("#bkCustomerId");
  const eSel = $("#bkEnquiryId");
  try {
    const [cd, ed] = await Promise.all([api("/admin-api/customers"), api("/admin-api/enquiries")]);
    state.customers = cd.items || [];
    state.enquiries = ed.items || [];
    if (cSel) {
      cSel.innerHTML =
        '<option value="">Select customer…</option>' +
        state.customers.map((c) => `<option value="${esc(c.id)}">${esc(c.full_name)} (${esc(c.email || c.phone || "no contact")})</option>`).join("");
      if (preCustomerId) cSel.value = preCustomerId;
    }
    if (eSel) {
      eSel.innerHTML =
        '<option value="">None</option>' +
        state.enquiries
          .map((e) => `<option value="${esc(e.id)}" data-cust="${esc(e.customer_id || "")}">${esc(e.full_name)} — ${esc(e.subject || "Enquiry")}</option>`)
          .join("");
      if (preEnquiryId) eSel.value = preEnquiryId;
    }
    if (preType && $("#bkType") && BOOKING_TYPE_LABELS[preType]) $("#bkType").value = preType;
  } catch (err) {
    notify(err.message, true);
  }
}

async function openNewBookingForm(preCustomerId = "", preEnquiryId = "", preType = "") {
  $("#newBookingPanel").classList.remove("hidden");
  await populateBookingRefs(preCustomerId, preEnquiryId, preType);
  $("#newBookingPanel").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadBookings() {
  try {
    const d = await api("/admin-api/bookings");
    state.bookings = d.items || [];
    const activeCount = state.bookings.filter((b) => !["completed", "cancelled"].includes(b.status)).length;
    if ($("#bookingsActiveCount")) $("#bookingsActiveCount").textContent = activeCount;
    renderBookings();
  } catch (e) {
    notify(e.message, true);
  }
}

function renderBookings() {
  const q = ($("#searchBookings")?.value || "").toLowerCase().trim();
  const st = $("#bookingStatusFilter")?.value || "";
  const rows = state.bookings.filter((item) => {
    if (st && item.status !== st) return false;
    if (!q) return true;
    return `${item.booking_number} ${item.full_name || ""} ${item.email || ""} ${item.booking_type || ""}`
      .toLowerCase()
      .includes(q);
  });
  $("#bookingsTable").innerHTML = rows.length
    ? `<table><thead><tr><th>Booking #</th><th>Customer</th><th>Division</th><th>Dates</th><th>Total</th><th>Status</th><th>Update</th></tr></thead><tbody>${rows
        .map(
          (item) => `<tr>
            <td class="customer">${esc(item.booking_number)}<span class="subline">${esc(fmtDate(item.created_at))}</span></td>
            <td><span class="customer">${esc(item.full_name || "—")}</span><span class="subline">${esc(
            item.email || item.phone || ""
          )}</span></td>
            <td>${esc(BOOKING_TYPE_LABELS[item.booking_type] || item.booking_type)}</td>
            <td>${esc(item.start_date || "—")}${item.end_date ? " → " + esc(item.end_date) : ""}</td>
            <td><strong>${esc(fmtMoney(item.total_minor, item.currency))}</strong></td>
            <td><span class="status ${esc(item.status)}">${esc(statusLabel(item.status))}</span></td>
            <td><div class="inline-status-cell">
              <select class="inline-select" data-bk-status="${esc(item.id)}">${BOOKING_STATUSES.map(
            (s) => `<option value="${s}" ${item.status === s ? "selected" : ""}>${statusLabel(s)}</option>`
          ).join("")}</select>
              <button class="btn secondary sm" data-save-bk="${esc(item.id)}" type="button">Save</button>
              ${["requested", "confirmed"].includes(item.status) && item.email ? `<button class="text-btn" data-prep-bk="${esc(item.id)}" type="button">Prep ✉</button>` : ""}
              <button class="text-btn" data-pay-bk="${esc(item.id)}" type="button">+ Pay</button>
              <button class="text-btn" data-pdf-bk="${esc(item.id)}" type="button">PDF ↗</button>
            </div></td>
          </tr>`
        )
        .join("")}</tbody></table>`
    : '<div class="empty">No bookings scheduled yet. Click "+ New booking" to create one.</div>';

  $$("[data-save-bk]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const id = btn.dataset.saveBk;
      const status = $(`[data-bk-status="${CSS.escape(id)}"]`)?.value;
      btn.disabled = true;
      try {
        const out = await api(`/admin-api/bookings/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
        notify(out.customer_notified ? "Booking updated & customer notified by email!" : "Booking updated.");
        await loadBookings();
      } catch (err) {
        notify(err.message, true);
      } finally {
        btn.disabled = false;
      }
    })
  );
  $$("[data-prep-bk]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const item = state.bookings.find((x) => x.id === btn.dataset.prepBk);
      if (!item) return;
      if (!(await adminConfirm("Send Pre-Arrival Checklist", `Email the bilingual Libya Pre-Arrival & Arrival Logistics Checklist for ${item.booking_number} to ${item.email}?`, { confirmText: "Send checklist" }))) return;
      btn.disabled = true;
      btn.textContent = "Sending…";
      try {
        await api(`/admin-api/bookings/${encodeURIComponent(item.id)}/pre-arrival`, { method: "POST", body: "{}" });
        notify(`Pre-arrival checklist emailed to ${item.email}!`);
      } catch (err) {
        notify(err.message, true);
      } finally {
        btn.disabled = false;
        btn.textContent = "Prep ✉";
      }
    })
  );
  $$("[data-pay-bk]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const item = state.bookings.find((x) => x.id === btn.dataset.payBk);
      showView("payments");
      await openNewPaymentForm({ bookingId: item?.id || "", amountMinor: item?.total_minor || 0, currency: item?.currency || "LYD" });
    })
  );
  $$("[data-pdf-bk]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const item = state.bookings.find((x) => x.id === btn.dataset.pdfBk);
      if (item && window.SabilExport) window.SabilExport.booking(item, "en");
    })
  );
}

/* ---------- PAYMENTS ---------- */
async function populatePaymentRefs({ bookingId = "", quotationId = "", amountMinor = 0, currency = "LYD" } = {}) {
  const bSel = $("#payBookingId");
  const qSel = $("#payQuoteId");
  try {
    const [bd, qd] = await Promise.all([api("/admin-api/bookings"), api("/admin-api/quotations")]);
    state.bookings = bd.items || [];
    state.quotations = qd.items || [];
    if (bSel) {
      bSel.innerHTML =
        '<option value="">None</option>' +
        state.bookings
          .map(
            (b) =>
              `<option value="${esc(b.id)}">${esc(b.booking_number)} — ${esc(b.full_name || "")} (${esc(
                fmtMoney(b.total_minor, b.currency)
              )})</option>`
          )
          .join("");
      if (bookingId) bSel.value = bookingId;
    }
    if (qSel) {
      qSel.innerHTML =
        '<option value="">None</option>' +
        state.quotations
          .map(
            (q) =>
              `<option value="${esc(q.id)}">${esc(q.quote_number)} — ${esc(q.full_name || "")} (${esc(
                fmtMoney(q.total_minor, q.currency)
              )})</option>`
          )
          .join("");
      if (quotationId) qSel.value = quotationId;
    }
    if (amountMinor > 0 && $("#payAmount")) $("#payAmount").value = (Number(amountMinor) / 100).toFixed(2);
    if (currency && $("#payCurrency")) $("#payCurrency").value = currency;
  } catch (err) {
    notify(err.message, true);
  }
}

async function openNewPaymentForm(opts = {}) {
  $("#newPaymentPanel").classList.remove("hidden");
  await populatePaymentRefs(opts);
  $("#newPaymentPanel").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadPayments() {
  try {
    const d = await api("/admin-api/payments");
    state.payments = d.items || [];
    renderPayments();
  } catch (e) {
    notify(e.message, true);
  }
}

function renderPayments() {
  const q = ($("#searchPayments")?.value || "").toLowerCase().trim();
  const st = $("#paymentStatusFilter")?.value || "";
  const rows = state.payments.filter((item) => {
    if (st && item.status !== st) return false;
    if (!q) return true;
    return `${item.reference || ""} ${item.customer_name || ""} ${item.booking_number || ""} ${item.quote_number || ""}`
      .toLowerCase()
      .includes(q);
  });
  $("#paymentsTable").innerHTML = rows.length
    ? `<table><thead><tr><th>Amount</th><th>Customer / Linked Record</th><th>Method &amp; Ref</th><th>Received</th><th>Status</th><th>Update</th></tr></thead><tbody>${rows
        .map(
          (item) => `<tr>
            <td class="customer">${esc(fmtMoney(item.amount_minor, item.currency))}</td>
            <td><span class="customer">${esc(item.customer_name || "—")}</span><span class="subline">${esc(
            [item.booking_number, item.quote_number].filter(Boolean).join(" · ") || "Unlinked"
          )}</span></td>
            <td>${esc(statusLabel(item.method))}<span class="subline">${esc(item.reference || "No reference")}</span></td>
            <td>${esc(fmtDate(item.received_at || item.created_at))}</td>
            <td><span class="status ${esc(item.status)}">${esc(statusLabel(item.status))}</span></td>
            <td><div class="inline-status-cell">
              <select class="inline-select" data-pay-status="${esc(item.id)}">${PAYMENT_STATUSES.map(
            (s) => `<option value="${s}" ${item.status === s ? "selected" : ""}>${statusLabel(s)}</option>`
          ).join("")}</select>
              <button class="btn secondary sm" data-save-pay="${esc(item.id)}" type="button">Save</button>
              ${item.receipt_file_id ? `<a class="text-btn" href="${API}/admin-api/files/${encodeURIComponent(item.receipt_file_id)}" target="_blank" rel="noopener">Slip ↗</a>` : ""}
              <button class="text-btn" data-pdf-pay="${esc(item.id)}" type="button">Receipt PDF ↗</button>
            </div></td>
          </tr>`
        )
        .join("")}</tbody></table>`
    : '<div class="empty">No payments recorded yet. Click "+ Record payment" to log one.</div>';

  $$("[data-save-pay]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const id = btn.dataset.savePay;
      const status = $(`[data-pay-status="${CSS.escape(id)}"]`)?.value;
      btn.disabled = true;
      try {
        const out = await api(`/admin-api/payments/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
        if (out.receipt_sent && out.booking_confirmed) notify("Payment verified, linked booking confirmed & receipt emailed!");
        else if (out.receipt_sent) notify("Payment verified & receipt email sent to customer!");
        else notify("Payment status updated.");
        await loadPayments();
      } catch (err) {
        notify(err.message, true);
      } finally {
        btn.disabled = false;
      }
    })
  );
  $$("[data-pdf-pay]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const item = state.payments.find((x) => x.id === btn.dataset.pdfPay);
      if (item && window.SabilExport) window.SabilExport.payment(item, "en");
    })
  );
}

/* ---------- CUSTOMERS ---------- */
async function loadCustomers() {
  try {
    const d = await api("/admin-api/customers");
    state.customers = d.items || [];
    renderCustomers();
  } catch (e) {
    notify(e.message, true);
  }
}

function renderCustomers() {
  const q = ($("#searchCustomers")?.value || "").toLowerCase().trim();
  const rows = state.customers.filter((c) => {
    if (!q) return true;
    return `${c.full_name} ${c.email || ""} ${c.phone || ""}`.toLowerCase().includes(q);
  });
  $("#customersTable").innerHTML = rows.length
    ? `<table><thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Enquiries</th><th>Joined</th></tr></thead><tbody>${rows
        .map(
          (c) =>
            `<tr><td class="customer">${esc(c.full_name)}</td><td>${esc(c.email || "—")}</td><td>${esc(
              c.phone || "—"
            )}</td><td>${esc(c.enquiry_count)}</td><td>${esc(fmtDate(c.created_at))}</td></tr>`
        )
        .join("")}</tbody></table>`
    : '<div class="empty">No matching customer records.</div>';
}

/* ---------- WIRE CONTROLS & AUTH ---------- */
$("#refreshOverview").addEventListener("click", loadOverview);
$("#refreshEnquiries").addEventListener("click", loadEnquiries);
$("#refreshMail").addEventListener("click", loadMailDesk);
$("#refreshEvisa").addEventListener("click", loadEvisaDesk);
$("#refreshQuotations")?.addEventListener("click", loadQuotations);
$("#refreshBookings")?.addEventListener("click", loadBookings);
$("#refreshPayments")?.addEventListener("click", loadPayments);
$("#refreshCustomers").addEventListener("click", loadCustomers);
$("#closeDetail").addEventListener("click", () => $("#detailPanel").classList.add("hidden"));
$("#connectGmailBtn").addEventListener("click", () => {
  location.href = API + "/auth/gmail/start";
});

$("#toggleNewQuote")?.addEventListener("click", () => {
  if ($("#newQuotePanel").classList.contains("hidden")) openNewQuoteForm();
  else $("#newQuotePanel").classList.add("hidden");
});
$("#closeNewQuote")?.addEventListener("click", () => $("#newQuotePanel").classList.add("hidden"));
["#qSubtotal", "#qFees", "#qCurrency"].forEach((s) => $(s)?.addEventListener("input", updateQuoteTotalPreview));
$("#newQuoteForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitNewQuote");
  btn.disabled = true;
  try {
    const out = await api("/admin-api/quotations", {
      method: "POST",
      body: JSON.stringify({
        enquiry_id: $("#qEnquiryId").value,
        currency: $("#qCurrency").value,
        subtotal_minor: toMinor($("#qSubtotal").value),
        fees_minor: toMinor($("#qFees").value),
        valid_until: $("#qValidUntil").value || null,
        status: $("#qStatus").value,
        terms: $("#qTerms").value,
        send_email: !!$("#qSendEmail")?.checked,
      }),
    });
    if (out.email_sent) notify(`Quotation ${out.quote_number} created and emailed to customer.`);
    else if (out.email_error) notify(`Quotation ${out.quote_number} created (email skipped: ${out.email_error})`);
    else notify(`Quotation ${out.quote_number} created.`);
    $("#newQuoteForm").reset();
    updateQuoteTotalPreview();
    $("#newQuotePanel").classList.add("hidden");
    await loadQuotations();
  } catch (err) {
    notify(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

$("#toggleNewBooking")?.addEventListener("click", () => {
  if ($("#newBookingPanel").classList.contains("hidden")) openNewBookingForm();
  else $("#newBookingPanel").classList.add("hidden");
});
$("#closeNewBooking")?.addEventListener("click", () => $("#newBookingPanel").classList.add("hidden"));
$("#bkEnquiryId")?.addEventListener("change", () => {
  const opt = $("#bkEnquiryId").selectedOptions[0];
  if (opt?.dataset?.cust && !$("#bkCustomerId").value) $("#bkCustomerId").value = opt.dataset.cust;
});
$("#newBookingForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitNewBooking");
  btn.disabled = true;
  try {
    const out = await api("/admin-api/bookings", {
      method: "POST",
      body: JSON.stringify({
        customer_id: $("#bkCustomerId").value,
        enquiry_id: $("#bkEnquiryId").value || null,
        booking_type: $("#bkType").value,
        status: $("#bkStatus").value,
        start_date: $("#bkStart").value || null,
        end_date: $("#bkEnd").value || null,
        total_minor: toMinor($("#bkTotal").value),
        currency: $("#bkCurrency").value,
      }),
    });
    notify(`Booking ${out.booking_number} created.`);
    $("#newBookingForm").reset();
    $("#newBookingPanel").classList.add("hidden");
    await loadBookings();
  } catch (err) {
    notify(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

$("#toggleNewPayment")?.addEventListener("click", () => {
  if ($("#newPaymentPanel").classList.contains("hidden")) openNewPaymentForm();
  else $("#newPaymentPanel").classList.add("hidden");
});
$("#closeNewPayment")?.addEventListener("click", () => $("#newPaymentPanel").classList.add("hidden"));
$("#newPaymentForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitNewPayment");
  btn.disabled = true;
  try {
    await api("/admin-api/payments", {
      method: "POST",
      body: JSON.stringify({
        booking_id: $("#payBookingId").value || null,
        quotation_id: $("#payQuoteId").value || null,
        amount_minor: toMinor($("#payAmount").value),
        currency: $("#payCurrency").value,
        method: $("#payMethod").value,
        status: $("#payStatus").value,
        reference: $("#payRef").value,
      }),
    });
    notify("Payment record saved.");
    $("#newPaymentForm").reset();
    $("#newPaymentPanel").classList.add("hidden");
    await loadPayments();
  } catch (err) {
    notify(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

let searchTimer, mailTimer;
$("#searchEnquiries").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadEnquiries, 280);
});
$("#statusFilter").addEventListener("change", loadEnquiries);
$("#searchMail").addEventListener("input", () => {
  clearTimeout(mailTimer);
  mailTimer = setTimeout(loadMailDesk, 280);
});
$("#searchEvisa").addEventListener("input", renderEvisaList);
$("#evisaStatusFilter").addEventListener("change", renderEvisaList);
$("#searchQuotations")?.addEventListener("input", renderQuotations);
$("#quoteStatusFilter")?.addEventListener("change", renderQuotations);
$("#searchBookings")?.addEventListener("input", renderBookings);
$("#bookingStatusFilter")?.addEventListener("change", renderBookings);
$("#searchPayments")?.addEventListener("input", renderPayments);
$("#paymentStatusFilter")?.addEventListener("change", renderPayments);
$("#searchCustomers").addEventListener("input", renderCustomers);

async function initializeAdmin(isInitial = false) {
  try {
    const overview = await api("/admin-api/overview");
    $("#loginScreen").classList.add("hidden");
    $("#adminWorkspace").classList.remove("hidden");
    $("#logoutButton")?.classList.remove("hidden");
    $("#loginError").textContent = "";
    if (overview.gmail) updateGmailUI(overview.gmail);

    const params = new URLSearchParams(location.search);
    if (params.get("gmail") === "connected") {
      notify("Gmail connected successfully.");
      history.replaceState(null, "", location.pathname + (location.hash || "#mail"));
    }

    const initialHash = location.hash.replace("#", "");
    showView(initialHash || "overview", false);
  } catch (e) {
    $("#adminWorkspace").classList.add("hidden");
    $("#loginScreen").classList.remove("hidden");
    $("#logoutButton")?.classList.add("hidden");
    $("#topGmailBadge")?.classList.add("hidden");
    if (!isInitial) $("#loginError").textContent = e.message;
  }
}

$("#loginForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const b = $("#loginButton");
  b.disabled = true;
  $("#loginError").textContent = "";
  try {
    const out = await api("/admin-api/login", {
      method: "POST",
      body: JSON.stringify({
        password: $("#adminPassword").value,
        totp: ($("#adminTotp")?.value || "").trim(),
      }),
    });
    if (out && out.requireTotp) {
      $("#adminTotpWrap")?.classList.remove("hidden");
      $("#adminTotp")?.focus();
      $("#loginError").textContent = "Enter the 6-digit code from your Authenticator app.";
      return;
    }
    $("#adminPassword").value = "";
    if ($("#adminTotp")) $("#adminTotp").value = "";
    $("#adminTotpWrap")?.classList.add("hidden");
    await initializeAdmin(false);
  } catch (e) {
    $("#loginError").textContent = e.message;
  } finally {
    b.disabled = false;
  }
});

$("#logoutButton")?.addEventListener("click", async () => {
  try {
    await api("/admin-api/logout", { method: "POST", body: "{}" });
  } catch {}
  $("#adminWorkspace").classList.add("hidden");
  $("#logoutButton").classList.add("hidden");
  $("#topGmailBadge")?.classList.add("hidden");
  $("#loginScreen").classList.remove("hidden");
  $("#loginError").textContent = "";
  notify("Signed out.");
});

/* ===== TEAM & DISPATCH MANAGEMENT ===== */
const ROLE_LABELS = {
  coordinator: "Coordinator",
  evisa_officer: "eVisa Officer",
  guide: "Tour Guide",
  driver: "Driver / 4×4",
  field_crew: "Field Crew",
};
const AVAIL_LABELS = {
  available: "Available",
  on_assignment: "On Assignment",
  off_duty: "Off Duty",
};
const ASGN_STATUS_LIST = ["assigned", "accepted", "in_progress", "completed", "cancelled"];

async function loadTeamDesk() {
  try {
    const [stf, asgn, bks] = await Promise.all([
      api("/admin-api/staff"),
      api("/admin-api/assignments"),
      api("/admin-api/bookings"),
    ]);
    state.staff = stf.items || [];
    state.assignments = asgn.items || [];
    state.bookings = bks.items || [];

    const activeJobs = state.assignments.filter((a) => ["assigned", "accepted", "in_progress"].includes(a.status)).length;
    const badge = $("#teamActiveCount");
    if (badge) badge.textContent = activeJobs;

    populateDispatchSelects();
    renderStaffTable();
    renderAssignmentsTable();
    loadAuditLog();
    api("/admin-api/team/locations")
      .then((locRes) => {
        gpsRadar.items = locRes.items || [];
        if (locRes.traccar_url) gpsRadar.traccarUrl = locRes.traccar_url;
        updateLiveMapBadge();
      })
      .catch(() => {});
  } catch (err) {
    notify(err.message, true);
  }
}

function populateDispatchSelects() {
  const sSel = $("#asgnStaffId");
  if (sSel) {
    const cur = sSel.value;
    sSel.innerHTML =
      '<option value="">Select worker…</option>' +
      (state.staff || [])
        .filter((u) => u.is_active)
        .map(
          (u) =>
            `<option value="${esc(u.id)}">${esc(u.full_name)} (${esc(ROLE_LABELS[u.role] || u.role)} · ${esc(
              AVAIL_LABELS[u.availability] || u.availability
            )})</option>`
        )
        .join("");
    if (cur) sSel.value = cur;
  }
  const bSel = $("#asgnBookingId");
  if (bSel) {
    const cur = bSel.value;
    bSel.innerHTML =
      '<option value="">Optional — standalone job</option>' +
      (state.bookings || [])
        .filter((b) => b.status !== "cancelled")
        .map(
          (b) =>
            `<option value="${esc(b.id)}">${esc(b.booking_number)} · ${esc(b.full_name)} (${esc(
              BOOKING_TYPE_LABELS[b.booking_type] || b.booking_type
            )} · ${esc(b.status)})</option>`
        )
        .join("");
    if (cur) bSel.value = cur;
  }
  if (typeof window.sabilWaypointOptionsHtml === "function") {
    const pairs = [
      ["#asgnOriginWp", "Optional — Select origin…"],
      ["#asgnTargetWp", "Optional — Select target destination…"],
      ["#admMissionOrigin", "Optional — Departure point"],
      ["#admMissionTarget", "Select mission destination…"],
    ];
    pairs.forEach(([sel, blank]) => {
      const el = $(sel);
      if (!el) return;
      const prev = el.value;
      el.innerHTML = window.sabilWaypointOptionsHtml(false, blank);
      if (prev) el.value = prev;
    });
  }
}

function renderStaffTable() {
  const wrap = $("#staffTable");
  if (!wrap) return;
  const rows = state.staff || [];
  if (!rows.length) {
    wrap.innerHTML = '<div class="empty">No worker accounts created yet. Click <strong>+ Add worker</strong> above to create your first /staff/ login.</div>';
    return;
  }
  wrap.innerHTML = `<table><thead><tr><th>Worker</th><th>Role &amp; Divisions</th><th>Live Availability</th><th>Active Jobs</th><th>Status</th><th>Actions</th></tr></thead><tbody>${rows
    .map(
      (u) => `<tr>
        <td><span class="customer">${esc(u.full_name)}</span><span class="subline">${esc(u.email)}${u.phone ? " · " + esc(u.phone) : ""}</span></td>
        <td><strong>${esc(ROLE_LABELS[u.role] || u.role)}</strong><span class="subline">${esc(u.divisions)}</span></td>
        <td><span class="badge ${u.availability === "available" ? "accepted" : u.availability === "on_assignment" ? "in_review" : "closed"}">${esc(
        AVAIL_LABELS[u.availability] || u.availability
      )}</span>${u.availability_note ? `<span class="subline">${esc(u.availability_note)}</span>` : ""}</td>
        <td><strong>${u.active_assignments || 0}</strong></td>
        <td><span class="badge ${u.is_active ? "accepted" : "declined"}">${u.is_active ? "Active" : "Disabled"}</span></td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="text-btn" data-stf-reset="${esc(u.id)}" data-stf-name="${esc(u.full_name)}" type="button">Reset password</button>
            <button class="text-btn" data-stf-toggle="${esc(u.id)}" data-stf-active="${u.is_active ? "1" : "0"}" type="button">${
        u.is_active ? "Disable" : "Activate"
      }</button>
          </div>
        </td>
      </tr>`
    )
    .join("")}</tbody></table>`;

  wrap.querySelectorAll("[data-stf-toggle]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const next = btn.dataset.stfActive !== "1";
      try {
        await api(`/admin-api/staff/${btn.dataset.stfToggle}`, {
          method: "PATCH",
          body: JSON.stringify({ is_active: next }),
        });
        notify(next ? "Worker account activated." : "Worker account disabled & sessions revoked.");
        await loadTeamDesk();
      } catch (err) {
        notify(err.message, true);
      }
    })
  );

  wrap.querySelectorAll("[data-stf-reset]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const pw = await adminPrompt(
        "Reset Worker Password",
        `Set a new password for ${btn.dataset.stfName}. Existing staff sessions will be revoked immediately.`,
        { inputLabel: "New password (8+ characters)", inputType: "password", placeholder: "Enter at least 8 characters", minLength: 8, confirmText: "Update password" }
      );
      if (!pw) return;
      try {
        await api(`/admin-api/staff/${btn.dataset.stfReset}`, {
          method: "PATCH",
          body: JSON.stringify({ password: pw }),
        });
        notify(`Password updated for ${btn.dataset.stfName}.`);
      } catch (err) {
        notify(err.message, true);
      }
    })
  );
}

function buildWaDispatchUrl(phone, text) {
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
function jobWaBrief(a) {
  const nav = a.target_lat != null && a.target_lng != null ? `https://www.google.com/maps/dir/?api=1&destination=${a.target_lat},${a.target_lng}` : "";
  return [
    `SABIL Dispatch · ${a.assignment_number}`,
    `Job: ${a.title}`,
    a.guest_name ? `Guest: ${a.guest_name} (${a.guest_count || 1} pax)` : "",
    a.pickup_point ? `Pickup: ${a.pickup_point}` : "",
    a.target_name ? `Route: ${a.origin_name ? a.origin_name + " → " : ""}${a.target_name}` : (a.route_location ? `Route: ${a.route_location}` : ""),
    a.start_date ? `Date: ${a.start_date}${a.end_date ? " → " + a.end_date : ""}` : "",
    nav ? `Directions: ${nav}` : "",
    `Staff Portal: https://www.sabil.lm.com.ly/staff/`,
  ].filter(Boolean).join("\n");
}
function renderAssignmentsTable() {
  const wrap = $("#assignmentsTable");
  if (!wrap) return;
  const rows = state.assignments || [];
  if (!rows.length) {
    wrap.innerHTML = '<div class="empty">No jobs dispatched yet. Click <strong>+ Dispatch job</strong> to assign a trip or booking to a worker.</div>';
    return;
  }
  wrap.innerHTML = `<table><thead><tr><th>Job</th><th>Worker</th><th>Guest &amp; Route</th><th>Checklist</th><th>Status</th><th>Field Log</th></tr></thead><tbody>${rows
    .map((a) => {
      const cl = Array.isArray(a.checklist) ? a.checklist : [];
      const doneCnt = cl.filter((x) => x.done).length;
      return `<tr>
        <td><strong>${esc(a.assignment_number)}</strong><span class="subline">${esc(a.title)}</span>${
        a.booking_number ? `<span class="subline">Linked: ${esc(a.booking_number)} (${esc(a.booking_status || "")})</span>` : ""
      }</td>
        <td><span class="customer">${esc(a.staff_name)}</span><span class="subline">${esc(ROLE_LABELS[a.staff_role] || a.staff_role)}</span></td>
        <td>${esc(a.guest_name || "—")} (${a.guest_count || 1} pax)<span class="subline">${esc(a.route_location || a.pickup_point || "—")} ${
        a.start_date ? "· " + esc(a.start_date) : ""
      }</span></td>
        <td><strong>${doneCnt}/${cl.length}</strong>${a.field_notes ? `<span class="subline">${esc(a.field_notes.slice(0, 60))}</span>` : ""}</td>
        <td>
          <select class="inline-select" data-asgn-status="${esc(a.id)}">
            ${ASGN_STATUS_LIST.map((st) => `<option value="${st}" ${a.status === st ? "selected" : ""}>${statusLabel(st)}</option>`).join("")}
          </select>
        </td>
        <td><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <button class="text-btn" data-asgn-log="${esc(a.id)}" data-asgn-num="${esc(a.assignment_number)}" type="button">Log (${a.checkin_count || 0})</button>
          <button class="text-btn" data-asgn-notify="${esc(a.id)}" type="button" title="Send email dispatch alert">Email</button>
          <a class="text-btn" href="${esc(buildWaDispatchUrl(a.staff_phone, jobWaBrief(a)))}" target="_blank" rel="noopener">WhatsApp ↗</a>
        </div></td>
      </tr>`;
    })
    .join("")}</tbody></table>`;

  wrap.querySelectorAll("[data-asgn-status]").forEach((sel) =>
    sel.addEventListener("change", async () => {
      try {
        await api(`/admin-api/assignments/${sel.dataset.asgnStatus}`, {
          method: "PATCH",
          body: JSON.stringify({ status: sel.value }),
        });
        notify("Dispatch status updated & synced.");
        await loadTeamDesk();
      } catch (err) {
        notify(err.message, true);
      }
    })
  );

  wrap.querySelectorAll("[data-asgn-notify]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try {
        await api(`/admin-api/assignments/${btn.dataset.asgnNotify}/notify`, { method: "POST", body: "{}" });
        notify("Dispatch email alert sent to worker!");
      } catch (err) {
        notify(err.message, true);
      } finally {
        btn.disabled = false;
      }
    })
  );

  wrap.querySelectorAll("[data-asgn-log]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const panel = $("#asgnCheckinsPanel");
      const title = $("#asgnCheckinsTitle");
      const body = $("#asgnCheckinsBody");
      if (!panel || !body) return;
      title.textContent = `Field check-ins · ${btn.dataset.asgnNum}`;
      body.innerHTML = '<div class="loading">Loading field check-ins…</div>';
      panel.classList.remove("hidden");
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      try {
        const res = await api(`/admin-api/assignments/${btn.dataset.asgnLog}/checkins`);
        const items = res.items || [];
        body.innerHTML = items.length
          ? `<div style="display:grid;gap:10px">${items
              .map(
                (c) =>
                  `<div style="padding:10px 12px;border:1px solid #d4dbd6;background:#fbfcf9"><strong>${esc(
                    c.staff_name || "SABIL"
                  )}</strong> <span class="badge">${esc(c.checkin_type)}</span> <span class="subline">${esc(
                    fmtDate(c.created_at)
                  )}</span><p style="margin:6px 0 0">${esc(c.message)}</p></div>`
              )
              .join("")}</div>`
          : '<div class="empty">No field check-ins logged yet.</div>';
      } catch (err) {
        body.innerHTML = `<div class="empty">${esc(err.message)}</div>`;
      }
    })
  );
}

$("#toggleNewStaffBtn")?.addEventListener("click", () => $("#newStaffPanel")?.classList.toggle("hidden"));
$("#closeNewStaff")?.addEventListener("click", () => $("#newStaffPanel")?.classList.add("hidden"));
$("#toggleNewAsgnBtn")?.addEventListener("click", () => $("#newAsgnPanel")?.classList.toggle("hidden"));
$("#closeNewAsgn")?.addEventListener("click", () => $("#newAsgnPanel")?.classList.add("hidden"));
$("#closeAsgnCheckins")?.addEventListener("click", () => $("#asgnCheckinsPanel")?.classList.add("hidden"));
$("#refreshTeam")?.addEventListener("click", loadTeamDesk);

$("#newStaffForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitNewStaff");
  btn.disabled = true;
  try {
    await api("/admin-api/staff", {
      method: "POST",
      body: JSON.stringify({
        full_name: $("#stfName").value.trim(),
        email: $("#stfEmail").value.trim(),
        phone: $("#stfPhone").value.trim(),
        role: $("#stfRole").value,
        divisions: $("#stfDivisions").value,
        password: $("#stfPassword").value,
      }),
    });
    notify("Worker account created! They can now sign in at /staff/.");
    $("#newStaffForm").reset();
    $("#newStaffPanel").classList.add("hidden");
    await loadTeamDesk();
  } catch (err) {
    notify(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

$("#newAsgnForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitNewAsgn");
  btn.disabled = true;
  const customLines = ($("#asgnChecklist").value || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const origWp = window.sabilWaypointById?.($("#asgnOriginWp")?.value || "");
  const targWp = window.sabilWaypointById?.($("#asgnTargetWp")?.value || "");
  const basePayload = {
    staff_id: $("#asgnStaffId").value,
    booking_id: $("#asgnBookingId").value || null,
    division: $("#asgnDivision").value,
    title: $("#asgnTitle").value.trim(),
    guest_name: $("#asgnGuestName").value.trim() || null,
    guest_contact: $("#asgnGuestContact").value.trim() || null,
    guest_count: parseInt($("#asgnGuestCount").value, 10) || 1,
    pickup_point: $("#asgnPickup").value.trim() || null,
    route_location: $("#asgnRoute").value.trim() || null,
    origin_name: origWp ? origWp.en : null,
    origin_lat: origWp ? origWp.lat : null,
    origin_lng: origWp ? origWp.lng : null,
    target_name: targWp ? targWp.en : null,
    target_lat: targWp ? targWp.lat : null,
    target_lng: targWp ? targWp.lng : null,
    start_date: $("#asgnStart").value || null,
    end_date: $("#asgnEnd").value || null,
    brief_notes: $("#asgnBrief").value.trim(),
    checklist: customLines.length ? customLines : undefined,
    notify_worker: $("#asgnNotifyWorker")?.checked !== false,
  };
  try {
    let out;
    try {
      out = await api("/admin-api/assignments", { method: "POST", body: JSON.stringify(basePayload) });
    } catch (err) {
      if (err.status === 409 && err.data?.code === "STAFF_CONFLICT") {
        const proceed = await adminConfirm("Staff Schedule Conflict", err.message, { confirmText: "Dispatch anyway", danger: true });
        if (!proceed) return;
        out = await api("/admin-api/assignments", { method: "POST", body: JSON.stringify({ ...basePayload, force_overlap: true }) });
      } else {
        throw err;
      }
    }
    notify(
      out.email_sent
        ? `Job ${out.assignment_number} dispatched & emailed to worker!`
        : `Job ${out.assignment_number} dispatched!${out.email_error ? " (Email skipped: " + out.email_error + ")" : ""}`
    );
    $("#newAsgnForm").reset();
    $("#newAsgnPanel").classList.add("hidden");
    await loadTeamDesk();
  } catch (err) {
    notify(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

/* ===== LIVE TEAM GPS & MISSION TARGET RADAR MAP ===== */
const gpsRadar = {
  map: null,
  markersLayer: null,
  missionLayer: null,
  trailLayer: null,
  items: [],
  traccarUrl: "https://sabil-api.muhamedabufaris.workers.dev/gps/traccar",
  selectedStaffId: null,
  trailStaffId: null,
  showAllTrails: false,
  filter: "all",
  search: "",
  showLabels: true,
  timer: null,
  fittedOnce: false,
};

const TRAIL_COLORS = ["#1e6b62", "#2459a8", "#8a3ab9", "#b85d19", "#b8422b", "#1d7a46", "#2b6f8a", "#7a4b94"];

function gpsSignalState(u) {
  if (!u || u.last_lat == null || u.last_lng == null || !u.last_gps_at) {
    return { cls: "none", label: "No GPS" };
  }
  const ageMin = (Date.now() - new Date(u.last_gps_at).getTime()) / 60000;
  if (ageMin <= 5) return { cls: "live", label: "Live" };
  if (ageMin <= 30) return { cls: "recent", label: "Recent" };
  return { cls: "stale", label: "Stale" };
}

function fmtRelTime(iso) {
  if (!iso) return "Never";
  const sec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (sec < 60) return `${sec}s ago`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 48) return `${hr}h ago`;
  return iso.slice(0, 16).replace("T", " ");
}

function staffInitials(name) {
  const parts = String(name || "S").trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase() || "S";
}

function updateLiveMapBadge() {
  const badge = $("#liveMapCount");
  if (!badge) return;
  const items = gpsRadar.items || [];
  const liveCnt = items.filter((u) => gpsSignalState(u).cls === "live").length;
  const fixCnt = items.filter((u) => u.last_lat != null && u.last_lng != null).length;
  badge.textContent = liveCnt > 0 ? `${liveCnt} live` : `${fixCnt}/${items.length}`;
}

function renderOverviewTeamRadar() {
  const wrap = $("#overviewTeamRadar");
  if (!wrap) return;
  const items = gpsRadar.items || [];
  if (!items.length) {
    wrap.innerHTML = '<div class="empty">No active staff accounts yet. Add workers in Team &amp; Dispatch to see everyone on the Live Map.</div>';
    return;
  }
  wrap.innerHTML = items
    .map((u) => {
      const sig = gpsSignalState(u);
      const hasPos = u.last_lat != null && u.last_lng != null;
      const hasTarget = u.mission_target_name && u.mission_target_lat != null && u.mission_target_lng != null;
      let etaLine = "";
      if (hasPos && hasTarget && typeof window.sabilHaversineKm === "function") {
        const straight = window.sabilHaversineKm(u.last_lat, u.last_lng, u.mission_target_lat, u.mission_target_lng);
        const est = window.sabilRoadEstimate(straight, u.last_speed_kmh);
        if (est) {
          const kmStr = est.roadKm < 1 ? `${Math.round(est.roadKm * 1000)} m` : `${Math.round(est.roadKm)} km`;
          etaLine = ` · ~${kmStr} (${window.sabilFmtEta(est.mins, false)})`;
        }
      }
      return `<button type="button" class="ov-team-card" data-ov-worker="${esc(u.id)}">
        <div class="ov-team-head">
          <strong>${esc(u.full_name)}</strong>
          <span class="gps-sig ${sig.cls}">${esc(sig.label)}</span>
        </div>
        <div class="ov-team-sub">${esc(ROLE_LABELS[u.role] || u.role)} · ${esc(AVAIL_LABELS[u.availability] || u.availability)} · ${esc(fmtRelTime(u.last_gps_at))}${
        u.last_speed_kmh != null ? ` · ${Math.round(u.last_speed_kmh)} km/h` : ""
      }</div>
        ${
          hasTarget
            ? `<div class="ov-team-mission">🎯 ${esc(
                u.mission_origin_name ? `${u.mission_origin_name} → ${u.mission_target_name}` : u.mission_target_name
              )}${u.mission_arrived_at ? `<span class="gps-arrived-tag">✓ ARRIVED</span>` : esc(etaLine)}</div>`
            : `<div class="ov-team-sub">${hasPos ? `📍 ${Number(u.last_lat).toFixed(3)}, ${Number(u.last_lng).toFixed(3)}` : "Click to set mission target or pair Traccar"}</div>`
        }
      </button>`;
    })
    .join("");

  wrap.querySelectorAll("[data-ov-worker]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      gpsRadar.selectedStaffId = btn.dataset.ovWorker;
      showView("livemap");
      setTimeout(() => focusWorkerOnMap(btn.dataset.ovWorker), 220);
    })
  );
}

function filteredGpsItems() {
  const q = (gpsRadar.search || "").trim().toLowerCase();
  return (gpsRadar.items || []).filter((u) => {
    const f = gpsRadar.filter;
    if (f === "live" && gpsSignalState(u).cls !== "live") return false;
    if (f === "mission" && !(u.mission_target_name && u.mission_target_lat != null)) return false;
    if (["driver", "guide", "coordinator"].includes(f) && u.role !== f) return false;
    if (q) {
      const hay = `${u.full_name} ${u.role} ${u.availability} ${u.mission_origin_name || ""} ${u.mission_target_name || ""} ${u.mission_title || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function initTeamGpsMap() {
  const el = $("#teamGpsMap");
  if (!el || typeof window.L === "undefined") return null;
  if (!gpsRadar.map) {
    gpsRadar.map = L.map(el, { zoomControl: true, scrollWheelZoom: true }).setView([30.8, 15.2], 6);
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 19,
    }).addTo(gpsRadar.map);
    gpsRadar.trailLayer = L.layerGroup().addTo(gpsRadar.map);
    gpsRadar.missionLayer = L.layerGroup().addTo(gpsRadar.map);
    gpsRadar.markersLayer = L.layerGroup().addTo(gpsRadar.map);
  }
  setTimeout(() => gpsRadar.map?.invalidateSize(), 120);
  return gpsRadar.map;
}

function ensureGpsAutoTimer() {
  if (gpsRadar.timer) {
    clearInterval(gpsRadar.timer);
    gpsRadar.timer = null;
  }
  gpsRadar.timer = setInterval(() => {
    const autoOn = $("#gpsAutoRefresh")?.checked !== false;
    if (state.view === "livemap" && autoOn && !document.hidden) {
      loadTeamLocations(false);
    }
  }, 15000);
}

async function loadLiveMapView() {
  populateDispatchSelects();
  await loadTeamLocations(true);
  ensureGpsAutoTimer();
  setTimeout(() => gpsRadar.map?.invalidateSize(), 180);
}

async function loadTeamLocations(allowAutoFit = false) {
  if (!$("#teamRadarPanel")) return;
  try {
    const res = await api("/admin-api/team/locations");
    gpsRadar.items = res.items || [];
    if (res.traccar_url) gpsRadar.traccarUrl = res.traccar_url;
    updateLiveMapBadge();
    initTeamGpsMap();
    renderGpsKpis();
    renderGpsMapLayers(allowAutoFit && !gpsRadar.fittedOnce);
    renderGpsRoster();
    if (gpsRadar.showAllTrails) {
      await loadAllStaffTrails(false);
    } else if (gpsRadar.trailStaffId) {
      await loadStaffTrail(gpsRadar.trailStaffId, false);
    }
  } catch (err) {
    const roster = $("#teamGpsRoster");
    if (roster) roster.innerHTML = `<div class="empty">${esc(err.message)}</div>`;
  }
}

function renderGpsKpis() {
  const strip = $("#gpsKpiStrip");
  if (!strip) return;
  const items = gpsRadar.items;
  const liveCnt = items.filter((u) => gpsSignalState(u).cls === "live").length;
  const withFix = items.filter((u) => u.last_lat != null && u.last_lng != null).length;
  const onMission = items.filter((u) => u.mission_target_name && u.mission_target_lat != null).length;
  const bgCount = items.filter((u) => u.last_gps_source === "traccar" || u.last_gps_source === "owntracks").length;
  strip.innerHTML = `
    <div class="gps-kpi"><i class="gps-dot live"></i><strong>${liveCnt}</strong> Live now</div>
    <div class="gps-kpi"><strong>${withFix}/${items.length}</strong> With GPS fix</div>
    <div class="gps-kpi"><i class="gps-dot target"></i><strong>${onMission}</strong> Active mission targets</div>
    <div class="gps-kpi"><strong>${bgCount}</strong> Background app (Traccar)</div>
  `;
}

function renderGpsMapLayers(fitBoundsNow = false) {
  const map = gpsRadar.map;
  if (!map || !gpsRadar.markersLayer || !gpsRadar.missionLayer) return;
  gpsRadar.markersLayer.clearLayers();
  gpsRadar.missionLayer.clearLayers();

  const pts = [];
  const visible = filteredGpsItems();
  visible.forEach((u) => {
    const sig = gpsSignalState(u);
    const hasPos = u.last_lat != null && u.last_lng != null;
    const hasTarget = u.mission_target_name && u.mission_target_lat != null && u.mission_target_lng != null;
    const hasOrigin = u.mission_origin_name && u.mission_origin_lat != null && u.mission_origin_lng != null;

    let etaSummary = "";
    if (hasPos && hasTarget && typeof window.sabilHaversineKm === "function") {
      const straight = window.sabilHaversineKm(u.last_lat, u.last_lng, u.mission_target_lat, u.mission_target_lng);
      const est = window.sabilRoadEstimate(straight, u.last_speed_kmh);
      if (est) {
        const kmStr = est.roadKm < 1 ? `${Math.round(est.roadKm * 1000)} m` : `${Math.round(est.roadKm)} km`;
        etaSummary = `~${kmStr} · ${window.sabilFmtEta(est.mins, false)}`;
      }
    }

    if (hasPos) {
      const pos = [Number(u.last_lat), Number(u.last_lng)];
      pts.push(pos);
      if (u.last_accuracy && Number(u.last_accuracy) <= 2000) {
        L.circle(pos, {
          radius: Number(u.last_accuracy),
          color: sig.cls === "live" ? "#189b67" : "#b89b5f",
          weight: 1,
          fillOpacity: 0.08,
        }).addTo(gpsRadar.markersLayer);
      }
      const shortName = String(u.full_name || "").split(" ").slice(0, 2).join(" ");
      const spdTag = u.last_speed_kmh != null && u.last_speed_kmh >= 2 ? `<small>${Math.round(u.last_speed_kmh)} km/h</small>` : "";
      const icon = gpsRadar.showLabels
        ? L.divIcon({
            className: "",
            iconSize: [0, 0],
            iconAnchor: [0, 0],
            html: `<div class="sabil-pin-wrap"><div class="sabil-pin-label">${esc(shortName)}${spdTag}</div><div class="sabil-staff-pin ${sig.cls}" title="${esc(u.full_name)}">${esc(staffInitials(u.full_name))}</div></div>`,
          })
        : L.divIcon({
            className: "",
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            html: `<div class="sabil-staff-pin ${sig.cls}" title="${esc(u.full_name)}">${esc(staffInitials(u.full_name))}</div>`,
          });
      const gmUrl = `https://www.google.com/maps?q=${pos[0]},${pos[1]}`;
      const popupHtml = `
        <div style="min-width:205px;font-family:Manrope,Arial,sans-serif">
          <strong style="color:#142b35;font-size:13px">${esc(u.full_name)}</strong>
          <div style="font-size:11px;color:#5b6d72;margin-bottom:6px">${esc(ROLE_LABELS[u.role] || u.role)} · ${esc(AVAIL_LABELS[u.availability] || u.availability)}</div>
          <div style="font-size:11px;line-height:1.55">
            <div><strong>Signal:</strong> ${esc(sig.label)} (${esc(fmtRelTime(u.last_gps_at))})</div>
            <div><strong>Source:</strong> ${esc(u.last_gps_source || "gps")}${u.last_speed_kmh != null ? ` · ${Math.round(u.last_speed_kmh)} km/h` : ""}${u.last_battery != null ? ` · 🔋${Math.round(u.last_battery)}%` : ""}</div>
            ${
              hasTarget
                ? `<div style="margin-top:5px;padding:5px 7px;background:#142b35;color:#f3e1b2;border-radius:4px"><strong>🎯 ${esc(
                    u.mission_origin_name ? `${u.mission_origin_name} → ${u.mission_target_name}` : u.mission_target_name
                  )}</strong>${etaSummary ? `<div>${esc(etaSummary)}</div>` : ""}</div>`
                : ""
            }
          </div>
          <div style="margin-top:7px"><a href="${gmUrl}" target="_blank" rel="noopener" style="font-size:11px;font-weight:700;color:#1e6b62">Open in Google Maps ↗</a></div>
        </div>`;
      L.marker(pos, { icon }).bindPopup(popupHtml).addTo(gpsRadar.markersLayer);
    }

    if (hasTarget) {
      const tPos = [Number(u.mission_target_lat), Number(u.mission_target_lng)];
      pts.push(tPos);
      const tIcon = L.divIcon({
        className: "",
        iconAnchor: [10, 14],
        html: `<div class="sabil-target-pin">🎯 ${esc(u.mission_target_name)}</div>`,
      });
      L.marker(tPos, { icon: tIcon })
        .bindPopup(`<strong>Mission Target: ${esc(u.mission_target_name)}</strong><br>Assigned: ${esc(u.full_name)}${u.mission_title ? `<br>Job: ${esc(u.mission_title)}` : ""}`)
        .addTo(gpsRadar.missionLayer);

      const startPos = hasPos ? [Number(u.last_lat), Number(u.last_lng)] : hasOrigin ? [Number(u.mission_origin_lat), Number(u.mission_origin_lng)] : null;
      if (startPos) {
        L.polyline([startPos, tPos], {
          color: "#b88a2d",
          weight: 3,
          dashArray: "8 7",
          opacity: 0.9,
        }).addTo(gpsRadar.missionLayer);

        if (etaSummary) {
          const mid = [(startPos[0] + tPos[0]) / 2, (startPos[1] + tPos[1]) / 2];
          const midIcon = L.divIcon({
            className: "",
            iconAnchor: [48, 12],
            html: `<div class="sabil-eta-tag">${esc(u.full_name.split(" ")[0])}: ${esc(etaSummary)}</div>`,
          });
          L.marker(mid, { icon: midIcon, interactive: false }).addTo(gpsRadar.missionLayer);
        }
      }
    }
  });

  if (fitBoundsNow && pts.length) {
    gpsRadar.fittedOnce = true;
    map.fitBounds(L.latLngBounds(pts), { padding: [54, 54], maxZoom: 12 });
  }
}

async function loadStaffTrail(staffId, fitToTrail = true) {
  gpsRadar.showAllTrails = false;
  gpsRadar.trailStaffId = staffId;
  const hrs = $("#gpsTrailHours")?.value || "24";
  try {
    const res = await api(`/admin-api/team/locations/${staffId}/trail?hours=${encodeURIComponent(hrs)}`);
    const pts = (res.items || []).map((p) => [Number(p.lat), Number(p.lng)]);
    if (gpsRadar.trailLayer) gpsRadar.trailLayer.clearLayers();
    if (pts.length >= 2 && gpsRadar.map) {
      L.polyline(pts, { color: "#1e6b62", weight: 4, opacity: 0.85 }).addTo(gpsRadar.trailLayer);
      L.circleMarker(pts[0], { radius: 5, color: "#142b35", fillColor: "#fff", fillOpacity: 1, weight: 2 })
        .bindTooltip("Trail start")
        .addTo(gpsRadar.trailLayer);
      if (fitToTrail) {
        gpsRadar.map.fitBounds(L.latLngBounds(pts), { padding: [44, 44], maxZoom: 13 });
      }
    } else if (fitToTrail) {
      notify(`No route trail points logged in the last ${hrs}h for this worker yet.`);
    }
  } catch (err) {
    if (fitToTrail) notify(err.message, true);
  }
}

async function loadAllStaffTrails(fitAfter = true) {
  gpsRadar.showAllTrails = true;
  gpsRadar.trailStaffId = null;
  const hrs = $("#gpsTrailHours")?.value || "24";
  const tracked = filteredGpsItems().filter((u) => u.last_lat != null && u.last_lng != null);
  if (gpsRadar.trailLayer) gpsRadar.trailLayer.clearLayers();
  if (!tracked.length) {
    if (fitAfter) notify("No staff with GPS points to display trails for yet.");
    return;
  }
  try {
    const allPts = [];
    const results = await Promise.all(
      tracked.map((u) =>
        api(`/admin-api/team/locations/${u.id}/trail?hours=${encodeURIComponent(hrs)}`)
          .then((r) => ({ u, pts: (r.items || []).map((p) => [Number(p.lat), Number(p.lng)]) }))
          .catch(() => ({ u, pts: [] }))
      )
    );
    let drawn = 0;
    results.forEach(({ u, pts }, idx) => {
      if (pts.length >= 2 && gpsRadar.map) {
        const col = TRAIL_COLORS[idx % TRAIL_COLORS.length];
        L.polyline(pts, { color: col, weight: 3.5, opacity: 0.85 })
          .bindTooltip(`${u.full_name} (${hrs}h trail)`)
          .addTo(gpsRadar.trailLayer);
        allPts.push(...pts);
        drawn++;
      }
    });
    if (fitAfter) {
      if (drawn && allPts.length && gpsRadar.map) {
        gpsRadar.map.fitBounds(L.latLngBounds(allPts), { padding: [50, 50], maxZoom: 12 });
        notify(`Showing ${hrs}h route trails for ${drawn} worker${drawn === 1 ? "" : "s"}.`);
      } else {
        notify(`No multi-point route trails recorded in the last ${hrs}h yet.`);
      }
    }
  } catch (err) {
    if (fitAfter) notify(err.message, true);
  }
}

function focusWorkerOnMap(staffId) {
  gpsRadar.selectedStaffId = staffId;
  renderGpsRoster();
  const u = gpsRadar.items.find((x) => x.id === staffId);
  if (!u || !gpsRadar.map) return;
  const pts = [];
  if (u.last_lat != null && u.last_lng != null) pts.push([Number(u.last_lat), Number(u.last_lng)]);
  if (u.mission_target_lat != null && u.mission_target_lng != null) pts.push([Number(u.mission_target_lat), Number(u.mission_target_lng)]);
  if (pts.length >= 2) {
    gpsRadar.map.fitBounds(L.latLngBounds(pts), { padding: [60, 60], maxZoom: 12 });
  } else if (pts.length === 1) {
    gpsRadar.map.setView(pts[0], 13);
  } else {
    notify(`${u.full_name} has not sent a GPS ping yet. Click "Traccar setup" to pair their phone.`);
  }
}

function openAdminMissionDrawer(staffId) {
  const u = gpsRadar.items.find((x) => x.id === staffId);
  const drawer = $("#adminMissionDrawer");
  if (!u || !drawer) return;
  $("#adminTraccarDrawer")?.classList.add("hidden");
  $("#admMissionStaffId").value = u.id;
  $("#adminMissionTitle").textContent = `Mission Target · ${u.full_name}`;
  const origMatch = window.sabilWaypointMatch?.(u.mission_origin_name, u.mission_origin_lat, u.mission_origin_lng);
  const targMatch = window.sabilWaypointMatch?.(u.mission_target_name, u.mission_target_lat, u.mission_target_lng);
  $("#admMissionOrigin").value = origMatch ? origMatch.id : "";
  $("#admMissionTarget").value = targMatch ? targMatch.id : "";
  drawer.classList.remove("hidden");
  drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function openAdminTraccarDrawer(staffId) {
  const u = gpsRadar.items.find((x) => x.id === staffId);
  const drawer = $("#adminTraccarDrawer");
  const body = $("#adminTraccarBody");
  if (!u || !drawer || !body) return;
  $("#adminMissionDrawer")?.classList.add("hidden");
  $("#adminTraccarTitle").textContent = `Background GPS Setup (Traccar Client) · ${u.full_name}`;
  const owntracksUrl = `https://sabil-api.muhamedabufaris.workers.dev/gps/owntracks?token=${encodeURIComponent(u.gps_token || "")}`;
  body.innerHTML = `
    <p class="muted" style="margin:0 0 10px">Install the free <strong>Traccar Client</strong> app (Android / iOS) on ${esc(u.full_name)}'s phone for continuous screen-locked background GPS &amp; offline Sahara buffering:</p>
    <div style="font-size:11px;font-weight:700;color:var(--navy)">1. Server URL (Traccar Client → Server URL)</div>
    <div class="gps-code-row">
      <input type="text" readonly value="${esc(gpsRadar.traccarUrl)}">
      <button type="button" class="btn sm secondary" data-copy-gps="${esc(gpsRadar.traccarUrl)}">Copy URL</button>
    </div>
    <div style="font-size:11px;font-weight:700;color:var(--navy)">2. Device Identifier (Traccar Client → Device identifier)</div>
    <div class="gps-code-row">
      <input type="text" readonly value="${esc(u.gps_token || "")}">
      <button type="button" class="btn sm primary" data-copy-gps="${esc(u.gps_token || "")}">Copy ID</button>
      <button type="button" class="btn sm secondary" id="rotateGpsTokBtn" data-staff-id="${esc(u.id)}">Rotate token</button>
    </div>
    <div style="font-size:11px;font-weight:700;color:var(--navy)">Alternative: OwnTracks HTTP Endpoint</div>
    <div class="gps-code-row">
      <input type="text" readonly value="${esc(owntracksUrl)}">
      <button type="button" class="btn sm secondary" data-copy-gps="${esc(owntracksUrl)}">Copy</button>
    </div>
  `;
  body.querySelectorAll("[data-copy-gps]").forEach((b) =>
    b.addEventListener("click", () => {
      navigator.clipboard?.writeText(b.dataset.copyGps);
      notify("Copied to clipboard!");
    })
  );
  $("#rotateGpsTokBtn", body)?.addEventListener("click", async (e) => {
    if (!(await adminConfirm('Rotate Background GPS Token', `Rotate background GPS token for ${u.full_name}? Their Traccar phone app will need the new Device ID.`, { confirmText: 'Rotate token', danger: true }))) return;
    e.target.disabled = true;
    try {
      await api(`/admin-api/staff/${u.id}/gps-token`, { method: "POST", body: "{}" });
      notify("GPS device token rotated!");
      await loadTeamLocations(false);
      openAdminTraccarDrawer(u.id);
    } catch (err) {
      notify(err.message, true);
    } finally {
      e.target.disabled = false;
    }
  });
  drawer.classList.remove("hidden");
  drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderGpsRoster() {
  const wrap = $("#teamGpsRoster");
  if (!wrap) return;
  const rows = filteredGpsItems();
  if (!rows.length) {
    wrap.innerHTML = gpsRadar.items.length
      ? '<div class="empty">No workers match this filter. Click <strong>All Staff</strong> to view everyone.</div>'
      : '<div class="empty">No active staff accounts yet. Create a worker in Team &amp; Dispatch to start live GPS tracking.</div>';
    return;
  }
  wrap.innerHTML = rows
    .map((u) => {
      const sig = gpsSignalState(u);
      const hasPos = u.last_lat != null && u.last_lng != null;
      const hasTarget = u.mission_target_name && u.mission_target_lat != null && u.mission_target_lng != null;
      let etaLine = "";
      if (hasPos && hasTarget && typeof window.sabilHaversineKm === "function") {
        const straight = window.sabilHaversineKm(u.last_lat, u.last_lng, u.mission_target_lat, u.mission_target_lng);
        const est = window.sabilRoadEstimate(straight, u.last_speed_kmh);
        if (est) {
          const kmStr = est.roadKm < 1 ? `${Math.round(est.roadKm * 1000)} m` : `${Math.round(est.roadKm)} km`;
          etaLine = `~${kmStr} remaining · ETA ${window.sabilFmtEta(est.mins, false)}`;
        }
      }
      const srcLabel = u.last_gps_source === "traccar" ? "Traccar BG" : u.last_gps_source === "owntracks" ? "OwnTracks BG" : u.last_gps_source === "web" ? "Web GPS" : u.last_gps_source || "";
      const gmHref = hasPos ? `https://www.google.com/maps?q=${u.last_lat},${u.last_lng}` : "";
      return `<div class="gps-card ${gpsRadar.selectedStaffId === u.id ? "is-selected" : ""}">
        <div class="gps-card-top">
          <div>
            <div class="gps-card-name">${esc(u.full_name)}</div>
            <div class="gps-card-role">${esc(ROLE_LABELS[u.role] || u.role)} · ${esc(AVAIL_LABELS[u.availability] || u.availability)}</div>
          </div>
          <span class="gps-sig ${sig.cls}">${esc(sig.label)}</span>
        </div>
        <div class="gps-meta-line">
          <span>🕒 ${esc(fmtRelTime(u.last_gps_at))}</span>
          ${srcLabel ? `<span>📡 ${esc(srcLabel)}</span>` : ""}
          ${u.last_speed_kmh != null ? `<span>🚗 ${Math.round(u.last_speed_kmh)} km/h</span>` : ""}
          ${u.last_battery != null ? `<span>🔋 ${Math.round(u.last_battery)}%</span>` : ""}
        </div>
        ${
          hasTarget
            ? `<div class="gps-mission-pill">
                🎯 ${esc(u.mission_origin_name ? `${u.mission_origin_name} → ${u.mission_target_name}` : u.mission_target_name)}${u.mission_arrived_at ? `<span class="gps-arrived-tag">✓ ARRIVED ${esc(fmtRelTime(u.mission_arrived_at))}</span>` : ""}
                ${!u.mission_arrived_at && etaLine ? `<small>${esc(etaLine)}</small>` : ""}
              </div>`
            : ""
        }
        <div class="gps-card-actions">
          <button type="button" class="text-btn" data-gps-focus="${esc(u.id)}">Focus</button>
          <button type="button" class="text-btn" data-gps-trail="${esc(u.id)}">Trail</button>
          <button type="button" class="text-btn" data-gps-mission="${esc(u.id)}">${hasTarget ? "Edit target" : "+ Set target"}</button>
          <button type="button" class="text-btn" data-gps-traccar="${esc(u.id)}">Traccar setup</button>
          ${gmHref ? `<a class="text-btn" href="${gmHref}" target="_blank" rel="noopener">Maps ↗</a>` : ""}
          <a class="text-btn" href="${esc(buildWaDispatchUrl(u.phone, `SABIL Operations · ${u.full_name}\n` + (hasTarget ? `Target: ${u.mission_origin_name ? u.mission_origin_name + " → " : ""}${u.mission_target_name}\nDirections: https://www.google.com/maps/dir/?api=1&destination=${u.mission_target_lat},${u.mission_target_lng}\n` : "") + `Staff Portal: https://www.sabil.lm.com.ly/staff/`))}" target="_blank" rel="noopener">WhatsApp ↗</a>
        </div>
      </div>`;
    })
    .join("");

  wrap.querySelectorAll("[data-gps-focus]").forEach((b) => b.addEventListener("click", () => focusWorkerOnMap(b.dataset.gpsFocus)));
  wrap.querySelectorAll("[data-gps-trail]").forEach((b) => b.addEventListener("click", () => loadStaffTrail(b.dataset.gpsTrail, true)));
  wrap.querySelectorAll("[data-gps-mission]").forEach((b) => b.addEventListener("click", () => openAdminMissionDrawer(b.dataset.gpsMission)));
  wrap.querySelectorAll("[data-gps-traccar]").forEach((b) => b.addEventListener("click", () => openAdminTraccarDrawer(b.dataset.gpsTraccar)));
}

$("#gpsRefreshNowBtn")?.addEventListener("click", () => loadTeamLocations(false));
$("#gpsFitAllBtn")?.addEventListener("click", () => {
  gpsRadar.fittedOnce = false;
  renderGpsMapLayers(true);
});
$("#gpsShowAllTrailsBtn")?.addEventListener("click", () => loadAllStaffTrails(true));
$("#gpsShowLabels")?.addEventListener("change", (e) => {
  gpsRadar.showLabels = e.target.checked;
  renderGpsMapLayers(false);
});
$("#gpsSearch")?.addEventListener("input", (e) => {
  gpsRadar.search = e.target.value || "";
  renderGpsMapLayers(false);
  renderGpsRoster();
});
$$("#gpsFilterPills .gps-filter-pill").forEach((btn) =>
  btn.addEventListener("click", () => {
    gpsRadar.filter = btn.dataset.gpsFilter || "all";
    $$("#gpsFilterPills .gps-filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
    renderGpsMapLayers(true);
    renderGpsRoster();
  })
);
$("#gpsTrailHours")?.addEventListener("change", () => {
  if (gpsRadar.showAllTrails) loadAllStaffTrails(true);
  else if (gpsRadar.trailStaffId) loadStaffTrail(gpsRadar.trailStaffId, true);
});
$("#closeAdminMission")?.addEventListener("click", () => $("#adminMissionDrawer")?.classList.add("hidden"));
$("#closeAdminTraccar")?.addEventListener("click", () => $("#adminTraccarDrawer")?.classList.add("hidden"));

$("#adminMissionForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const staffId = $("#admMissionStaffId").value;
  const origWp = window.sabilWaypointById?.($("#admMissionOrigin").value);
  const targWp = window.sabilWaypointById?.($("#admMissionTarget").value);
  if (!staffId || !targWp) {
    notify("Select a mission target destination.", true);
    return;
  }
  const btn = $("#admMissionSave");
  btn.disabled = true;
  try {
    const out = await api(`/admin-api/staff/${staffId}/mission`, {
      method: "PATCH",
      body: JSON.stringify({
        origin_name: origWp ? origWp.en : null,
        origin_lat: origWp ? origWp.lat : null,
        origin_lng: origWp ? origWp.lng : null,
        target_name: targWp.en,
        target_lat: targWp.lat,
        target_lng: targWp.lng,
        notify_worker: $("#admMissionNotify")?.checked !== false,
      }),
    });
    notify(
      out.email_sent
        ? `Mission target updated to ${targWp.en} & emailed to worker!`
        : `Mission target updated to ${targWp.en}!`
    );
    $("#adminMissionDrawer").classList.add("hidden");
    await loadTeamLocations(false);
    focusWorkerOnMap(staffId);
  } catch (err) {
    notify(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

$("#admMissionClear")?.addEventListener("click", async () => {
  const staffId = $("#admMissionStaffId").value;
  if (!staffId) return;
  try {
    await api(`/admin-api/staff/${staffId}/mission`, {
      method: "PATCH",
      body: JSON.stringify({ clear: true }),
    });
    notify("Mission target cleared.");
    $("#adminMissionDrawer").classList.add("hidden");
    await loadTeamLocations(false);
  } catch (err) {
    notify(err.message, true);
  }
});

/* ================= MEDIA EQUIPMENT INVENTORY ================= */
const EQ_CAT_LABELS = {
  cameras: "Cameras",
  lenses: "Lenses",
  gimbals: "Gimbals & Grip",
  drones: "Drones & Aerial",
  lighting: "Lighting",
  audio: "Audio",
  monitors_power: "Monitors & Power",
  support: "Support & Crew",
};
const EQ_STATUS_LIST = [
  ["available", "Available"],
  ["limited", "Limited stock"],
  ["on_shoot", "On shoot"],
  ["maintenance", "Maintenance"],
];

async function loadEquipmentDesk() {
  try {
    const res = await api("/admin-api/equipment");
    state.equipment = res.items || [];
    const cnt = $("#equipmentCount");
    if (cnt) cnt.textContent = String(state.equipment.length);
    renderEquipmentTable();
  } catch (err) {
    notify(err.message, true);
  }
}

function renderEquipmentTable() {
  const wrap = $("#equipmentTable");
  if (!wrap) return;
  const q = ($("#searchEquipment")?.value || "").trim().toLowerCase();
  const cat = $("#eqCategoryFilter")?.value || "";
  const rows = (state.equipment || []).filter((it) => {
    if (cat && it.category !== cat) return false;
    if (q) {
      const hay = `${it.sku} ${it.name_en} ${it.name_ar} ${it.brand} ${it.specs_en} ${it.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!rows.length) {
    wrap.innerHTML = '<div class="empty">No equipment items match the current filter.</div>';
    return;
  }

  wrap.innerHTML = `<table><thead><tr><th>SKU &amp; Gear</th><th>Category</th><th>Stock</th><th>Live Status</th><th>Daily Rate</th><th>Visible</th><th>Actions</th></tr></thead><tbody>${rows
    .map((it) => {
      const rateVal = (Number(it.daily_rate_minor || 0) / 100).toFixed(2);
      return `<tr>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            ${it.image_url ? `<img src="${esc(it.image_url)}" alt="" style="width:42px;height:30px;object-fit:cover;border-radius:4px;border:1px solid #d7e1dc;flex-shrink:0">` : ""}
            <div>
              <strong>${esc(it.sku)}</strong> · <span class="customer">${esc(it.name_en)}</span>
              <span class="subline">${esc(it.brand || "")}${it.requires_permit ? " · Permit Req" : ""}${it.requires_operator ? " · Operator Req" : ""}</span>
            </div>
          </div>
        </td>
        <td>${esc(EQ_CAT_LABELS[it.category] || it.category)}</td>
        <td>
          <div style="display:flex;align-items:center;gap:4px">
            <input type="number" min="0" max="99" value="${it.quantity_available}" data-eq-avail="${esc(it.id)}" style="width:54px;padding:4px 6px;border:1px solid #cbd5d0"/>
            <span class="subline" style="display:inline">/ ${it.quantity_total}</span>
          </div>
        </td>
        <td>
          <select class="inline-select" data-eq-status="${esc(it.id)}">
            ${EQ_STATUS_LIST.map(([v, lbl]) => `<option value="${v}" ${it.availability_status === v ? "selected" : ""}>${lbl}</option>`).join("")}
          </select>
        </td>
        <td>
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
            <input type="number" step="0.01" min="0" value="${rateVal}" data-eq-rate="${esc(it.id)}" style="width:78px;padding:4px 6px;border:1px solid #cbd5d0"/>
            <span class="subline" style="display:inline">${esc(it.currency || "USD")}</span>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;cursor:pointer">
              <input type="checkbox" data-eq-showprice="${esc(it.id)}" ${it.show_price ? "checked" : ""}/> Show
            </label>
          </div>
        </td>
        <td>
          <button class="text-btn" data-eq-pub="${esc(it.id)}" data-eq-pubval="${it.is_published ? "1" : "0"}" type="button">
            <span class="badge ${it.is_published ? "accepted" : "closed"}">${it.is_published ? "Published" : "Hidden"}</span>
          </button>
        </td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <button class="text-btn" data-eq-edit="${esc(it.id)}" type="button">Edit</button>
            <button class="text-btn" data-eq-photo="${esc(it.id)}" type="button">${it.image_url ? "Replace photo" : "Photo ↑"}</button>
            <button class="text-btn" style="color:#a13524" data-eq-del="${esc(it.id)}" data-eq-name="${esc(it.name_en)}" type="button">Delete</button>
          </div>
        </td>
      </tr>`;
    })
    .join("")}</tbody></table>`;

  const patchEq = async (id, payload, msg) => {
    try {
      await api(`/admin-api/equipment/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
      notify(msg || "Equipment updated & synced live.");
      await loadEquipmentDesk();
    } catch (err) {
      notify(err.message, true);
    }
  };

  wrap.querySelectorAll("[data-eq-status]").forEach((sel) =>
    sel.addEventListener("change", () => patchEq(sel.dataset.eqStatus, { availability_status: sel.value }, "Availability synced to public catalog!"))
  );
  wrap.querySelectorAll("[data-eq-avail]").forEach((inp) =>
    inp.addEventListener("change", () => patchEq(inp.dataset.eqAvail, { quantity_available: parseInt(inp.value, 10) || 0 }, "Available units updated!"))
  );
  wrap.querySelectorAll("[data-eq-rate]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const minor = Math.round((parseFloat(inp.value) || 0) * 100);
      patchEq(inp.dataset.eqRate, { daily_rate_minor: minor }, "Daily rate saved!");
    })
  );
  wrap.querySelectorAll("[data-eq-showprice]").forEach((cb) =>
    cb.addEventListener("change", () => patchEq(cb.dataset.eqShowprice, { show_price: cb.checked }, cb.checked ? "Daily rate now visible publicly." : "Switched to Quote on request."))
  );
  wrap.querySelectorAll("[data-eq-pub]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const next = btn.dataset.eqPubval !== "1";
      patchEq(btn.dataset.eqPub, { is_published: next }, next ? "Published on /media-equipment." : "Hidden from public catalog.");
    })
  );
  wrap.querySelectorAll("[data-eq-photo]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
      inp.onchange = async () => {
        const f = inp.files?.[0];
        if (!f) return;
        btn.disabled = true;
        btn.textContent = "Uploading…";
        try {
          await uploadCatalogPhoto("equipment", btn.dataset.eqPhoto, f);
          notify("Equipment photo uploaded to Google Drive & synced live!");
          await loadEquipmentDesk();
        } catch (err) {
          notify(err.message, true);
          btn.disabled = false;
          btn.textContent = "Photo ↑";
        }
      };
      inp.click();
    })
  );
  wrap.querySelectorAll("[data-eq-del]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      if (!(await adminConfirm("Delete Equipment", `Delete "${btn.dataset.eqName}" permanently from inventory?`, { confirmText: "Delete item", danger: true }))) return;
      try {
        await api(`/admin-api/equipment/${btn.dataset.eqDel}`, { method: "DELETE" });
        notify("Equipment item deleted.");
        await loadEquipmentDesk();
      } catch (err) {
        notify(err.message, true);
      }
    })
  );
  wrap.querySelectorAll("[data-eq-edit]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const it = (state.equipment || []).find((x) => x.id === btn.dataset.eqEdit);
      if (!it) return;
      state.editingEqId = it.id;
      $("#eqNameEn").value = it.name_en || "";
      $("#eqNameAr").value = it.name_ar || "";
      $("#eqSku").value = it.sku || "";
      $("#eqCategory").value = it.category || "cameras";
      $("#eqBrand").value = it.brand || "";
      $("#eqStatus").value = it.availability_status || "available";
      $("#eqQtyTotal").value = it.quantity_total ?? 1;
      $("#eqQtyAvail").value = it.quantity_available ?? 1;
      $("#eqRate").value = it.daily_rate_minor ? (Number(it.daily_rate_minor) / 100).toFixed(2) : "";
      if ($("#eqOpRate")) $("#eqOpRate").value = it.operator_rate_minor ? (Number(it.operator_rate_minor) / 100).toFixed(2) : "0";
      $("#eqCurrency").value = it.currency || "USD";
      $("#eqSpecsEn").value = it.specs_en || "";
      $("#eqSpecsAr").value = it.specs_ar || "";
      $("#eqShowPrice").checked = !!it.show_price;
      $("#eqReqPermit").checked = !!it.requires_permit;
      $("#eqReqOperator").checked = !!it.requires_operator;
      if ($("#submitNewEq")) $("#submitNewEq").textContent = "Save equipment changes";
      $("#newEqPanel")?.classList.remove("hidden");
      $("#newEqPanel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    })
  );
}

$("#toggleNewEqBtn")?.addEventListener("click", () => {
  state.editingEqId = null;
  $("#newEqForm")?.reset();
  if ($("#submitNewEq")) $("#submitNewEq").textContent = "Save equipment item";
  $("#newEqPanel")?.classList.toggle("hidden");
});
$("#closeNewEq")?.addEventListener("click", () => {
  state.editingEqId = null;
  $("#newEqPanel")?.classList.add("hidden");
});
$("#refreshEquipment")?.addEventListener("click", loadEquipmentDesk);
$("#searchEquipment")?.addEventListener("input", renderEquipmentTable);
$("#eqCategoryFilter")?.addEventListener("change", renderEquipmentTable);

$("#newEqForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitNewEq");
  btn.disabled = true;
  try {
    const rateMinor = Math.round((parseFloat($("#eqRate").value) || 0) * 100);
    const payload = {
      name_en: $("#eqNameEn").value.trim(),
      name_ar: $("#eqNameAr").value.trim(),
      sku: $("#eqSku").value.trim(),
      category: $("#eqCategory").value,
      brand: $("#eqBrand").value.trim(),
      availability_status: $("#eqStatus").value,
      quantity_total: parseInt($("#eqQtyTotal").value, 10) || 1,
      quantity_available: parseInt($("#eqQtyAvail").value, 10) || 0,
      daily_rate_minor: rateMinor,
      operator_rate_minor: Math.round((parseFloat($("#eqOpRate")?.value) || 0) * 100),
      currency: $("#eqCurrency").value || "USD",
      specs_en: $("#eqSpecsEn").value.trim(),
      specs_ar: $("#eqSpecsAr").value.trim(),
      show_price: $("#eqShowPrice").checked,
      requires_permit: $("#eqReqPermit").checked,
      requires_operator: $("#eqReqOperator").checked,
    };
    const editId = state.editingEqId;
    const out = editId
      ? await api(`/admin-api/equipment/${editId}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await api("/admin-api/equipment", { method: "POST", body: JSON.stringify(payload) });
    const targetId = editId || out.id;
    const photoFile = $("#eqPhotoFile")?.files?.[0];
    if (photoFile && targetId) {
      try {
        await uploadCatalogPhoto("equipment", targetId, photoFile);
        notify(editId ? "Equipment updated + photo uploaded!" : `Added ${out.sku} + photo uploaded to Google Drive!`);
      } catch (pErr) {
        notify(`${editId ? "Updated" : "Added"}, but photo upload failed: ${pErr.message}`, true);
      }
    } else {
      notify(editId ? "Equipment item updated & synced live!" : `Added ${out.sku} to live equipment catalog!`);
    }
    state.editingEqId = null;
    if ($("#submitNewEq")) $("#submitNewEq").textContent = "Save equipment item";
    $("#newEqForm").reset();
    $("#newEqPanel").classList.add("hidden");
    await loadEquipmentDesk();
  } catch (err) {
    notify(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

/* ================= MOBILITY VEHICLE FLEET ================= */
const VEH_CAT_LABELS = {
  sedan: "Executive Sedans",
  suv: "City & Highway SUVs",
  expedition_4x4: "Expedition 4×4",
  van_minibus: "Vans & Minibuses",
  utility_support: "Utility & Support",
};
const VEH_STATUS_LIST = [
  ["available", "Available"],
  ["limited", "Limited"],
  ["on_trip", "On trip"],
  ["maintenance", "Maintenance"],
];

async function loadFleetDesk() {
  try {
    const res = await api("/admin-api/vehicles");
    state.fleet = res.items || [];
    const cnt = $("#fleetCount");
    if (cnt) cnt.textContent = String(state.fleet.length);
    renderFleetTable();
  } catch (err) {
    notify(err.message, true);
  }
}

function renderFleetTable() {
  const wrap = $("#fleetTable");
  if (!wrap) return;
  const q = ($("#searchFleet")?.value || "").trim().toLowerCase();
  const cat = $("#fleetCategoryFilter")?.value || "";
  const rows = (state.fleet || []).filter((it) => {
    if (cat && it.category !== cat) return false;
    if (q) {
      const hay = `${it.sku} ${it.name_en} ${it.name_ar} ${it.brand} ${it.drivetrain} ${it.specs_en} ${it.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!rows.length) {
    wrap.innerHTML = '<div class="empty">No vehicles match the current filter.</div>';
    return;
  }

  wrap.innerHTML = `<table><thead><tr><th>SKU &amp; Vehicle</th><th>Category</th><th>Stock</th><th>Live Status</th><th>Self-Drive</th><th>Daily Rate</th><th>Visible</th><th>Actions</th></tr></thead><tbody>${rows
    .map((it) => {
      const rateVal = (Number(it.daily_rate_minor || 0) / 100).toFixed(2);
      return `<tr>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            ${it.image_url ? `<img src="${esc(it.image_url)}" alt="" style="width:42px;height:30px;object-fit:cover;border-radius:4px;border:1px solid #d7e1dc;flex-shrink:0">` : ""}
            <div>
              <strong>${esc(it.sku)}</strong> · <span class="customer">${esc(it.name_en)}</span>
              <span class="subline">${esc(it.brand || "")} · ${it.seats} seats · ${esc(it.transmission)} · ${esc(it.drivetrain)}</span>
            </div>
          </div>
        </td>
        <td>${esc(VEH_CAT_LABELS[it.category] || it.category)}</td>
        <td>
          <div style="display:flex;align-items:center;gap:4px">
            <input type="number" min="0" max="99" value="${it.quantity_available}" data-veh-avail="${esc(it.id)}" style="width:54px;padding:4px 6px;border:1px solid #cbd5d0"/>
            <span class="subline" style="display:inline">/ ${it.quantity_total}</span>
          </div>
        </td>
        <td>
          <select class="inline-select" data-veh-status="${esc(it.id)}">
            ${VEH_STATUS_LIST.map(([v, lbl]) => `<option value="${v}" ${it.availability_status === v ? "selected" : ""}>${lbl}</option>`).join("")}
          </select>
        </td>
        <td>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:11px;cursor:pointer">
            <input type="checkbox" data-veh-sd="${esc(it.id)}" ${it.self_drive_allowed ? "checked" : ""}/> ${it.self_drive_allowed ? "Allowed" : "Driver only"}
          </label>
        </td>
        <td>
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
            <input type="number" step="0.01" min="0" value="${rateVal}" data-veh-rate="${esc(it.id)}" style="width:78px;padding:4px 6px;border:1px solid #cbd5d0"/>
            <span class="subline" style="display:inline">${esc(it.currency || "USD")}</span>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;cursor:pointer">
              <input type="checkbox" data-veh-showprice="${esc(it.id)}" ${it.show_price ? "checked" : ""}/> Show
            </label>
          </div>
        </td>
        <td>
          <button class="text-btn" data-veh-pub="${esc(it.id)}" data-veh-pubval="${it.is_published ? "1" : "0"}" type="button">
            <span class="badge ${it.is_published ? "accepted" : "closed"}">${it.is_published ? "Published" : "Hidden"}</span>
          </button>
        </td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <button class="text-btn" data-veh-edit="${esc(it.id)}" type="button">Edit</button>
            <button class="text-btn" data-veh-photo="${esc(it.id)}" type="button">${it.image_url ? "Replace photo" : "Photo ↑"}</button>
            <button class="text-btn" style="color:#a13524" data-veh-del="${esc(it.id)}" data-veh-name="${esc(it.name_en)}" type="button">Delete</button>
          </div>
        </td>
      </tr>`;
    })
    .join("")}</tbody></table>`;

  const patchVeh = async (id, payload, msg) => {
    try {
      await api(`/admin-api/vehicles/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
      notify(msg || "Vehicle updated & synced live.");
      await loadFleetDesk();
    } catch (err) {
      notify(err.message, true);
    }
  };

  wrap.querySelectorAll("[data-veh-status]").forEach((sel) =>
    sel.addEventListener("change", () => patchVeh(sel.dataset.vehStatus, { availability_status: sel.value }, "Vehicle availability synced to /mobility!"))
  );
  wrap.querySelectorAll("[data-veh-avail]").forEach((inp) =>
    inp.addEventListener("change", () => patchVeh(inp.dataset.vehAvail, { quantity_available: parseInt(inp.value, 10) || 0 }, "Available units updated!"))
  );
  wrap.querySelectorAll("[data-veh-sd]").forEach((cb) =>
    cb.addEventListener("change", () => patchVeh(cb.dataset.vehSd, { self_drive_allowed: cb.checked }, cb.checked ? "Self-drive enabled for coastal zones." : "Set to SABIL Driver required."))
  );
  wrap.querySelectorAll("[data-veh-rate]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const minor = Math.round((parseFloat(inp.value) || 0) * 100);
      patchVeh(inp.dataset.vehRate, { daily_rate_minor: minor }, "Daily rate saved!");
    })
  );
  wrap.querySelectorAll("[data-veh-showprice]").forEach((cb) =>
    cb.addEventListener("change", () => patchVeh(cb.dataset.vehShowprice, { show_price: cb.checked }, cb.checked ? "Daily rate visible publicly." : "Switched to Quote on request."))
  );
  wrap.querySelectorAll("[data-veh-pub]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const next = btn.dataset.vehPubval !== "1";
      patchVeh(btn.dataset.vehPub, { is_published: next }, next ? "Published on /mobility." : "Hidden from public fleet.");
    })
  );
  wrap.querySelectorAll("[data-veh-photo]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
      inp.onchange = async () => {
        const f = inp.files?.[0];
        if (!f) return;
        btn.disabled = true;
        btn.textContent = "Uploading…";
        try {
          await uploadCatalogPhoto("vehicle", btn.dataset.vehPhoto, f);
          notify("Vehicle photo uploaded to Google Drive & synced live!");
          await loadFleetDesk();
        } catch (err) {
          notify(err.message, true);
          btn.disabled = false;
          btn.textContent = "Photo ↑";
        }
      };
      inp.click();
    })
  );
  wrap.querySelectorAll("[data-veh-del]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      if (!(await adminConfirm("Delete Vehicle", `Delete "${btn.dataset.vehName}" permanently from fleet?`, { confirmText: "Delete vehicle", danger: true }))) return;
      try {
        await api(`/admin-api/vehicles/${btn.dataset.vehDel}`, { method: "DELETE" });
        notify("Vehicle deleted.");
        await loadFleetDesk();
      } catch (err) {
        notify(err.message, true);
      }
    })
  );
  wrap.querySelectorAll("[data-veh-edit]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const it = (state.fleet || []).find((x) => x.id === btn.dataset.vehEdit);
      if (!it) return;
      state.editingVehId = it.id;
      $("#vehNameEn").value = it.name_en || "";
      $("#vehNameAr").value = it.name_ar || "";
      $("#vehSku").value = it.sku || "";
      $("#vehCategory").value = it.category || "suv";
      $("#vehBrand").value = it.brand || "";
      $("#vehSeats").value = it.seats ?? 5;
      $("#vehTrans").value = it.transmission || "Automatic";
      $("#vehDrive").value = it.drivetrain || "4x4";
      $("#vehStatus").value = it.availability_status || "available";
      $("#vehQtyTotal").value = it.quantity_total ?? 1;
      $("#vehQtyAvail").value = it.quantity_available ?? 1;
      $("#vehRate").value = it.daily_rate_minor ? (Number(it.daily_rate_minor) / 100).toFixed(2) : "";
      if ($("#vehDriverRate")) $("#vehDriverRate").value = it.driver_rate_minor ? (Number(it.driver_rate_minor) / 100).toFixed(2) : "0";
      $("#vehCurrency").value = it.currency || "USD";
      $("#vehSpecsEn").value = it.specs_en || "";
      $("#vehSpecsAr").value = it.specs_ar || "";
      $("#vehShowPrice").checked = !!it.show_price;
      $("#vehSelfDrive").checked = !!it.self_drive_allowed;
      if ($("#submitNewVeh")) $("#submitNewVeh").textContent = "Save vehicle changes";
      $("#newVehPanel")?.classList.remove("hidden");
      $("#newVehPanel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    })
  );
}

$("#toggleNewVehBtn")?.addEventListener("click", () => {
  state.editingVehId = null;
  $("#newVehForm")?.reset();
  if ($("#submitNewVeh")) $("#submitNewVeh").textContent = "Save vehicle";
  $("#newVehPanel")?.classList.toggle("hidden");
});
$("#closeNewVeh")?.addEventListener("click", () => {
  state.editingVehId = null;
  $("#newVehPanel")?.classList.add("hidden");
});
$("#refreshFleet")?.addEventListener("click", loadFleetDesk);
$("#searchFleet")?.addEventListener("input", renderFleetTable);
$("#fleetCategoryFilter")?.addEventListener("change", renderFleetTable);

$("#newVehForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitNewVeh");
  btn.disabled = true;
  try {
    const rateMinor = Math.round((parseFloat($("#vehRate").value) || 0) * 100);
    const payload = {
      name_en: $("#vehNameEn").value.trim(),
      name_ar: $("#vehNameAr").value.trim(),
      sku: $("#vehSku").value.trim(),
      category: $("#vehCategory").value,
      brand: $("#vehBrand").value.trim(),
      seats: parseInt($("#vehSeats").value, 10) || 5,
      transmission: $("#vehTrans").value,
      drivetrain: $("#vehDrive").value.trim() || "4x4",
      availability_status: $("#vehStatus").value,
      quantity_total: parseInt($("#vehQtyTotal").value, 10) || 1,
      quantity_available: parseInt($("#vehQtyAvail").value, 10) || 0,
      daily_rate_minor: rateMinor,
      driver_rate_minor: Math.round((parseFloat($("#vehDriverRate")?.value) || 0) * 100),
      currency: $("#vehCurrency").value || "USD",
      specs_en: $("#vehSpecsEn").value.trim(),
      specs_ar: $("#vehSpecsAr").value.trim(),
      show_price: $("#vehShowPrice").checked,
      self_drive_allowed: $("#vehSelfDrive").checked,
    };
    const editId = state.editingVehId;
    const out = editId
      ? await api(`/admin-api/vehicles/${editId}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await api("/admin-api/vehicles", { method: "POST", body: JSON.stringify(payload) });
    const targetId = editId || out.id;
    const photoFile = $("#vehPhotoFile")?.files?.[0];
    if (photoFile && targetId) {
      try {
        await uploadCatalogPhoto("vehicle", targetId, photoFile);
        notify(editId ? "Vehicle updated + photo uploaded!" : `Added ${out.sku} + photo uploaded to Google Drive!`);
      } catch (pErr) {
        notify(`${editId ? "Updated" : "Added"}, but photo upload failed: ${pErr.message}`, true);
      }
    } else {
      notify(editId ? "Vehicle updated & synced live!" : `Added ${out.sku} to live Mobility fleet!`);
    }
    state.editingVehId = null;
    if ($("#submitNewVeh")) $("#submitNewVeh").textContent = "Save vehicle";
    $("#newVehForm").reset();
    $("#newVehPanel").classList.add("hidden");
    await loadFleetDesk();
  } catch (err) {
    notify(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

/* ================= AVAILABILITY CALENDAR & DOUBLE-BOOKING GUARD ================= */
const calState = {
  month: new Date().toISOString().slice(0, 7),
  typeFilter: "all",
  search: "",
  data: null,
};
const RES_STATUS_OPTS = ["tentative", "confirmed", "active", "completed", "cancelled"];

function shiftMonth(ym, delta) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function populateResResources(preId = "") {
  const type = $("#resType")?.value || "vehicle";
  const sel = $("#resResourceId");
  const qtyInp = $("#resQty");
  if (!sel || !calState.data) return;
  const list =
    type === "vehicle"
      ? (calState.data.vehicles || []).map((v) => ({ id: v.id, label: `${v.sku} · ${v.name_en} (${v.quantity_total} total)` }))
      : type === "equipment"
      ? (calState.data.equipment || []).map((e) => ({ id: e.id, label: `${e.sku} · ${e.name_en} (${e.quantity_total} total)` }))
      : (calState.data.staff || []).map((s) => ({ id: s.id, label: `${s.full_name} (${ROLE_LABELS[s.role] || s.role})` }));
  sel.innerHTML =
    '<option value="">Select resource…</option>' +
    list.map((r) => `<option value="${esc(r.id)}">${esc(r.label)}</option>`).join("");
  if (preId) sel.value = preId;
  if (qtyInp) {
    if (type === "staff") {
      qtyInp.value = "1";
      qtyInp.disabled = true;
    } else {
      qtyInp.disabled = false;
    }
  }
}

function populateResBookings() {
  const sel = $("#resBookingId");
  if (!sel || !calState.data) return;
  const bks = calState.data.bookings || [];
  sel.innerHTML =
    '<option value="">None</option>' +
    bks
      .map(
        (b) =>
          `<option value="${esc(b.id)}">${esc(b.booking_number)} — ${esc(b.full_name || "")}${b.start_date ? " (" + esc(b.start_date) + ")" : ""}</option>`
      )
      .join("");
}

let resCheckSeq = 0;
async function runLiveConflictCheck() {
  const banner = $("#resCheckBanner");
  if (!banner) return;
  const rt = $("#resType")?.value;
  const rid = $("#resResourceId")?.value;
  const sd = $("#resStartDate")?.value;
  const ed = $("#resEndDate")?.value || sd;
  const qty = Math.max(1, parseInt($("#resQty")?.value, 10) || 1);
  if (!rt || !rid || !sd) {
    banner.className = "cal-check-banner";
    banner.textContent = "Select a resource and dates to check real-time availability and conflicts.";
    return;
  }
  if (ed < sd) {
    banner.className = "cal-check-banner warn";
    banner.textContent = "End date cannot be earlier than start date.";
    return;
  }
  const seq = ++resCheckSeq;
  banner.className = "cal-check-banner";
  banner.textContent = "Checking live schedule capacity…";
  try {
    const out = await api("/admin-api/schedule/check", {
      method: "POST",
      body: JSON.stringify({ resource_type: rt, resource_id: rid, start_date: sd, end_date: ed, quantity: qty }),
    });
    if (seq !== resCheckSeq) return;
    if (!out.hasConflict) {
      banner.className = "cal-check-banner ok";
      banner.innerHTML = `<strong>✓ Available:</strong> ${esc(out.resourceName)} has <strong>${out.remainingQty} of ${out.totalCapacity}</strong> free between <strong>${esc(sd)}</strong> and <strong>${esc(ed)}</strong>.`;
    } else {
      const listHtml = (out.conflicts || [])
        .slice(0, 4)
        .map((c) => `<li><strong>${esc(c.title)}</strong> (${esc(c.start_date)} → ${esc(c.end_date)}, qty ${c.quantity})</li>`)
        .join("");
      banner.className = "cal-check-banner warn";
      banner.innerHTML = `<strong>⚠ Double-Booking Conflict:</strong> ${esc(out.resourceName)} has only <strong>${out.remainingQty} of ${out.totalCapacity}</strong> available (requesting ${qty}).${listHtml ? `<ul style="margin:5px 0 0 18px;padding:0">${listHtml}</ul>` : ""}`;
    }
  } catch (err) {
    if (seq !== resCheckSeq) return;
    banner.className = "cal-check-banner warn";
    banner.textContent = err.message;
  }
}

async function loadScheduleView(monthStr = calState.month) {
  calState.month = monthStr || new Date().toISOString().slice(0, 7);
  if ($("#calMonthInput")) $("#calMonthInput").value = calState.month;
  try {
    const d = await api(`/admin-api/schedule?month=${encodeURIComponent(calState.month)}`);
    calState.data = d;
    const activeRes = (d.reservations || []).filter((r) => ["tentative", "confirmed", "active"].includes(r.status));
    if ($("#scheduleActiveCount")) $("#scheduleActiveCount").textContent = String(activeRes.length);
    populateResResources($("#resResourceId")?.value || "");
    populateResBookings();
    renderScheduleCalendar();
    renderScheduleTable();
  } catch (err) {
    notify(err.message, true);
  }
}

function renderScheduleCalendar() {
  const wrap = $("#calGridWrap");
  const kpi = $("#calKpiStrip");
  const d = calState.data;
  if (!wrap || !d) return;

  const [yy, mm] = d.month.split("-").map(Number);
  const dim = d.daysInMonth || 30;
  const todayIso = new Date().toISOString().slice(0, 10);
  const q = (calState.search || "").trim().toLowerCase();
  const tf = calState.typeFilter || "all";

  // Normalize all active/non-cancelled events by resource key
  const byKey = new Map();
  const addEv = (type, resId, ev) => {
    const k = `${type}:${resId}`;
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k).push(ev);
  };
  for (const r of d.reservations || []) {
    if (r.status === "cancelled") continue;
    addEv(r.resource_type, r.resource_id, {
      id: r.id,
      source: "reservation",
      title: r.title,
      customer: r.customer_name || r.booking_number || "",
      start: r.start_date,
      end: r.end_date,
      qty: Math.max(1, Number(r.quantity) || 1),
      status: r.status,
    });
  }
  for (const a of d.assignments || []) {
    if (a.status === "cancelled" || !a.start_date) continue;
    addEv("staff", a.staff_id, {
      id: a.id,
      source: "assignment",
      title: `${a.assignment_number} · ${a.title}`,
      customer: a.guest_name || "",
      start: a.start_date,
      end: a.end_date || a.start_date,
      qty: 1,
      status: a.status,
    });
  }

  const groups = [
    {
      type: "vehicle",
      label: "Vehicles (Mobility Fleet)",
      rows: (d.vehicles || []).map((v) => ({ id: v.id, name: v.name_en, meta: v.sku, cap: Math.max(1, Number(v.quantity_total) || 1), status: v.availability_status })),
    },
    {
      type: "equipment",
      label: "Media & Production Equipment",
      rows: (d.equipment || []).map((e) => ({ id: e.id, name: e.name_en, meta: e.sku, cap: Math.max(1, Number(e.quantity_total) || 1), status: e.availability_status })),
    },
    {
      type: "staff",
      label: "SABIL Team & Field Staff",
      rows: (d.staff || []).map((s) => ({ id: s.id, name: s.full_name, meta: ROLE_LABELS[s.role] || s.role, cap: 1, status: s.availability })),
    },
  ].filter((g) => tf === "all" || g.type === tf);

  let conflictDays = 0;
  const activeResCount = (d.reservations || []).filter((r) => r.status !== "cancelled").length;
  const staffJobCount = (d.assignments || []).length;
  const dayDates = [];
  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  for (let day = 1; day <= dim; day++) {
    const iso = `${d.month}-${String(day).padStart(2, "0")}`;
    const dow = new Date(Date.UTC(yy, mm - 1, day)).getUTCDay();
    dayDates.push({ day, iso, dow, isWknd: dow === 5 || dow === 6, isToday: iso === todayIso });
  }

  let bodyHtml = "";
  let visibleRowCount = 0;

  for (const g of groups) {
    const filtered = g.rows.filter((r) => !q || `${r.name} ${r.meta}`.toLowerCase().includes(q));
    if (!filtered.length) continue;
    bodyHtml += `<tr class="cal-group-row"><td colspan="${dim + 1}">${esc(g.label)} (${filtered.length})</td></tr>`;
    for (const r of filtered) {
      visibleRowCount++;
      const evs = byKey.get(`${g.type}:${r.id}`) || [];
      let cells = "";
      for (const dt of dayDates) {
        const hits = evs.filter((ev) => ev.start <= dt.iso && ev.end >= dt.iso);
        const totalQty = hits.reduce((acc, h) => acc + h.qty, 0);
        const isOver = totalQty > r.cap;
        if (isOver) conflictDays++;
        const cellCls = `cal-day-cell${dt.isToday ? " is-today" : dt.isWknd ? " is-wknd" : ""}`;
        if (!hits.length) {
          cells += `<td class="${cellCls}" data-cal-cell="${esc(g.type)}" data-cal-res="${esc(r.id)}" data-cal-date="${dt.iso}" title="Click to reserve ${esc(r.name)} on ${dt.iso}"></td>`;
        } else {
          const first = hits[0];
          const barCls = isOver ? "conflict" : first.status;
          const labelTxt = isOver ? `⚠ ${totalQty}/${r.cap}` : hits.length > 1 ? `${totalQty}/${r.cap}` : first.start === dt.iso ? first.title.slice(0, 8) : totalQty > 1 ? `×${totalQty}` : "●";
          const tip = hits.map((h) => `${h.title} (${h.start}→${h.end}, qty ${h.qty}, ${h.status})`).join(" | ");
          cells += `<td class="${cellCls}" data-cal-cell="${esc(g.type)}" data-cal-res="${esc(r.id)}" data-cal-date="${dt.iso}" title="${esc(tip)}"><span class="cal-bar ${esc(barCls)}">${esc(labelTxt)}</span></td>`;
        }
      }
      bodyHtml += `<tr>
        <td class="cal-res-cell">
          <span class="cal-res-name" title="${esc(r.name)}">${esc(r.name)}</span>
          <span class="cal-res-meta"><span>${esc(r.meta)}</span><span>·</span><span>Cap: ${r.cap}</span></span>
        </td>
        ${cells}
      </tr>`;
    }
  }

  if (kpi) {
    kpi.innerHTML = `
      <span class="gps-kpi">Reservations (${esc(d.month)}): <strong>${activeResCount}</strong></span>
      <span class="gps-kpi">Dispatched Staff Jobs: <strong>${staffJobCount}</strong></span>
      <span class="gps-kpi">Fleet / Gear / Staff: <strong>${(d.vehicles || []).length} / ${(d.equipment || []).length} / ${(d.staff || []).length}</strong></span>
      <span class="gps-kpi" style="${conflictDays ? "border-color:#e2a29b;background:#fdf0ee;color:#8c261d" : ""}">Overbooked Cells: <strong>${conflictDays}</strong></span>`;
  }

  if (!visibleRowCount) {
    wrap.innerHTML = '<div class="empty">No resources match the current filter.</div>';
    return;
  }

  const headDays = dayDates
    .map(
      (dt) =>
        `<th class="cal-day-head${dt.isToday ? " is-today" : dt.isWknd ? " is-wknd" : ""}" title="${dt.iso}">${dt.day}<br><span style="font-weight:500;font-size:9px;opacity:.78">${dayNames[dt.dow]}</span></th>`
    )
    .join("");

  wrap.innerHTML = `<table class="cal-table"><thead><tr><th class="cal-res-col">Resource · Capacity</th>${headDays}</tr></thead><tbody>${bodyHtml}</tbody></table>`;

  wrap.querySelectorAll("[data-cal-cell]").forEach((td) =>
    td.addEventListener("click", () => {
      $("#newResPanel")?.classList.remove("hidden");
      if ($("#resType")) $("#resType").value = td.dataset.calCell;
      populateResResources(td.dataset.calRes);
      if ($("#resStartDate")) $("#resStartDate").value = td.dataset.calDate;
      if ($("#resEndDate")) $("#resEndDate").value = td.dataset.calDate;
      runLiveConflictCheck();
      $("#newResPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    })
  );
}

function renderScheduleTable() {
  const wrap = $("#calResTable");
  const d = calState.data;
  if (!wrap || !d) return;
  const rows = d.reservations || [];
  if (!rows.length) {
    wrap.innerHTML = `<div class="empty">No resource reservations logged for ${esc(d.month)}. Click any calendar day cell or <strong>+ Reserve resource</strong> to lock a vehicle, gear kit, or staff member.</div>`;
    return;
  }
  const nameLookup = {};
  for (const v of d.vehicles || []) nameLookup[`vehicle:${v.id}`] = `${v.sku} · ${v.name_en}`;
  for (const e of d.equipment || []) nameLookup[`equipment:${e.id}`] = `${e.sku} · ${e.name_en}`;
  for (const s of d.staff || []) nameLookup[`staff:${s.id}`] = `${s.full_name} (${ROLE_LABELS[s.role] || s.role})`;

  wrap.innerHTML = `<table><thead><tr><th>Resource</th><th>Trip / Mission</th><th>Dates</th><th>Qty</th><th>Status</th><th>Actions</th></tr></thead><tbody>${rows
    .map(
      (r) => `<tr>
        <td><span class="customer">${esc(nameLookup[`${r.resource_type}:${r.resource_id}`] || r.resource_id)}</span><span class="subline">${esc(r.resource_type.toUpperCase())}</span></td>
        <td><strong>${esc(r.title)}</strong><span class="subline">${esc([r.customer_name, r.booking_number, r.notes].filter(Boolean).join(" · ") || "—")}</span></td>
        <td>${esc(r.start_date)} → ${esc(r.end_date)}</td>
        <td><strong>×${r.quantity || 1}</strong></td>
        <td><span class="status ${esc(r.status)}">${esc(statusLabel(r.status))}</span></td>
        <td><div class="inline-status-cell">
          <select class="inline-select" data-resv-status="${esc(r.id)}">${RES_STATUS_OPTS.map(
        (s) => `<option value="${s}" ${r.status === s ? "selected" : ""}>${statusLabel(s)}</option>`
      ).join("")}</select>
          <button class="btn secondary sm" data-save-resv="${esc(r.id)}" type="button">Save</button>
          <button class="text-btn" style="color:#a13524" data-del-resv="${esc(r.id)}" data-del-title="${esc(r.title)}" type="button">Delete</button>
        </div></td>
      </tr>`
    )
    .join("")}</tbody></table>`;

  wrap.querySelectorAll("[data-save-resv]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const id = btn.dataset.saveResv;
      const status = $(`[data-resv-status="${CSS.escape(id)}"]`)?.value;
      btn.disabled = true;
      try {
        try {
          await api(`/admin-api/schedule/reservations/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
        } catch (err) {
          if (err.status === 409 && err.data?.code === "RESOURCE_CONFLICT") {
            const ok = await adminConfirm("Override Capacity Conflict", err.message + " Save anyway?", { confirmText: "Override & save", danger: true });
            if (!ok) return;
            await api(`/admin-api/schedule/reservations/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status, force_override: true }) });
          } else {
            throw err;
          }
        }
        notify("Reservation updated.");
        await loadScheduleView(calState.month);
      } catch (err) {
        notify(err.message, true);
      } finally {
        btn.disabled = false;
      }
    })
  );

  wrap.querySelectorAll("[data-del-resv]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      if (!(await adminConfirm("Delete Reservation", `Remove "${btn.dataset.delTitle}" from the schedule?`, { confirmText: "Delete", danger: true }))) return;
      try {
        await api(`/admin-api/schedule/reservations/${encodeURIComponent(btn.dataset.delResv)}`, { method: "DELETE" });
        notify("Reservation removed.");
        await loadScheduleView(calState.month);
      } catch (err) {
        notify(err.message, true);
      }
    })
  );
}

$("#toggleNewResBtn")?.addEventListener("click", () => {
  const panel = $("#newResPanel");
  panel?.classList.toggle("hidden");
  if (panel && !panel.classList.contains("hidden")) {
    populateResResources();
    populateResBookings();
    const today = new Date().toISOString().slice(0, 10);
    if (!$("#resStartDate").value) $("#resStartDate").value = today;
    if (!$("#resEndDate").value) $("#resEndDate").value = today;
    runLiveConflictCheck();
  }
});
$("#closeNewRes")?.addEventListener("click", () => $("#newResPanel")?.classList.add("hidden"));
$("#refreshSchedule")?.addEventListener("click", () => loadScheduleView(calState.month));
$("#calPrevMonth")?.addEventListener("click", () => loadScheduleView(shiftMonth(calState.month, -1)));
$("#calNextMonth")?.addEventListener("click", () => loadScheduleView(shiftMonth(calState.month, 1)));
$("#calTodayMonth")?.addEventListener("click", () => loadScheduleView(new Date().toISOString().slice(0, 7)));
$("#calMonthInput")?.addEventListener("change", (e) => {
  if (/^\d{4}-\d{2}$/.test(e.target.value)) loadScheduleView(e.target.value);
});
$$("#calTypeFilters [data-cal-type]").forEach((btn) =>
  btn.addEventListener("click", () => {
    calState.typeFilter = btn.dataset.calType;
    $$("#calTypeFilters [data-cal-type]").forEach((b) => b.classList.toggle("active", b === btn));
    renderScheduleCalendar();
  })
);
$("#calSearch")?.addEventListener("input", (e) => {
  calState.search = e.target.value || "";
  renderScheduleCalendar();
});
$("#resType")?.addEventListener("change", () => {
  populateResResources();
  runLiveConflictCheck();
});
["#resResourceId", "#resStartDate", "#resEndDate", "#resQty"].forEach((s) =>
  $(s)?.addEventListener("change", () => {
    if (s === "#resStartDate" && $("#resStartDate").value && (!$("#resEndDate").value || $("#resEndDate").value < $("#resStartDate").value)) {
      $("#resEndDate").value = $("#resStartDate").value;
    }
    runLiveConflictCheck();
  })
);
$("#resBookingId")?.addEventListener("change", (e) => {
  const bk = (calState.data?.bookings || []).find((b) => b.id === e.target.value);
  if (!bk) return;
  if (!$("#resTitle").value) $("#resTitle").value = `${bk.booking_number} — ${BOOKING_TYPE_LABELS[bk.booking_type] || bk.booking_type}`;
  if (!$("#resCustomer").value && bk.full_name) $("#resCustomer").value = bk.full_name;
  if (bk.start_date) $("#resStartDate").value = bk.start_date;
  if (bk.end_date || bk.start_date) $("#resEndDate").value = bk.end_date || bk.start_date;
  runLiveConflictCheck();
});
$("#newResForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitNewRes");
  btn.disabled = true;
  const payload = {
    resource_type: $("#resType").value,
    resource_id: $("#resResourceId").value,
    start_date: $("#resStartDate").value,
    end_date: $("#resEndDate").value || $("#resStartDate").value,
    quantity: Math.max(1, parseInt($("#resQty").value, 10) || 1),
    status: $("#resStatus").value,
    title: $("#resTitle").value.trim(),
    customer_name: $("#resCustomer").value.trim(),
    booking_id: $("#resBookingId").value || null,
    notes: $("#resNotes").value.trim(),
  };
  try {
    let out;
    try {
      out = await api("/admin-api/schedule/reservations", { method: "POST", body: JSON.stringify(payload) });
    } catch (err) {
      if (err.status === 409 && err.data?.code === "RESOURCE_CONFLICT") {
        const proceed = await adminConfirm("Double-Booking Warning", err.message + " Do you want to override capacity and reserve anyway?", { confirmText: "Override & reserve", danger: true });
        if (!proceed) return;
        out = await api("/admin-api/schedule/reservations", { method: "POST", body: JSON.stringify({ ...payload, force_override: true }) });
      } else {
        throw err;
      }
    }
    notify(`Reserved ${out.resourceName} (${payload.start_date} → ${payload.end_date})!`);
    $("#newResForm").reset();
    $("#newResPanel").classList.add("hidden");
    await loadScheduleView(payload.start_date.slice(0, 7));
  } catch (err) {
    notify(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

/* ================= FINANCIAL & OPERATIONS ANALYTICS + CSV EXPORT ================= */
const anState = { range: "all", data: null };

async function downloadCsvExport(dataset, range = anState.range) {
  try {
    notify(`Preparing ${dataset} CSV export…`);
    const r = await fetch(
      `${API}/admin-api/export.csv?dataset=${encodeURIComponent(dataset)}&range=${encodeURIComponent(range)}`,
      { method: "GET", credentials: "include" }
    );
    if (!r.ok) {
      const errData = await r.json().catch(() => ({ error: "CSV export failed." }));
      throw new Error(errData.error || "CSV export failed.");
    }
    const blob = await r.blob();
    const stamp = new Date().toISOString().slice(0, 10);
    const filename = `sabil-${dataset}-${stamp}.csv`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    notify(`Downloaded ${filename} (Excel-ready UTF-8).`);
  } catch (err) {
    notify(err.message, true);
  }
}

async function loadAnalyticsView(range = anState.range) {
  anState.range = range || "all";
  $$("#anRangePills [data-an-range]").forEach((b) => b.classList.toggle("active", b.dataset.anRange === anState.range));
  try {
    const d = await api(`/admin-api/analytics?range=${encodeURIComponent(anState.range)}`);
    anState.data = d;
    renderAnalyticsDashboard(d);
  } catch (err) {
    notify(err.message, true);
  }
}

function renderAnalyticsDashboard(d) {
  const curGrid = $("#anCurrencyGrid");
  const opsStrip = $("#anOpsStrip");
  const funnelBox = $("#anFunnelBox");
  const monthlyBox = $("#anMonthlyChart");
  const divBox = $("#anDivisionsTable");
  const evBox = $("#anEvisaBox");

  if (curGrid) {
    const curs = d.currencies && d.currencies.length ? d.currencies : [{ currency: "LYD", verified_minor: 0, pending_minor: 0, verified_count: 0, booked_minor: 0, booked_count: 0, quoted_minor: 0, accepted_minor: 0 }];
    curGrid.innerHTML = curs
      .map(
        (c) => `<article class="an-cur-card">
          <div class="an-cur-head"><span>VERIFIED REVENUE</span><span>${esc(c.currency)}</span></div>
          <div class="an-cur-val">${esc(fmtMoney(c.verified_minor, c.currency))}</div>
          <small style="color:var(--muted)">${c.verified_count || 0} verified receipt(s)</small>
          <div class="an-cur-sub">
            <div>Pending slips<strong>${esc(fmtMoney(c.pending_minor, c.currency))}</strong></div>
            <div>Booked value<strong>${esc(fmtMoney(c.booked_minor, c.currency))}</strong></div>
            <div>Quoted pipeline<strong>${esc(fmtMoney(c.quoted_minor, c.currency))}</strong></div>
            <div>Active bookings<strong>${c.booked_count || 0}</strong></div>
          </div>
        </article>`
      )
      .join("");
  }

  if (opsStrip) {
    const o = d.ops || {};
    opsStrip.innerHTML = `
      <span class="gps-kpi">Active Staff: <strong>${o.active_staff || 0}</strong></span>
      <span class="gps-kpi">Active Dispatches: <strong>${o.active_jobs || 0}</strong></span>
      <span class="gps-kpi">Completed Dispatches: <strong>${o.completed_jobs || 0}</strong></span>
      <span class="gps-kpi">Locked Resource Reservations: <strong>${o.active_reservations || 0}</strong></span>
      <span class="gps-kpi">Live Fleet / Gear: <strong>${o.live_vehicles || 0} / ${o.live_equipment || 0}</strong></span>`;
  }

  if (funnelBox) {
    const f = d.funnel || {};
    const base = Math.max(1, Number(f.enquiries || 0));
    const pct = (n) => Math.min(100, Math.round((Number(n || 0) / base) * 100));
    const steps = [
      { label: "Total Enquiries", val: f.enquiries || 0, p: f.enquiries ? 100 : 0, cls: "" },
      { label: "Quotations Issued", val: f.quotations || 0, p: pct(f.quotations), cls: "gold" },
      { label: "Quotations Accepted", val: f.quotes_accepted || 0, p: pct(f.quotes_accepted), cls: "gold" },
      { label: "Confirmed / Active Bookings", val: f.bookings || 0, p: pct(f.bookings), cls: "green" },
      { label: "Verified Payments", val: f.payments_verified || 0, p: pct(f.payments_verified), cls: "green" },
    ];
    funnelBox.innerHTML = steps
      .map(
        (s) => `<div class="an-f-row">
          <div class="an-f-top"><span>${esc(s.label)}</span><strong>${s.val} <span style="font-weight:500;color:var(--muted)">(${s.p}%)</span></strong></div>
          <div class="an-f-track"><div class="an-f-fill ${s.cls}" style="width:${s.p}%"></div></div>
        </div>`
      )
      .join("") + `<p class="muted" style="margin:6px 0 0;font-size:11.5px">Total Customers: <strong>${f.customers || 0}</strong> · Libya eVisa Applications: <strong>${f.evisas || 0}</strong></p>`;
  }

  if (monthlyBox) {
    const mRows = d.monthly || [];
    const maxVal = Math.max(1, ...mRows.flatMap((m) => [m.enquiries || 0, m.bookings || 0, m.evisas || 0]));
    const hPx = (n) => Math.max(n > 0 ? 8 : 3, Math.round((Number(n || 0) / maxVal) * 125));
    monthlyBox.innerHTML = `<div class="an-bars">${mRows
      .map((m) => {
        const revTip = Object.entries(m.revenue || {}).map(([cur, min]) => fmtMoney(min, cur)).join(" + ");
        const tip = `${m.month}: ${m.enquiries} enquiries, ${m.bookings} bookings, ${m.evisas} eVisas${revTip ? " · Revenue: " + revTip : ""}`;
        return `<div class="an-m-col" title="${esc(tip)}">
          <div class="an-m-group">
            <div class="an-m-bar enq" style="height:${hPx(m.enquiries)}px" title="Enquiries: ${m.enquiries}"></div>
            <div class="an-m-bar bk" style="height:${hPx(m.bookings)}px" title="Bookings: ${m.bookings}"></div>
            <div class="an-m-bar ev" style="height:${hPx(m.evisas)}px" title="eVisas: ${m.evisas}"></div>
          </div>
          <span class="an-m-lbl">${esc(m.month.slice(2))}</span>
        </div>`;
      })
      .join("")}</div>`;
  }

  if (divBox) {
    const enqs = d.divisions?.enquiries || [];
    const bks = d.divisions?.bookings || [];
    if (!enqs.length && !bks.length) {
      divBox.innerHTML = '<div class="empty">No division activity in this period yet.</div>';
    } else {
      const merged = new Map();
      for (const e of enqs) merged.set(e.division, { name: e.division, enquiries: e.cnt, bookings: 0, values: [] });
      for (const b of bks) {
        const lbl = BOOKING_TYPE_LABELS[b.division] || b.division;
        if (!merged.has(lbl)) merged.set(lbl, { name: lbl, enquiries: 0, bookings: 0, values: [] });
        const row = merged.get(lbl);
        row.bookings += Number(b.cnt || 0);
        if (b.total_minor) row.values.push(fmtMoney(b.total_minor, b.currency));
      }
      divBox.innerHTML = `<table><thead><tr><th>Division</th><th>Enquiries</th><th>Bookings</th><th>Booked Value</th></tr></thead><tbody>${[...merged.values()]
        .map(
          (r) => `<tr>
            <td><strong>${esc(r.name)}</strong></td>
            <td>${r.enquiries}</td>
            <td>${r.bookings}</td>
            <td>${esc(r.values.join(" · ") || "—")}</td>
          </tr>`
        )
        .join("")}</tbody></table>`;
    }
  }

  if (evBox) {
    const stRows = d.evisa?.byStatus || [];
    const natRows = d.evisa?.topNationalities || [];
    if (!stRows.length) {
      evBox.innerHTML = '<div class="empty">No Libya eVisa applications in this period yet.</div>';
    } else {
      evBox.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">${stRows
          .map((s) => `<span class="status ${esc(s.status)}">${esc(statusLabel(s.status))}: <strong>${s.cnt}</strong></span>`)
          .join("")}</div>
        <p class="eyebrow" style="margin:8px 0 6px">TOP APPLICANT NATIONALITIES</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px">${natRows
          .map((n) => `<span class="gps-kpi">${esc(n.nationality)}: <strong>${n.cnt}</strong></span>`)
          .join("")}</div>`;
    }
  }
}

$$("#anRangePills [data-an-range]").forEach((b) => b.addEventListener("click", () => loadAnalyticsView(b.dataset.anRange)));
$("#refreshAnalytics")?.addEventListener("click", () => loadAnalyticsView(anState.range));
$$("[data-csv-export]").forEach((btn) =>
  btn.addEventListener("click", () => downloadCsvExport(btn.dataset.csvExport, anState.range))
);

initializeAdmin(true);

// ===== STAFF ACTIVITY LOG SHEET =====
let staffLogBound = false;
function staffLogQueryParams() {
  const p = new URLSearchParams();
  const sid = $("#staffLogStaff")?.value || "";
  const act = $("#staffLogAction")?.value || "";
  const q = ($("#staffLogSearch")?.value || "").trim();
  if (sid) p.set("staff_id", sid);
  if (act) p.set("action", act);
  if (q) p.set("q", q);
  return p;
}
async function loadStaffActivityLog() {
  if (!staffLogBound) {
    staffLogBound = true;
    $("#staffLogRefreshBtn")?.addEventListener("click", loadStaffActivityLog);
    $("#staffLogStaff")?.addEventListener("change", loadStaffActivityLog);
    $("#staffLogAction")?.addEventListener("change", loadStaffActivityLog);
    let t;
    $("#staffLogSearch")?.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(loadStaffActivityLog, 250);
    });
    $("#staffLogCsvBtn")?.addEventListener("click", () => {
      const p = staffLogQueryParams();
      p.set("format", "csv");
      window.open(`${API}/admin-api/staff-activity?${p.toString()}`, "_blank", "noopener");
    });
  }
  const tbody = $("#staffLogBody");
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="5" class="muted">Loading activity log…</td></tr>';
  try {
    const p = staffLogQueryParams();
    const out = await api(`/admin-api/staff-activity?${p.toString()}`);
    const sel = $("#staffLogStaff");
    if (sel && Array.isArray(out.staff)) {
      const cur = sel.value;
      sel.innerHTML = '<option value="">All staff members</option>' + out.staff.map((u) => `<option value="${esc(u.id)}">${esc(u.full_name)} (${esc(u.role)})</option>`).join("");
      sel.value = cur;
    }
    const rows = out.items || [];
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="muted">No staff activity recorded yet for these filters.</td></tr>';
      return;
    }
    tbody.innerHTML = rows
      .map(
        (r) => `<tr>
          <td style="white-space:nowrap;font-size:12px" dir="ltr">${esc((r.created_at || "").slice(0, 19).replace("T", " "))}</td>
          <td><strong>${esc(r.staff_name || "Staff")}</strong><br><span class="muted" style="font-size:11px">${esc(r.staff_role || "")}</span></td>
          <td><span class="badge">${esc(String(r.action || "").replace(/_/g, " "))}</span></td>
          <td style="font-size:12px">${esc(r.entity_label || r.entity_type || "—")}</td>
          <td style="font-size:12.5px">${esc(r.summary || "")}</td>
        </tr>`
      )
      .join("");
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:#a84c42">${esc(err.message)}</td></tr>`;
  }
}

// ===== PAYMENT SETTINGS (IBAN, WIRE, CASH & STRIPE STATUS) =====
let paySettingsBound = false;
async function loadPaymentSettings() {
  if (!paySettingsBound) {
    paySettingsBound = true;
    $("#paySettingsForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("#psSaveBtn"), msg = $("#psSaveMsg");
      if (btn) btn.disabled = true;
      if (msg) msg.textContent = "Saving…";
      try {
        await api("/admin-api/payment-settings", {
          method: "PUT",
          body: JSON.stringify({
            bank_name: $("#psBankName")?.value || "",
            account_holder: $("#psAccHolder")?.value || "",
            iban: $("#psIban")?.value || "",
            swift_bic: $("#psSwift")?.value || "",
            bank_currency: $("#psCurrency")?.value || "",
            wire_instructions_en: $("#psWireEn")?.value || "",
            wire_instructions_ar: $("#psWireAr")?.value || "",
            cash_instructions_en: $("#psCashEn")?.value || "",
            cash_instructions_ar: $("#psCashAr")?.value || "",
          }),
        });
        if (msg) msg.textContent = "Saved! Live in My SABIL Checkout.";
        showNotice("Payment settings updated.");
      } catch (err) {
        if (msg) msg.textContent = err.message;
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }
  try {
    const s = await api("/admin-api/payment-settings");
    if ($("#psBankName")) $("#psBankName").value = s.bank_name || "";
    if ($("#psAccHolder")) $("#psAccHolder").value = s.account_holder || "";
    if ($("#psIban")) $("#psIban").value = s.iban || "";
    if ($("#psSwift")) $("#psSwift").value = s.swift_bic || "";
    if ($("#psCurrency")) $("#psCurrency").value = s.bank_currency || "USD / EUR";
    if ($("#psWireEn")) $("#psWireEn").value = s.wire_instructions_en || "";
    if ($("#psWireAr")) $("#psWireAr").value = s.wire_instructions_ar || "";
    if ($("#psCashEn")) $("#psCashEn").value = s.cash_instructions_en || "";
    if ($("#psCashAr")) $("#psCashAr").value = s.cash_instructions_ar || "";
    const badge = $("#payCardStatusBadge");
    if (badge) {
      badge.textContent = s.card_ready
        ? (s.webhook_ready ? "Stripe Card Gateway: LIVE ✓" : "Stripe Keys Set (Add Webhook Secret)")
        : "Stripe Card Gateway: Awaiting API Keys";
      badge.style.background = s.card_ready ? "#e5f4ea" : "#fef5e1";
      badge.style.color = s.card_ready ? "#1b6837" : "#855b0b";
    }
  } catch (err) {
    if ($("#psSaveMsg")) $("#psSaveMsg").textContent = err.message;
  }
}
