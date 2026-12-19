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

const fmtDate = (v) => {
  if (!v) return "—";
  const value = String(v);
  const normalized = value.includes("T") ? value : value.replace(" ", "T") + "Z";
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
};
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
    throw err;
  }
  return data;
}

function updateGmailUI(g) {
  state.gmail = g || { connected: false, senderEmail: null, connectedAt: null };
  const pill = $("#topGmailBadge");
  if (pill) {
    pill.classList.remove("hidden", "connected", "disconnected");
    if (state.gmail.connected) {
      pill.textContent = "Gmail: " + (state.gmail.senderEmail || "connected");
      pill.classList.add("connected");
    } else {
      pill.textContent = "Gmail: not connected";
      pill.classList.add("disconnected");
    }
  }
  const statusEl = $("#gmailStatusText");
  if (statusEl) {
    statusEl.textContent = state.gmail.connected
      ? "Connected as " + state.gmail.senderEmail
      : "Not connected — connect leptisplatform@gmail.com to send replies.";
  }
  const connAt = $("#gmailConnectedAt");
  if (connAt) connAt.textContent = state.gmail.connectedAt ? "Connected: " + fmtDate(state.gmail.connectedAt) : "";
  const btn = $("#connectGmailBtn");
  if (btn) btn.textContent = state.gmail.connected ? "Reconnect Gmail" : "Connect Gmail";
  const statState = $("#statGmailState");
  if (statState) statState.textContent = state.gmail.connected ? "Connected" : "Not set";
  const statEmail = $("#statGmailEmail");
  if (statEmail) statEmail.textContent = state.gmail.connected ? state.gmail.senderEmail : "Connect in Mail Desk";
}

function showView(name, updateHash = true) {
  const validViews = ["overview", "enquiries", "mail", "evisa", "customers"];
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
  if (target === "customers") loadCustomers();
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
    const d = await api("/admin-api/overview");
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
    if (d.gmail) updateGmailUI(d.gmail);
    $("#recentTable").innerHTML = enquiryRows(d.recent || []);
    $("#recentEvisaTable").innerHTML = evisaOverviewRows(d.recentEvisa || []);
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
      if (!confirm(`Send this email reply to ${e.email}?`)) return;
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
      if (!confirm(`Send this email to ${d.email}?`)) return;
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

    const docsHtml =
      d.documents && d.documents.length
        ? d.documents
            .map(
              (doc) =>
                `<div class="event-row"><strong>${esc(doc.document_type || "Document")}</strong> · ${esc(
                  doc.original_filename || doc.filename || "File"
                )} <span class="status ${esc(doc.verification_status)}">${esc(
                  statusLabel(doc.verification_status || "uploaded")
                )}</span></div>`
            )
            .join("")
        : '<div class="callout">No passport or personal-photo files are attached yet. Secure document uploads will be enabled once private R2 storage is configured.</div>';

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

    $("#evisaUpdateForm").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const btn = $("#evSaveBtn");
      btn.disabled = true;
      btn.textContent = "Saving…";
      try {
        await api(`/admin-api/evisa/${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            status: statusSel.value,
            authority_reference: $("#evAuthorityRef").value,
            submitted_to_authority_at: $("#evSubmittedAt").value,
            internal_notes: $("#evInternalNotes").value,
            message: $("#evMessage").value,
            visible_to_customer: $("#evVisible").checked,
          }),
        });
        notify("eVisa application updated.");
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
$("#refreshCustomers").addEventListener("click", loadCustomers);
$("#closeDetail").addEventListener("click", () => $("#detailPanel").classList.add("hidden"));
$("#connectGmailBtn").addEventListener("click", () => {
  location.href = API + "/auth/gmail/start";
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
    await api("/admin-api/login", { method: "POST", body: JSON.stringify({ password: $("#adminPassword").value }) });
    $("#adminPassword").value = "";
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

initializeAdmin(true);
