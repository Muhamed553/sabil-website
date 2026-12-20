(() => {
  const API = "https://sabil-api.muhamedabufaris.workers.dev";
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let lang = localStorage.getItem("sabil_staff_lang") === "ar" ? "ar" : "en";
  const isAr = () => lang === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);

  const state = {
    staff: null,
    tab: "jobs",
    jobs: [],
    enquiries: [],
    evisa: [],
    equipment: [],
    eqFilter: "all",
    fleet: [],
    fleetFilter: "all",
  };

  const VEH_CATS = [
    ["all", "All Vehicles", "جميع المركبات"],
    ["sedan", "Sedans", "سيدان"],
    ["suv", "SUVs", "سيارات SUV"],
    ["expedition_4x4", "Expedition 4×4", "دفع رباعي صحراوي"],
    ["van_minibus", "Vans & Minibuses", "فان وحافلات"],
    ["utility_support", "Utility", "دعم ومعدات"],
  ];
  const VEH_STATUS_MAP = {
    available: ["Available", "متوفرة"],
    limited: ["Limited", "محدودة"],
    on_trip: ["On Trip", "في رحلة"],
    maintenance: ["Maintenance", "قيد الصيانة"],
  };

  const EQ_CATS = [
    ["all", "All Gear", "جميع المعدات"],
    ["cameras", "Cameras", "الكاميرات"],
    ["lenses", "Lenses", "العدسات"],
    ["gimbals", "Gimbals & Grip", "المثبّتات والحوامل"],
    ["drones", "Drones", "الطائرات المسيّرة"],
    ["lighting", "Lighting", "الإضاءة"],
    ["audio", "Audio", "الصوت"],
    ["monitors_power", "Monitors & Power", "الشاشات والطاقة"],
    ["support", "Support", "الدعم"],
  ];
  const EQ_STATUS_MAP = {
    available: ["Available", "متوفر"],
    limited: ["Limited", "كمية محدودة"],
    on_shoot: ["On Shoot", "قيد التصوير"],
    maintenance: ["Maintenance", "قيد الصيانة"],
  };

  const ROLE_MAP = {
    coordinator: ["Operations Coordinator", "منسّق عمليات"],
    evisa_officer: ["eVisa Officer", "مسؤول التأشيرات الإلكترونية"],
    guide: ["Licensed Tour Guide", "مرشد سياحي مرخّص"],
    driver: ["Driver / 4×4 Chauffeur", "سائق / دفع رباعي"],
    field_crew: ["Field & Camp Crew", "طاقم ميداني وتخييم"],
  };
  const AVAIL_MAP = {
    available: ["Available", "متاح"],
    on_assignment: ["On Assignment", "في مهمة"],
    off_duty: ["Off Duty", "خارج الخدمة"],
  };
  const JOB_STATUS_MAP = {
    assigned: ["Assigned", "مُسنَدة"],
    accepted: ["Accepted", "مقبولة"],
    in_progress: ["In Progress", "قيد التنفيذ"],
    completed: ["Completed", "مكتملة"],
    cancelled: ["Cancelled", "ملغاة"],
  };
  const ENQ_STATUSES = [
    ["new", "New", "جديد"],
    ["in_review", "In review", "قيد المراجعة"],
    ["quoted", "Quoted", "تم إرسال عرض"],
    ["accepted", "Accepted", "مقبول"],
    ["declined", "Declined", "مرفوض"],
    ["closed", "Closed", "مغلق"],
  ];
  const EVISA_STATUSES = [
    ["under_review", "Under review", "قيد المراجعة"],
    ["documents_required", "Documents required", "مستندات مطلوبة"],
    ["ready_for_sponsorship", "Ready for sponsorship", "جاهز للكفالة"],
    ["submitted_to_authority", "Submitted to authority", "مُقدَّم للسلطات"],
    ["approved", "Approved", "تمت الموافقة"],
    ["rejected", "Rejected", "مرفوض"],
    ["withdrawn", "Withdrawn", "تم السحب"],
  ];

  let toastTimer;
  function notify(msg) {
    const el = $("#stToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3400);
  }

  async function api(path, options = {}) {
    const r = await fetch(API + path, {
      ...options,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const err = new Error(data.error || tr("Request failed.", "تعذر إتمام الطلب."));
      err.status = r.status;
      throw err;
    }
    return data;
  }

  function applyStaticLang() {
    document.documentElement.lang = lang;
    document.body.dir = isAr() ? "rtl" : "ltr";
    $("#stLangBtn").textContent = isAr() ? "English" : "العربية";
    $("#stBrandTag").textContent = tr("STAFF PORTAL", "بوابة الفريق");
    $("#stBrandSub").textContent = tr("Internal Operations & Field Dispatch", "العمليات الداخلية والمهام الميدانية");
    $("#stRefreshBtn").textContent = tr("Refresh", "تحديث");
    $("#stLogoutBtn").textContent = tr("Sign out", "تسجيل الخروج");

    $("#stLoginKicker").textContent = tr("SABIL INTERNAL · UNLISTED ACCESS", "سبيل الداخلي · دخول خاص بالفريق");
    $("#stLoginTitle").textContent = tr("Worker Sign In", "تسجيل دخول فريق سبيل");
    $("#stLoginDesc").textContent = tr(
      "Sign in with your SABIL staff account to view assigned trips, update checklists, toggle availability, and sync live updates across the platform.",
      "سجّل الدخول بحسابك في فريق سبيل لعرض المهام المسندة إليك، وتحديث قوائم الجاهزية وحالة التوفر ومزامنة التحديثات مباشرة عبر المنصة."
    );
    $("#stLblEmail").textContent = tr("Work email", "البريد الوظيفي");
    $("#stLblPass").textContent = tr("Password", "كلمة المرور");
    $("#stLoginBtn").textContent = tr("Sign in to Staff Portal", "الدخول إلى بوابة الفريق");

    $("#stAvailHeading").textContent = tr("Live availability (syncs to Admin Dispatch)", "حالة التوفر المباشرة (تظهر فوراً للإدارة)");
    $$("#stAvailPills .st-avail-btn").forEach((b) => {
      const m = AVAIL_MAP[b.dataset.avail];
      if (m) b.textContent = tr(m[0], m[1]);
    });
    $("#stAvailNote").placeholder = tr("Optional status note (e.g. In Tripoli, 4x4 ready)…", "ملاحظة اختيارية (مثلاً: في طرابلس، الدفع الرباعي جاهز)…");
    $("#stSaveAvailNote").textContent = tr("Save", "حفظ");

    $("#stJobsHeading").textContent = tr("Assigned Trips & Field Tasks", "الرحلات والمهام الميدانية المسندة إليك");
    $("#stJobsSub").textContent = tr(
      "Status toggles, checklists, and field check-ins sync live with SABIL Administration and linked customer bookings.",
      "تتزامن تحديثات الحالة وقوائم الجاهزية والملاحظات الميدانية فوراً مع لوحة الإدارة وحجوزات العملاء."
    );
    $("#stEnqHeading").textContent = tr("Division Enquiries Queue", "استفسارات القطاع");
    $("#stEnqSub").textContent = tr(
      "Updates saved here sync immediately to Admin Desk and customer My SABIL accounts.",
      "تظهر التحديثات المحفوظة هنا مباشرةً في لوحة الإدارة وحسابات العملاء في «حسابي في سبيل»."
    );
    $("#stEvisaHeading").textContent = tr("Libya eVisa Desk", "مكتب التأشيرة الإلكترونية الليبية");
    $("#stEvisaSub").textContent = tr(
      "Status changes and customer updates appear live on the applicant's /evisa timeline.",
      "تظهر تحديثات الحالة ورسائل المتابعة مباشرةً في سجل مقدم الطلب بصفحة التأشيرة الإلكترونية."
    );
    $("#stEqHeading").textContent = tr("Media & Equipment Live Inventory", "مخزون معدات الإنتاج المباشر");
    $("#stEqSub").textContent = tr(
      "Toggle availability or unit counts here — changes sync immediately to the public /media-equipment catalog and Admin Desk.",
      "عدّل حالة التوفر أو عدد الوحدات هنا لتنعكس فوراً في صفحة الإعلام والمعدات ولوحة الإدارة."
    );
    $("#stFleetHeading").textContent = tr("Mobility Vehicle Fleet Inventory", "أسطول مركبات سبيل للتنقل");
    $("#stFleetSub").textContent = tr(
      "Toggle vehicle availability or unit counts here — changes sync immediately to the public /mobility fleet and Admin Desk.",
      "عدّل حالة المركبات أو عدد الوحدات المتاحة هنا لتنعكس فوراً في صفحة التنقل ولوحة الإدارة."
    );

    if (state.staff) renderWorkspace();
  }

  function showTab(tab) {
    state.tab = tab;
    $$(".st-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    $("#paneJobs").classList.toggle("hidden", tab !== "jobs");
    $("#paneEnquiries").classList.toggle("hidden", tab !== "enquiries");
    $("#paneEvisa").classList.toggle("hidden", tab !== "evisa");
    $("#paneEquipment").classList.toggle("hidden", tab !== "equipment");
    $("#paneFleet").classList.toggle("hidden", tab !== "fleet");
  }

  function renderProfileHeader() {
    const u = state.staff;
    if (!u) return;
    const rolePair = ROLE_MAP[u.role] || [u.role, u.role];
    $("#stRoleBadge").textContent = tr(rolePair[0], rolePair[1]);
    $("#stWelcomeName").textContent = u.full_name;
    $("#stDivInfo").textContent = tr(
      `Divisions: ${u.divisions} · ${u.email}`,
      `القطاعات: ${u.divisions} · ${u.email}`
    );
    $$("#stAvailPills .st-avail-btn").forEach((b) => b.classList.toggle("active", b.dataset.avail === u.availability));
    if (document.activeElement !== $("#stAvailNote")) {
      $("#stAvailNote").value = u.availability_note || "";
    }
    $("#tabEnquiries").classList.toggle("hidden", !u.canManageEnquiries);
    $("#tabEvisa").classList.toggle("hidden", !u.canManageEvisa);
    $("#tabEquipment").classList.toggle("hidden", !u.canManageEquipment);
    $("#tabFleet").classList.toggle("hidden", !u.canManageFleet);
    $("#tabJobs").innerHTML = `${tr("My Schedule & Jobs", "جدولي ومهامي")} <span class="st-count" id="cntJobs">${state.jobs.length}</span>`;
    $("#tabEnquiries").innerHTML = `${tr("Division Enquiries", "استفسارات القطاع")} <span class="st-count" id="cntEnq">${state.enquiries.length}</span>`;
    $("#tabEvisa").innerHTML = `${tr("eVisa Desk", "مكتب التأشيرة")} <span class="st-count" id="cntEvisa">${state.evisa.length}</span>`;
    $("#tabEquipment").innerHTML = `${tr("Equipment Stock", "مخزون المعدات")} <span class="st-count" id="cntEq">${state.equipment.length}</span>`;
    $("#tabFleet").innerHTML = `${tr("Fleet Stock", "أسطول المركبات")} <span class="st-count" id="cntFleet">${state.fleet.length}</span>`;
  }

  function renderJobs() {
    const wrap = $("#stJobsList");
    if (!state.jobs.length) {
      wrap.innerHTML = `<div class="st-empty">${tr(
        "No jobs or trips are assigned to you right now. When Admin dispatches an assignment, it will appear here immediately.",
        "لا توجد مهام أو رحلات مسندة إليك حالياً. ستظهر هنا فور إسنادها من لوحة الإدارة."
      )}</div>`;
      return;
    }
    wrap.innerHTML = state.jobs
      .map((a) => {
        const stPair = JOB_STATUS_MAP[a.status] || [a.status, a.status];
        const cl = Array.isArray(a.checklist) ? a.checklist : [];
        const doneCount = cl.filter((x) => x.done).length;
        const cks = Array.isArray(a.checkins) ? a.checkins : [];
        return `<article class="st-card" data-job-card="${esc(a.id)}">
          <div class="st-card-head">
            <div>
              <div class="st-kicker">${esc(a.assignment_number)} · ${esc(a.division)}</div>
              <h3>${esc(a.title)}</h3>
              <div class="st-meta-chips">
                ${a.start_date ? `<span class="st-chip">📅 ${esc(a.start_date)}${a.end_date ? " → " + esc(a.end_date) : ""}</span>` : ""}
                ${a.guest_name ? `<span class="st-chip">👤 ${esc(a.guest_name)} (${a.guest_count || 1})</span>` : ""}
                ${a.guest_contact ? `<span class="st-chip" dir="ltr">📞 ${esc(a.guest_contact)}</span>` : ""}
                ${a.pickup_point ? `<span class="st-chip">📍 ${esc(a.pickup_point)}</span>` : ""}
                ${a.route_location ? `<span class="st-chip">🗺️ ${esc(a.route_location)}</span>` : ""}
                ${a.booking_number ? `<span class="st-chip st-chip-link">🔗 ${esc(a.booking_number)} (${esc(a.booking_status || "")})</span>` : ""}
              </div>
            </div>
            <span class="st-badge st-badge-${esc(a.status)}">${esc(tr(stPair[0], stPair[1]))}</span>
          </div>

          ${a.brief_notes ? `<div class="st-section-box"><div class="st-section-title">${tr("Operational brief", "تفاصيل المهمة")}</div><p class="st-muted">${esc(a.brief_notes)}</p></div>` : ""}

          <div>
            <div class="st-section-title" style="margin-bottom:8px">${tr("Update live job status (syncs linked booking)", "تحديث حالة المهمة (يتزامن مع الحجز المرتبط)")}</div>
            <div class="st-status-steps">
              <button class="st-step-btn ${a.status === "accepted" ? "active" : ""}" data-job-status="${esc(a.id)}" data-next="accepted" type="button">1. ${tr("Accept job", "قبول المهمة")}</button>
              <button class="st-step-btn ${a.status === "in_progress" ? "active" : ""}" data-job-status="${esc(a.id)}" data-next="in_progress" type="button">2. ${tr("In progress", "قيد التنفيذ")}</button>
              <button class="st-step-btn ${a.status === "completed" ? "active" : ""}" data-job-status="${esc(a.id)}" data-next="completed" type="button">3. ${tr("Mark completed", "إتمام المهمة")}</button>
            </div>
          </div>

          ${
            cl.length
              ? `<div class="st-section-box">
                  <div class="st-section-title">
                    <span>${tr("Pre-trip checklist", "قائمة الجاهزية قبل الرحلة")}</span>
                    <span>${doneCount}/${cl.length}</span>
                  </div>
                  <div class="st-checklist">
                    ${cl
                      .map(
                        (item, idx) => `<label class="st-check-row ${item.done ? "done" : ""}">
                          <input type="checkbox" ${item.done ? "checked" : ""} data-cl-job="${esc(a.id)}" data-cl-idx="${idx}"/>
                          <span>${esc(item.label)}</span>
                        </label>`
                      )
                      .join("")}
                  </div>
                </div>`
              : ""
          }

          <div class="st-section-box">
            <div class="st-section-title">${tr("Field check-in & live log", "تسجيل تحديث ميداني مباشر")}</div>
            <div class="st-checkin-row">
              <input type="text" data-ck-input="${esc(a.id)}" maxlength="400" placeholder="${tr("e.g. Guests picked up at MJI, en route to Leptis Magna…", "مثلاً: تم استقبال الضيوف في معيتيقة وفي الطريق إلى لبدة…")}"/>
              <button class="st-btn st-btn-sm st-btn-primary" data-ck-send="${esc(a.id)}" type="button">${tr("Log check-in", "إرسال التحديث")}</button>
            </div>
            ${
              cks.length
                ? `<div class="st-log-list">${cks
                    .slice(0, 6)
                    .map(
                      (c) => `<div class="st-log-item"><span><strong>${esc(c.staff_name || "")}:</strong> ${esc(c.message)}</span><small dir="ltr">${esc(
                        (c.created_at || "").slice(0, 16).replace("T", " ")
                      )}</small></div>`
                    )
                    .join("")}</div>`
                : ""
            }
          </div>
        </article>`;
      })
      .join("");

    // Bind status toggles
    wrap.querySelectorAll("[data-job-status]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try {
          await api(`/staff-api/assignments/${btn.dataset.jobStatus}`, {
            method: "PATCH",
            body: JSON.stringify({ status: btn.dataset.next }),
          });
          notify(tr("Job status updated & synced!", "تم تحديث حالة المهمة ومزامنتها!"));
          await loadAllData();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );

    // Bind checklist auto-save toggles
    wrap.querySelectorAll("[data-cl-job]").forEach((cb) =>
      cb.addEventListener("change", async () => {
        const job = state.jobs.find((j) => j.id === cb.dataset.clJob);
        if (!job) return;
        const idx = Number(cb.dataset.clIdx);
        const updated = job.checklist.map((item, i) => (i === idx ? { ...item, done: cb.checked } : item));
        try {
          await api(`/staff-api/assignments/${job.id}`, {
            method: "PATCH",
            body: JSON.stringify({ checklist: updated }),
          });
          job.checklist = updated;
          notify(tr("Checklist saved live.", "تم حفظ قائمة الجاهزية."));
          renderJobs();
        } catch (err) {
          notify(err.message);
        }
      })
    );

    // Bind field check-in submissions
    wrap.querySelectorAll("[data-ck-send]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.ckSend;
        const inp = wrap.querySelector(`[data-ck-input="${id}"]`);
        const message = (inp?.value || "").trim();
        if (!message) return;
        btn.disabled = true;
        try {
          await api(`/staff-api/assignments/${id}/checkin`, {
            method: "POST",
            body: JSON.stringify({ message, checkin_type: "field_update" }),
          });
          inp.value = "";
          notify(tr("Field check-in logged!", "تم تسجيل التحديث الميداني!"));
          await loadAllData();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );
  }

  function renderEnquiries() {
    const wrap = $("#stEnqList");
    if (!state.enquiries.length) {
      wrap.innerHTML = `<div class="st-empty">${tr("No enquiries in your assigned division queue.", "لا توجد استفسارات في قطاعك حالياً.")}</div>`;
      return;
    }
    wrap.innerHTML = state.enquiries
      .map(
        (e) => `<article class="st-card">
          <div class="st-card-head">
            <div>
              <div class="st-kicker">${esc(e.division_name || "SABIL")} · ${esc((e.created_at || "").slice(0, 10))}</div>
              <h3>${esc(e.full_name || "Customer")} — ${esc(e.subject || "Enquiry")}</h3>
              <div class="st-meta-chips">
                ${e.email ? `<span class="st-chip" dir="ltr">${esc(e.email)}</span>` : ""}
                ${e.phone ? `<span class="st-chip" dir="ltr">${esc(e.phone)}</span>` : ""}
                ${e.assigned_to ? `<span class="st-chip st-chip-link">${tr("Handled by", "المسؤول")}: ${esc(e.assigned_to)}</span>` : ""}
              </div>
            </div>
            <span class="st-badge st-badge-${esc(e.status)}">${esc(e.status.replace(/_/g, " "))}</span>
          </div>
          <p class="st-muted" style="white-space:pre-line">${esc((e.message || "").slice(0, 600))}</p>
          <div class="st-inline-form">
            <label class="st-field">
              <span>${tr("Status", "الحالة")}</span>
              <select data-enq-status="${esc(e.id)}">
                ${ENQ_STATUSES.map(([val, en, ar]) => `<option value="${val}" ${e.status === val ? "selected" : ""}>${esc(tr(en, ar))}</option>`).join("")}
              </select>
            </label>
            <div class="st-field">
              <button class="st-btn st-btn-sm st-btn-primary" data-enq-save="${esc(e.id)}" type="button">${tr("Save & sync", "حفظ ومزامنة")}</button>
            </div>
            <label class="st-field st-wide">
              <span>${tr("Internal coordination notes", "ملاحظات التنسيق الداخلية")}</span>
              <textarea rows="2" data-enq-notes="${esc(e.id)}">${esc(e.internal_notes || "")}</textarea>
            </label>
          </div>
        </article>`
      )
      .join("");

    wrap.querySelectorAll("[data-enq-save]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.enqSave;
        const status = wrap.querySelector(`[data-enq-status="${id}"]`).value;
        const internal_notes = wrap.querySelector(`[data-enq-notes="${id}"]`).value;
        btn.disabled = true;
        try {
          await api(`/staff-api/enquiries/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ status, internal_notes }),
          });
          notify(tr("Enquiry synced to Admin & My SABIL!", "تم تحديث الاستفسار ومزامنته!"));
          await loadAllData();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );
  }

  function renderEvisa() {
    const wrap = $("#stEvisaList");
    if (!state.evisa.length) {
      wrap.innerHTML = `<div class="st-empty">${tr("No eVisa applications found.", "لا توجد طلبات تأشيرة إلكترونية حالياً.")}</div>`;
      return;
    }
    wrap.innerHTML = state.evisa
      .map(
        (a) => `<article class="st-card">
          <div class="st-card-head">
            <div>
              <div class="st-kicker">${esc(a.application_number)} · ${esc(a.travel_purpose || "")}</div>
              <h3>${esc(a.full_name)} (${esc(a.nationality)})</h3>
              <div class="st-meta-chips">
                <span class="st-chip">${tr("Residence", "الإقامة")}: ${esc(a.country_of_residence)}</span>
                ${a.intended_arrival_date ? `<span class="st-chip">📅 ${esc(a.intended_arrival_date)} → ${esc(a.intended_departure_date || "")}</span>` : ""}
                ${a.entry_point ? `<span class="st-chip">✈️ ${esc(a.entry_point)}</span>` : ""}
                ${a.email ? `<span class="st-chip" dir="ltr">${esc(a.email)}</span>` : ""}
              </div>
            </div>
            <span class="st-badge st-badge-${esc(a.status)}">${esc(a.status.replace(/_/g, " "))}</span>
          </div>
          <div class="st-inline-form">
            <label class="st-field">
              <span>${tr("New eVisa status", "الحالة الجديدة")}</span>
              <select data-ev-status="${esc(a.id)}">
                ${EVISA_STATUSES.map(([val, en, ar]) => `<option value="${val}" ${a.status === val ? "selected" : ""}>${esc(tr(en, ar))}</option>`).join("")}
              </select>
            </label>
            <label class="st-field">
              <span>${tr("Authority reference (if filed)", "الرقم المرجعي الحكومي")}</span>
              <input type="text" data-ev-ref="${esc(a.id)}" value="${esc(a.authority_reference || "")}" placeholder="e.g. LBY-2026-..."/>
            </label>
            <label class="st-field st-wide">
              <span>${tr("Customer-visible timeline update", "رسالة تحديث تظهر للعميل في /evisa")}</span>
              <input type="text" data-ev-msg="${esc(a.id)}" placeholder="${tr("e.g. Sponsorship letter prepared; awaiting passport scan…", "مثلاً: تم تجهيز خطاب الكفالة وبانتظار نسخة الجواز…")}"/>
            </label>
            <label class="st-checkbox-line st-wide">
              <input type="checkbox" data-ev-mail="${esc(a.id)}"/>
              <span>${tr("Also notify applicant by email via SABIL Gmail", "إرسال إشعار بالبريد الإلكتروني لمقدم الطلب أيضاً")}</span>
            </label>
            <div class="st-wide">
              <button class="st-btn st-btn-sm st-btn-gold" data-ev-save="${esc(a.id)}" type="button">${tr("Update eVisa & sync live", "تحديث التأشيرة ومزامنتها")}</button>
            </div>
          </div>
        </article>`
      )
      .join("");

    wrap.querySelectorAll("[data-ev-save]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.evSave;
        const status = wrap.querySelector(`[data-ev-status="${id}"]`).value;
        const authority_reference = wrap.querySelector(`[data-ev-ref="${id}"]`).value.trim();
        const message = wrap.querySelector(`[data-ev-msg="${id}"]`).value.trim();
        const send_email = wrap.querySelector(`[data-ev-mail="${id}"]`).checked;
        btn.disabled = true;
        try {
          const out = await api(`/staff-api/evisa/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ status, authority_reference, message, send_email, visible_to_customer: true }),
          });
          notify(
            out.email_sent
              ? tr("eVisa updated & email sent to applicant!", "تم تحديث الطلب وإرسال إشعار بالبريد!")
              : tr("eVisa updated live on /evisa & Admin!", "تم تحديث طلب التأشيرة ومزامنته مباشرةً!")
          );
          await loadAllData();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );
  }

  function renderEquipment() {
    const fWrap = $("#stEqFilters");
    const wrap = $("#stEqList");
    if (!wrap) return;

    const cats = EQ_CATS.filter(([id]) => id === "all" || state.equipment.some((x) => x.category === id));
    if (fWrap) {
      fWrap.innerHTML = cats
        .map(([id, en, ar]) => {
          const cnt = id === "all" ? state.equipment.length : state.equipment.filter((x) => x.category === id).length;
          return `<button type="button" class="st-step-btn ${state.eqFilter === id ? "active" : ""}" data-eq-cat="${id}">${esc(tr(en, ar))} (${cnt})</button>`;
        })
        .join("");
      fWrap.querySelectorAll("[data-eq-cat]").forEach((b) =>
        b.addEventListener("click", () => {
          state.eqFilter = b.dataset.eqCat;
          renderEquipment();
        })
      );
    }

    const items = state.equipment.filter((x) => state.eqFilter === "all" || x.category === state.eqFilter);
    if (!items.length) {
      wrap.innerHTML = `<div class="st-empty">${tr("No equipment items in this category.", "لا توجد معدات في هذه الفئة.")}</div>`;
      return;
    }

    wrap.innerHTML = items
      .map((it) => {
        const stPair = EQ_STATUS_MAP[it.availability_status] || [it.availability_status, it.availability_status];
        return `<article class="st-card">
          <div class="st-card-head">
            <div>
              <div class="st-kicker" dir="ltr">${esc(it.sku)} · ${esc(it.brand || it.category)}</div>
              <h3>${esc(tr(it.name_en, it.name_ar || it.name_en))}</h3>
              <p class="st-muted" style="margin:4px 0 0">${esc(tr(it.specs_en, it.specs_ar || it.specs_en))}</p>
            </div>
            <span class="st-badge st-badge-${it.availability_status === "available" ? "completed" : it.availability_status === "limited" ? "in_progress" : "cancelled"}">${esc(tr(stPair[0], stPair[1]))}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px">
            <div class="st-status-steps">
              ${Object.entries(EQ_STATUS_MAP)
                .map(
                  ([key, [en, ar]]) =>
                    `<button type="button" class="st-step-btn ${it.availability_status === key ? "active" : ""}" data-st-eq-status="${esc(it.id)}" data-next="${key}">${esc(tr(en, ar))}</button>`
                )
                .join("")}
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              <span class="st-muted" style="font-size:12px">${tr("Available", "المتاح")}:</span>
              <button type="button" class="st-step-btn" data-st-eq-qty="${esc(it.id)}" data-delta="-1" style="padding:4px 10px">−</button>
              <strong style="min-width:34px;text-align:center">${it.quantity_available}/${it.quantity_total}</strong>
              <button type="button" class="st-step-btn" data-st-eq-qty="${esc(it.id)}" data-delta="1" style="padding:4px 10px">+</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    wrap.querySelectorAll("[data-st-eq-status]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.stEqStatus;
        const nextStatus = btn.dataset.next;
        const item = state.equipment.find((x) => x.id === id);
        if (!item) return;
        const nextQty = nextStatus === "on_shoot" || nextStatus === "maintenance" ? 0 : Math.max(1, item.quantity_available || item.quantity_total || 1);
        btn.disabled = true;
        try {
          const out = await api(`/staff-api/equipment/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ availability_status: nextStatus, quantity_available: nextQty }),
          });
          item.availability_status = out.availability_status;
          item.quantity_available = out.quantity_available;
          notify(tr("Equipment status synced live to website!", "تمت مزامنة حالة المعدة مع الموقع فوراً!"));
          renderEquipment();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );

    wrap.querySelectorAll("[data-st-eq-qty]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.stEqQty;
        const delta = Number(btn.dataset.delta);
        const item = state.equipment.find((x) => x.id === id);
        if (!item) return;
        const nextQty = Math.max(0, Math.min(Number(item.quantity_total) || 99, Number(item.quantity_available) + delta));
        const nextStatus = nextQty === 0 ? "on_shoot" : item.availability_status === "on_shoot" || item.availability_status === "maintenance" ? "available" : item.availability_status;
        btn.disabled = true;
        try {
          const out = await api(`/staff-api/equipment/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ availability_status: nextStatus, quantity_available: nextQty }),
          });
          item.availability_status = out.availability_status;
          item.quantity_available = out.quantity_available;
          notify(tr("Stock count synced live!", "تم تحديث الكمية المتاحة مباشرة!"));
          renderEquipment();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );
  }

  function renderFleet() {
    const fWrap = $("#stFleetFilters");
    const wrap = $("#stFleetList");
    if (!wrap) return;

    const cats = VEH_CATS.filter(([id]) => id === "all" || state.fleet.some((x) => x.category === id));
    if (fWrap) {
      fWrap.innerHTML = cats
        .map(([id, en, ar]) => {
          const cnt = id === "all" ? state.fleet.length : state.fleet.filter((x) => x.category === id).length;
          return `<button type="button" class="st-step-btn ${state.fleetFilter === id ? "active" : ""}" data-fl-cat="${id}">${esc(tr(en, ar))} (${cnt})</button>`;
        })
        .join("");
      fWrap.querySelectorAll("[data-fl-cat]").forEach((b) =>
        b.addEventListener("click", () => {
          state.fleetFilter = b.dataset.flCat;
          renderFleet();
        })
      );
    }

    const items = state.fleet.filter((x) => state.fleetFilter === "all" || x.category === state.fleetFilter);
    if (!items.length) {
      wrap.innerHTML = `<div class="st-empty">${tr("No vehicles in this category.", "لا توجد مركبات في هذه الفئة.")}</div>`;
      return;
    }

    wrap.innerHTML = items
      .map((it) => {
        const stPair = VEH_STATUS_MAP[it.availability_status] || [it.availability_status, it.availability_status];
        return `<article class="st-card">
          <div class="st-card-head">
            <div>
              <div class="st-kicker" dir="ltr">${esc(it.sku)} · ${it.seats} seats · ${esc(it.drivetrain)}</div>
              <h3>${esc(tr(it.name_en, it.name_ar || it.name_en))}</h3>
              <p class="st-muted" style="margin:4px 0 0">${esc(tr(it.specs_en, it.specs_ar || it.specs_en))}</p>
            </div>
            <span class="st-badge st-badge-${it.availability_status === "available" ? "completed" : it.availability_status === "limited" ? "in_progress" : "cancelled"}">${esc(tr(stPair[0], stPair[1]))}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px">
            <div class="st-status-steps">
              ${Object.entries(VEH_STATUS_MAP)
                .map(
                  ([key, [en, ar]]) =>
                    `<button type="button" class="st-step-btn ${it.availability_status === key ? "active" : ""}" data-st-veh-status="${esc(it.id)}" data-next="${key}">${esc(tr(en, ar))}</button>`
                )
                .join("")}
            </div>
            <div style="display:flex;align-items:center;gap:6px">
              <span class="st-muted" style="font-size:12px">${tr("Available", "المتاح")}:</span>
              <button type="button" class="st-step-btn" data-st-veh-qty="${esc(it.id)}" data-delta="-1" style="padding:4px 10px">−</button>
              <strong style="min-width:34px;text-align:center">${it.quantity_available}/${it.quantity_total}</strong>
              <button type="button" class="st-step-btn" data-st-veh-qty="${esc(it.id)}" data-delta="1" style="padding:4px 10px">+</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    wrap.querySelectorAll("[data-st-veh-status]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.stVehStatus;
        const nextStatus = btn.dataset.next;
        const item = state.fleet.find((x) => x.id === id);
        if (!item) return;
        const nextQty = nextStatus === "on_trip" || nextStatus === "maintenance" ? 0 : Math.max(1, item.quantity_available || item.quantity_total || 1);
        btn.disabled = true;
        try {
          const out = await api(`/staff-api/vehicles/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ availability_status: nextStatus, quantity_available: nextQty }),
          });
          item.availability_status = out.availability_status;
          item.quantity_available = out.quantity_available;
          notify(tr("Vehicle status synced live to /mobility!", "تمت مزامنة حالة المركبة مع الموقع فوراً!"));
          renderFleet();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );

    wrap.querySelectorAll("[data-st-veh-qty]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.stVehQty;
        const delta = Number(btn.dataset.delta);
        const item = state.fleet.find((x) => x.id === id);
        if (!item) return;
        const nextQty = Math.max(0, Math.min(Number(item.quantity_total) || 99, Number(item.quantity_available) + delta));
        const nextStatus = nextQty === 0 ? "on_trip" : item.availability_status === "on_trip" || item.availability_status === "maintenance" ? "available" : item.availability_status;
        btn.disabled = true;
        try {
          const out = await api(`/staff-api/vehicles/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ availability_status: nextStatus, quantity_available: nextQty }),
          });
          item.availability_status = out.availability_status;
          item.quantity_available = out.quantity_available;
          notify(tr("Fleet count synced live!", "تم تحديث عدد المركبات المتاحة مباشرة!"));
          renderFleet();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );
  }

  function renderWorkspace() {
    renderProfileHeader();
    renderJobs();
    if (state.staff?.canManageEnquiries) renderEnquiries();
    if (state.staff?.canManageEvisa) renderEvisa();
    if (state.staff?.canManageEquipment) renderEquipment();
    if (state.staff?.canManageFleet) renderFleet();
  }

  async function loadAllData() {
    const me = await api("/staff-api/me");
    state.staff = me.staff;
    const reqs = [api("/staff-api/assignments")];
    if (state.staff.canManageEnquiries) reqs.push(api("/staff-api/enquiries"));
    if (state.staff.canManageEvisa) reqs.push(api("/staff-api/evisa"));
    if (state.staff.canManageEquipment) reqs.push(api("/staff-api/equipment"));
    if (state.staff.canManageFleet) reqs.push(api("/staff-api/vehicles"));
    const results = await Promise.all(reqs);
    state.jobs = results[0].items || [];
    let idx = 1;
    state.enquiries = state.staff.canManageEnquiries ? results[idx++].items || [] : [];
    state.evisa = state.staff.canManageEvisa ? results[idx++].items || [] : [];
    state.equipment = state.staff.canManageEquipment ? results[idx++].items || [] : [];
    state.fleet = state.staff.canManageFleet ? results[idx++].items || [] : [];
    renderWorkspace();
  }

  async function boot() {
    applyStaticLang();
    try {
      await loadAllData();
      $("#stLoginScreen").classList.add("hidden");
      $("#stWorkspace").classList.remove("hidden");
      $("#stRefreshBtn").classList.remove("hidden");
      $("#stLogoutBtn").classList.remove("hidden");
      showTab(state.tab);
    } catch {
      $("#stWorkspace").classList.add("hidden");
      $("#stLoginScreen").classList.remove("hidden");
      $("#stRefreshBtn").classList.add("hidden");
      $("#stLogoutBtn").classList.add("hidden");
    }
  }

  $("#stLangBtn").addEventListener("click", () => {
    lang = isAr() ? "en" : "ar";
    localStorage.setItem("sabil_staff_lang", lang);
    applyStaticLang();
  });

  $("#stRefreshBtn").addEventListener("click", async () => {
    try {
      await loadAllData();
      notify(tr("Synced latest updates.", "تم تحديث جميع البيانات."));
    } catch (err) {
      notify(err.message);
    }
  });

  $("#stLogoutBtn").addEventListener("click", async () => {
    try {
      await api("/staff-api/logout", { method: "POST", body: "{}" });
    } catch {}
    state.staff = null;
    $("#stWorkspace").classList.add("hidden");
    $("#stLoginScreen").classList.remove("hidden");
    $("#stRefreshBtn").classList.add("hidden");
    $("#stLogoutBtn").classList.add("hidden");
    notify(tr("Signed out.", "تم تسجيل الخروج."));
  });

  $("#stLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#stLoginBtn");
    btn.disabled = true;
    $("#stLoginErr").textContent = "";
    try {
      await api("/staff-api/login", {
        method: "POST",
        body: JSON.stringify({
          email: $("#stEmail").value.trim(),
          password: $("#stPassword").value,
        }),
      });
      $("#stPassword").value = "";
      await boot();
    } catch (err) {
      $("#stLoginErr").textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });

  $$("#stAvailPills .st-avail-btn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      try {
        const res = await api("/staff-api/availability", {
          method: "PATCH",
          body: JSON.stringify({
            availability: btn.dataset.avail,
            availability_note: $("#stAvailNote").value.trim(),
          }),
        });
        state.staff.availability = res.availability;
        state.staff.availability_note = res.availability_note;
        renderProfileHeader();
        notify(tr("Availability updated live!", "تم تحديث حالة التوفر فوراً!"));
      } catch (err) {
        notify(err.message);
      }
    })
  );

  $("#stSaveAvailNote").addEventListener("click", async () => {
    if (!state.staff) return;
    try {
      const res = await api("/staff-api/availability", {
        method: "PATCH",
        body: JSON.stringify({
          availability: state.staff.availability,
          availability_note: $("#stAvailNote").value.trim(),
        }),
      });
      state.staff.availability_note = res.availability_note;
      notify(tr("Status note saved!", "تم حفظ الملاحظة!"));
    } catch (err) {
      notify(err.message);
    }
  });

  $$(".st-tab").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));

  boot();
})();
