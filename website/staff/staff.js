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
    gpsWatchId: null,
    gpsWakeLock: null,
    gpsKeepAwake: true,
    gpsLastSentMs: 0,
    gpsLastPos: null,
    gpsErr: "",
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

  function gpsIsFresh(u) {
    if (!u || !u.last_gps_at) return false;
    return Date.now() - new Date(u.last_gps_at).getTime() < 5 * 60 * 1000;
  }

  function fmtAgo(iso) {
    if (!iso) return tr("Never", "لم يُرسل بعد");
    const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if (s < 60) return isAr() ? `منذ ${s} ث` : `${s}s ago`;
    const m = Math.round(s / 60);
    if (m < 60) return isAr() ? `منذ ${m} د` : `${m}m ago`;
    const h = Math.round(m / 60);
    if (h < 48) return isAr() ? `منذ ${h} س` : `${h}h ago`;
    return iso.slice(0, 16).replace("T", " ");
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
    $("#stGpsHeading").textContent = tr("Live GPS & Mission Destination", "التتبع المباشر والوجهة الحالية");
    $("#stGpsSub").textContent = tr(
      "Share your live duty location with SABIL Operations and set where you are heading — works via browser or screen-locked background tracking (Traccar Client).",
      "شارك موقعك المباشر أثناء الخدمة مع غرفة عمليات سبيل وحدد وجهتك الحالية — يعمل عبر المتصفح أو التتبع في الخلفية والشاشة مغلقة عبر تطبيق Traccar Client."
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
    $("#paneGps").classList.toggle("hidden", tab !== "gps");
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

    const liveNow = state.gpsWatchId !== null || gpsIsFresh(u);
    const pillWrap = $("#stHeroGpsPill");
    if (pillWrap) {
      const gpsLabel = state.gpsWatchId !== null
        ? tr("Web GPS Live", "التتبع المباشر فعّال")
        : gpsIsFresh(u)
        ? tr(`Live via ${u.last_gps_source || "GPS"}`, `متصل عبر ${u.last_gps_source || "GPS"}`)
        : tr("GPS Standby — Tap to enable", "التتبع متوقف — اضغط للتفعيل");
      const missionChip = u.mission_target_name
        ? `<button type="button" class="st-gps-chip is-live" data-jump-gps="1">🎯 ${esc(
            u.mission_origin_name ? `${u.mission_origin_name} → ${u.mission_target_name}` : u.mission_target_name
          )}</button>`
        : "";
      pillWrap.innerHTML = `<button type="button" class="st-gps-chip ${liveNow ? "is-live" : ""}" data-jump-gps="1"><span class="st-gps-dot"></span>${esc(gpsLabel)}</button>${missionChip}`;
      pillWrap.querySelectorAll("[data-jump-gps]").forEach((b) => b.addEventListener("click", () => showTab("gps")));
    }

    $$("#stAvailPills .st-avail-btn").forEach((b) => b.classList.toggle("active", b.dataset.avail === u.availability));
    if (document.activeElement !== $("#stAvailNote")) {
      $("#stAvailNote").value = u.availability_note || "";
    }
    $("#tabEnquiries").classList.toggle("hidden", !u.canManageEnquiries);
    $("#tabEvisa").classList.toggle("hidden", !u.canManageEvisa);
    $("#tabEquipment").classList.toggle("hidden", !u.canManageEquipment);
    $("#tabFleet").classList.toggle("hidden", !u.canManageFleet);
    $("#tabJobs").innerHTML = `${tr("My Schedule & Jobs", "جدولي ومهامي")} <span class="st-count" id="cntJobs">${state.jobs.length}</span>`;
    $("#tabGps").innerHTML = `${tr("Live GPS & Route", "التتبع والمسار")} <span class="st-count" id="cntGps">${liveNow ? tr("LIVE", "مباشر") : tr("OFF", "متوقف")}</span>`;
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
                ${a.target_name ? `<span class="st-chip st-chip-link">🎯 ${esc(a.origin_name ? `${a.origin_name} → ${a.target_name}` : a.target_name)}</span>` : ""}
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
          const payload = { message, checkin_type: "field_update" };
          if (state.gpsLastPos) {
            payload.lat = state.gpsLastPos.lat;
            payload.lng = state.gpsLastPos.lng;
            payload.accuracy = state.gpsLastPos.accuracy;
          }
          await api(`/staff-api/assignments/${id}/checkin`, {
            method: "POST",
            body: JSON.stringify(payload),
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
            <div class="st-wide" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <button class="st-btn st-btn-sm st-btn-gold" data-ev-save="${esc(a.id)}" type="button">${tr("Update eVisa & sync live", "تحديث التأشيرة ومزامنتها")}</button>
              <button class="st-btn st-btn-sm" data-ev-docs="${esc(a.id)}" type="button">${tr("View uploaded docs", "عرض المستندات المرفقة")}</button>
            </div>
            <div class="st-wide hidden" data-ev-docs-box="${esc(a.id)}" style="margin-top:6px;padding:10px;border:1px solid #d7e1dc;border-radius:8px;background:#f8faf9;font-size:13px"></div>
          </div>
        </article>`
      )
      .join("");

    wrap.querySelectorAll("[data-ev-docs]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.evDocs;
        const box = wrap.querySelector(`[data-ev-docs-box="${id}"]`);
        if (!box) return;
        if (!box.classList.contains("hidden")) {
          box.classList.add("hidden");
          return;
        }
        btn.disabled = true;
        box.classList.remove("hidden");
        box.innerHTML = `<span class="st-muted">${tr("Loading documents…", "جارٍ تحميل المستندات…")}</span>`;
        try {
          const out = await api(`/staff-api/files?entity_id=${encodeURIComponent(id)}`);
          const files = out.items || [];
          if (!files.length) {
            box.innerHTML = `<span class="st-muted">${tr("No passport scans or photos uploaded for this application yet.", "لم يرفع مقدم الطلب أي مستندات لهذا الطلب بعد.")}</span>`;
          } else {
            box.innerHTML = files
              .map(
                (f) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px dashed #d7e1dc">
                  <span><strong>${esc((f.label || "Document").replace(/_/g, " "))}</strong> · ${esc(f.original_name)}</span>
                  <a href="${API}/staff-api/files/${encodeURIComponent(f.id)}" target="_blank" rel="noopener" class="st-btn st-btn-sm">${tr("Open ↗", "فتح ↗")}</a>
                </div>`
              )
              .join("");
          }
        } catch (err) {
          box.innerHTML = `<span style="color:#a13524">${esc(err.message)}</span>`;
        } finally {
          btn.disabled = false;
        }
      })
    );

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

  async function readBatteryPct() {
    try {
      if (navigator.getBattery) {
        const b = await navigator.getBattery();
        if (b && typeof b.level === "number") return Math.round(b.level * 100);
      }
    } catch {}
    return null;
  }

  async function pushGpsPosition(pos, force = false) {
    if (!state.staff || !pos?.coords) return;
    const { latitude: lat, longitude: lng, accuracy, speed, heading } = pos.coords;
    const prev = state.gpsLastPos;
    const now = Date.now();
    const movedDeg = prev ? Math.abs(lat - prev.lat) + Math.abs(lng - prev.lng) : 999;
    state.gpsLastPos = {
      lat,
      lng,
      accuracy: accuracy != null ? Math.round(accuracy) : null,
      speed_kmh: speed != null && speed >= 0 ? Math.round(speed * 3.6 * 10) / 10 : null,
      heading: heading != null && Number.isFinite(heading) ? Math.round(heading) : null,
    };
    if (!force && now - state.gpsLastSentMs < 20000 && movedDeg < 0.00035) return;
    state.gpsLastSentMs = now;
    try {
      const batt = await readBatteryPct();
      const out = await api("/staff-api/gps/ping", {
        method: "POST",
        body: JSON.stringify({
          lat,
          lng,
          accuracy: state.gpsLastPos.accuracy,
          speed_kmh: state.gpsLastPos.speed_kmh,
          heading: state.gpsLastPos.heading,
          battery: batt,
        }),
      });
      if (out.ping && state.staff) {
        Object.assign(state.staff, {
          gps_sharing: 1,
          last_lat: out.ping.lat,
          last_lng: out.ping.lng,
          last_accuracy: out.ping.accuracy,
          last_speed_kmh: out.ping.speed_kmh,
          last_heading: out.ping.heading,
          last_battery: out.ping.battery,
          last_gps_source: "web",
          last_gps_at: out.ping.recorded_at,
        });
        state.gpsErr = "";
        renderProfileHeader();
        if (state.tab === "gps") renderGpsPanel();
      }
    } catch (err) {
      state.gpsErr = err.message;
      if (state.tab === "gps") renderGpsPanel();
    }
  }

  async function requestWakeLock() {
    if (!state.gpsKeepAwake || !("wakeLock" in navigator)) return;
    try {
      state.gpsWakeLock = await navigator.wakeLock.request("screen");
    } catch {}
  }

  async function releaseWakeLock() {
    try {
      if (state.gpsWakeLock) {
        await state.gpsWakeLock.release();
        state.gpsWakeLock = null;
      }
    } catch {}
  }

  async function startWebGps() {
    if (!("geolocation" in navigator)) {
      state.gpsErr = tr("Geolocation is not supported by this browser.", "هذا المتصفح لا يدعم تحديد الموقع الجغرافي.");
      renderGpsPanel();
      return;
    }
    if (state.gpsWatchId !== null) return;
    state.gpsErr = "";
    state.gpsLastSentMs = 0;
    await requestWakeLock();
    state.gpsWatchId = navigator.geolocation.watchPosition(
      (pos) => pushGpsPosition(pos, false),
      (err) => {
        state.gpsErr =
          err.code === 1
            ? tr("Location permission denied. Please allow GPS access in browser settings.", "تم رفض إذن الموقع. يرجى السماح بالوصول للموقع من إعدادات المتصفح.")
            : tr("Waiting for GPS fix… move outdoors for clear sky view.", "جارٍ التقاط إشارة GPS… يُفضّل التواجد في مكان مفتوح.");
        renderGpsPanel();
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 }
    );
    notify(tr("Live Web GPS started!", "تم تفعيل التتبع المباشر عبر المتصفح!"));
    renderProfileHeader();
    renderGpsPanel();
  }

  async function stopWebGps(notifyServer = true) {
    if (state.gpsWatchId !== null) {
      navigator.geolocation.clearWatch(state.gpsWatchId);
      state.gpsWatchId = null;
    }
    await releaseWakeLock();
    if (notifyServer && state.staff) {
      try {
        await api("/staff-api/gps/stop", { method: "POST", body: "{}" });
        state.staff.gps_sharing = 0;
      } catch {}
    }
    renderProfileHeader();
    if (state.tab === "gps") renderGpsPanel();
  }

  function sendOneTapPing() {
    if (!("geolocation" in navigator)) {
      notify(tr("GPS not supported in this browser.", "المتصفح لا يدعم GPS."));
      return;
    }
    notify(tr("Capturing GPS position…", "جارٍ التقاط موقعك الحالي…"));
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await pushGpsPosition(pos, true);
        notify(tr("Live position synced to SABIL Operations!", "تم إرسال موقعك الحالي لغرفة عمليات سبيل!"));
      },
      () => notify(tr("Could not read GPS — check location permission.", "تعذر قراءة GPS — تأكد من تفعيل إذن الموقع.")),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  function copyText(val, okMsg) {
    if (!val) return;
    navigator.clipboard?.writeText(val).then(
      () => notify(okMsg),
      () => notify(tr("Copy manually from the box.", "انسخ النص يدوياً من الحقل."))
    );
  }

  function renderGpsPanel() {
    const mount = $("#stGpsMount");
    const u = state.staff;
    if (!mount || !u) return;
    const ar = isAr();
    const isWebActive = state.gpsWatchId !== null;
    const isFresh = gpsIsFresh(u);
    const hasFix = u.last_lat != null && u.last_lng != null;
    const hasMission = !!(u.mission_target_name && u.mission_target_lat != null && u.mission_target_lng != null);

    let remText = "";
    if (hasFix && hasMission && typeof window.sabilHaversineKm === "function") {
      const straight = window.sabilHaversineKm(u.last_lat, u.last_lng, u.mission_target_lat, u.mission_target_lng);
      const est = window.sabilRoadEstimate(straight, u.last_speed_kmh);
      if (est) {
        const kmStr = est.roadKm < 1 ? `${Math.round(est.roadKm * 1000)} m` : `${Math.round(est.roadKm)} km`;
        remText = ar
          ? `المتبقي نحو ${kmStr} · الوصول المتوقع ${window.sabilFmtEta(est.mins, true)}`
          : `~${kmStr} remaining · ETA ${window.sabilFmtEta(est.mins, false)}`;
      }
    }

    const originMatch = typeof window.sabilWaypointMatch === "function" ? window.sabilWaypointMatch(u.mission_origin_name, u.mission_origin_lat, u.mission_origin_lng) : null;
    const targetMatch = typeof window.sabilWaypointMatch === "function" ? window.sabilWaypointMatch(u.mission_target_name, u.mission_target_lat, u.mission_target_lng) : null;
    const wpOptsOrigin = typeof window.sabilWaypointOptionsHtml === "function" ? window.sabilWaypointOptionsHtml(ar, tr("Optional — Departure point", "اختياري — نقطة الانطلاق")) : "";
    const wpOptsTarget = typeof window.sabilWaypointOptionsHtml === "function" ? window.sabilWaypointOptionsHtml(ar, tr("Select destination in Libya…", "اختر الوجهة في ليبيا…")) : "";

    const traccarUrl = u.traccar_url || `${API}/gps/traccar`;
    const owntracksUrl = u.owntracks_url || `${API}/gps/owntracks?token=${encodeURIComponent(u.gps_token || "")}`;

    mount.innerHTML = `
      <article class="st-card">
        <div class="st-card-head">
          <div>
            <div class="st-kicker">${tr("MISSION ROUTE & TARGET", "مسار المهمة والوجهة الحالية")}</div>
            <h3>${tr("Where are you heading?", "إلى أين تتجه الآن؟")}</h3>
            <p class="st-muted">${tr(
              "Set your departure and target destination (e.g. Tripoli → Leptis Magna) so SABIL Admin sees both your live GPS location and where you are headed.",
              "حدد نقطة الانطلاق والوجهة (مثلاً: طرابلس ← لبدة الكبرى) لتظهر للإدارة نقطة موقعك الحالية والوجهة المتجه إليها والمسافة المتبقية."
            )}</p>
          </div>
          ${hasMission ? `<span class="st-badge st-badge-in_progress">${tr("MISSION ACTIVE", "وجهة نشطة")}</span>` : `<span class="st-badge st-badge-assigned">${tr("NO TARGET SET", "بدون وجهة")}</span>`}
        </div>

        ${
          hasMission
            ? `<div class="st-mission-banner">
                <div>
                  <strong>🎯 ${esc(u.mission_origin_name ? `${u.mission_origin_name} → ${u.mission_target_name}` : u.mission_target_name)}</strong>
                  <small>${esc(remText || tr("Destination pinned on Admin Live Map", "الوجهة مثبتة على خريطة المتابعة المباشرة بالإدارة"))}</small>
                </div>
                <button type="button" class="st-btn st-btn-sm st-btn-gold" id="stClearMissionBtn">${tr("Arrived / Clear target", "وصلت / إنهاء الوجهة")}</button>
              </div>`
            : ""
        }

        <form id="stMissionForm" class="st-inline-form">
          <label class="st-field">
            <span>${tr("Departing from (Origin)", "نقطة الانطلاق (من)")}</span>
            <select id="stMissionOrigin">${wpOptsOrigin}</select>
          </label>
          <label class="st-field">
            <span>${tr("Heading to (Mission Target) *", "الوجهة المستهدفة (إلى) *")}</span>
            <select id="stMissionTarget" required>${wpOptsTarget}</select>
          </label>
          <div class="st-wide" style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="submit" class="st-btn st-btn-primary" id="stSaveMissionBtn">${tr("Update live mission target", "حفظ الوجهة على الخريطة")}</button>
          </div>
        </form>
      </article>

      <article class="st-card">
        <div class="st-card-head">
          <div>
            <div class="st-kicker">${tr("LIVE DUTY GPS TELEMETRY", "البث المباشر للموقع أثناء الخدمة")}</div>
            <h3>${tr("Browser Live GPS Sharing", "تتبع GPS المباشر من المتصفح")}</h3>
            <p class="st-muted">${tr(
              "Streams your position while this page is open. Keep screen awake on dashboard mounts, or set up Traccar Client below for screen-locked background tracking.",
              "يرسل موقعك تلقائياً ما دامت هذه الصفحة مفتوحة. فعّل «إبقاء الشاشة مضاءة» على حامل السيارة، أو اضبط تطبيق Traccar Client أدناه للتتبع في الخلفية والشاشة مغلقة."
            )}</p>
          </div>
          <span class="st-badge ${isWebActive || isFresh ? "st-badge-completed" : "st-badge-assigned"}">${
            isWebActive
              ? tr("WEB GPS LIVE", "بث مباشر فعّال")
              : isFresh
              ? tr(`LIVE (${(u.last_gps_source || "GPS").toUpperCase()})`, `متصل (${u.last_gps_source || "GPS"})`)
              : tr("STANDBY", "في وضع الاستعداد")
          }</span>
        </div>

        <div class="st-gps-grid">
          <div class="st-gps-stat">
            <small>${tr("Coordinates", "الإحداثيات")}</small>
            <strong dir="ltr">${hasFix ? `${Number(u.last_lat).toFixed(4)}, ${Number(u.last_lng).toFixed(4)}` : "—"}</strong>
          </div>
          <div class="st-gps-stat">
            <small>${tr("Speed", "السرعة")}</small>
            <strong dir="ltr">${u.last_speed_kmh != null ? `${Math.round(u.last_speed_kmh)} km/h` : "—"}</strong>
          </div>
          <div class="st-gps-stat">
            <small>${tr("Accuracy / Source", "الدقة / المصدر")}</small>
            <strong>${u.last_accuracy != null ? `±${Math.round(u.last_accuracy)}m` : "—"}${u.last_gps_source ? ` · ${esc(u.last_gps_source)}` : ""}</strong>
          </div>
          <div class="st-gps-stat">
            <small>${tr("Last synced", "آخر تحديث")}</small>
            <strong>${esc(fmtAgo(u.last_gps_at))}</strong>
          </div>
        </div>

        ${state.gpsErr ? `<p class="st-err">${esc(state.gpsErr)}</p>` : ""}

        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          ${
            isWebActive
              ? `<button type="button" class="st-btn st-btn-danger" id="stStopGpsBtn">${tr("Stop Web GPS Sharing", "إيقاف التتبع من المتصفح")}</button>`
              : `<button type="button" class="st-btn st-btn-live" id="stStartGpsBtn">${tr("Start Live Web GPS", "بدء التتبع المباشر الآن")}</button>`
          }
          <button type="button" class="st-btn st-btn-outline" id="stOnePingBtn">${tr("Send 1-Tap Location Ping", "إرسال موقعي الآن (نقرة واحدة)")}</button>
          <label class="st-checkbox-line">
            <input type="checkbox" id="stKeepAwake" ${state.gpsKeepAwake ? "checked" : ""}/>
            <span>${tr("Keep phone screen awake while driving", "إبقاء شاشة الهاتف مضاءة أثناء القيادة")}</span>
          </label>
        </div>
      </article>

      <article class="st-card">
        <div class="st-card-head">
          <div>
            <div class="st-kicker">${tr("SCREEN-LOCKED & OFFLINE BACKGROUND TRACKING", "التتبع في الخلفية والشاشة مغلقة")}</div>
            <h3>${tr("Background GPS Setup (Traccar Client — Android & iOS)", "إعداد التتبع المستمر في الخلفية (Traccar Client)")}</h3>
            <p class="st-muted">${tr(
              "Install the free Traccar Client app on your phone so SABIL Operations receives your position even when your phone is locked or switches apps—and buffers points offline in remote desert zones until signal returns.",
              "ثبّت تطبيق Traccar Client المجاني (أندرويد / آيفون) لاستمرار إرسال موقعك حتى مع قفل الشاشة أو استخدام تطبيقات أخرى، مع حفظ المسار تلقائياً في المناطق الصحراوية ضعيفة التغطية وإرساله فور عودة الإشارة."
            )}</p>
          </div>
          <span class="st-badge st-badge-accepted">${tr("BACKGROUND READY", "جاهز للخلفية")}</span>
        </div>

        <div class="st-section-box">
          <div class="st-section-title">${tr("Your Personal Background GPS Credentials", "بيانات الربط الخاصة بحسابك")}</div>
          <label class="st-field">
            <span>${tr("1. Server URL (paste into Traccar Client → Server URL)", "1. رابط الخادم (الصقه في خانة Server URL بتطبيق Traccar Client)")}</span>
            <div class="st-copy-row">
              <input type="text" readonly dir="ltr" value="${esc(traccarUrl)}"/>
              <button type="button" class="st-btn st-btn-sm st-btn-primary" data-copy-val="${esc(traccarUrl)}">${tr("Copy URL", "نسخ الرابط")}</button>
            </div>
          </label>
          <label class="st-field">
            <span>${tr("2. Device Identifier (paste into Traccar Client → Device identifier)", "2. معرّف الجهاز (الصقه في خانة Device identifier)")}</span>
            <div class="st-copy-row">
              <input type="text" readonly dir="ltr" value="${esc(u.gps_token || "")}"/>
              <button type="button" class="st-btn st-btn-sm st-btn-gold" data-copy-val="${esc(u.gps_token || "")}">${tr("Copy Device ID", "نسخ المعرّف")}</button>
            </div>
          </label>
          <details style="margin-top:4px">
            <summary style="cursor:pointer;font-size:12px;font-weight:700;color:var(--navy)">${tr("Alternative: OwnTracks HTTP Endpoint", "بديل: رابط تطبيق OwnTracks")}</summary>
            <div class="st-copy-row" style="margin-top:8px">
              <input type="text" readonly dir="ltr" value="${esc(owntracksUrl)}"/>
              <button type="button" class="st-btn st-btn-sm st-btn-outline" data-copy-val="${esc(owntracksUrl)}">${tr("Copy", "نسخ")}</button>
            </div>
          </details>
        </div>

        <ol class="st-steps-ol">
          <li>${tr("Download <strong>Traccar Client</strong> (free on Google Play or Apple App Store).", "حمّل تطبيق <strong>Traccar Client</strong> المجاني من متجر Google Play أو App Store.")}</li>
          <li>${tr("Paste the <strong>Server URL</strong> and your personal <strong>Device Identifier</strong> above. Set Frequency to <code>30</code> seconds and Location Accuracy to <strong>High</strong>.", "الصق <strong>رابط الخادم</strong> و<strong>معرّف الجهاز</strong> أعلاه، واضبط التردد على <code>30</code> ثانية والدقة على <strong>High</strong>.")}</li>
          <li>${tr("Allow Location Permission <strong>Always</strong> (for background tracking) and toggle <strong>Service Status → ON</strong> when starting your shift. Turn it <strong>OFF</strong> when Off Duty.", "اسمح بإذن الموقع <strong>دائماً (Always)</strong> للتتبع في الخلفية، ثم شغّل <strong>Service Status</strong> عند بدء المناوبة وأوقفه عند انتهاء الخدمة.")}</li>
        </ol>
      </article>
    `;

    const origSel = $("#stMissionOrigin", mount);
    const targSel = $("#stMissionTarget", mount);
    if (origSel && originMatch) origSel.value = originMatch.id;
    if (targSel && targetMatch) targSel.value = targetMatch.id;

    $("#stStartGpsBtn", mount)?.addEventListener("click", startWebGps);
    $("#stStopGpsBtn", mount)?.addEventListener("click", () => {
      stopWebGps(true);
      notify(tr("Live Web GPS stopped.", "تم إيقاف البث المباشر."));
    });
    $("#stOnePingBtn", mount)?.addEventListener("click", sendOneTapPing);
    $("#stKeepAwake", mount)?.addEventListener("change", (e) => {
      state.gpsKeepAwake = e.target.checked;
      if (state.gpsWatchId !== null) {
        if (state.gpsKeepAwake) requestWakeLock();
        else releaseWakeLock();
      }
    });

    mount.querySelectorAll("[data-copy-val]").forEach((btn) =>
      btn.addEventListener("click", () =>
        copyText(btn.dataset.copyVal, tr("Copied to clipboard!", "تم النسخ إلى الحافظة!"))
      )
    );

    $("#stClearMissionBtn", mount)?.addEventListener("click", async (e) => {
      e.target.disabled = true;
      try {
        await api("/staff-api/mission", { method: "POST", body: JSON.stringify({ clear: true }) });
        Object.assign(state.staff, {
          mission_origin_name: null,
          mission_origin_lat: null,
          mission_origin_lng: null,
          mission_target_name: null,
          mission_target_lat: null,
          mission_target_lng: null,
          mission_assignment_id: null,
        });
        notify(tr("Mission target cleared!", "تم إنهاء الوجهة الحالية!"));
        renderProfileHeader();
        renderGpsPanel();
      } catch (err) {
        notify(err.message);
      } finally {
        e.target.disabled = false;
      }
    });

    $("#stMissionForm", mount)?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const origWp = window.sabilWaypointById?.($("#stMissionOrigin", mount).value);
      const targWp = window.sabilWaypointById?.($("#stMissionTarget", mount).value);
      if (!targWp) {
        notify(tr("Select your destination first.", "اختر الوجهة المستهدفة أولاً."));
        return;
      }
      const btn = $("#stSaveMissionBtn", mount);
      btn.disabled = true;
      try {
        await api("/staff-api/mission", {
          method: "POST",
          body: JSON.stringify({
            origin_name: origWp ? origWp.en : null,
            origin_lat: origWp ? origWp.lat : null,
            origin_lng: origWp ? origWp.lng : null,
            target_name: targWp.en,
            target_lat: targWp.lat,
            target_lng: targWp.lng,
          }),
        });
        Object.assign(state.staff, {
          mission_origin_name: origWp ? origWp.en : null,
          mission_origin_lat: origWp ? origWp.lat : null,
          mission_origin_lng: origWp ? origWp.lng : null,
          mission_target_name: targWp.en,
          mission_target_lat: targWp.lat,
          mission_target_lng: targWp.lng,
        });
        notify(tr("Mission destination synced to Admin Map!", "تم تحديث وجهتك على خريطة الإدارة!"));
        renderProfileHeader();
        renderGpsPanel();
      } catch (err) {
        notify(err.message);
      } finally {
        btn.disabled = false;
      }
    });
  }

  function renderWorkspace() {
    renderProfileHeader();
    renderJobs();
    renderGpsPanel();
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
    await stopWebGps(true);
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
        if (res.availability === "off_duty") {
          await stopWebGps(false);
          state.staff.gps_sharing = 0;
        }
        renderProfileHeader();
        if (state.tab === "gps") renderGpsPanel();
        notify(
          res.availability === "off_duty"
            ? tr("Marked Off Duty & paused Web GPS.", "تم التبديل إلى «خارج الخدمة» وإيقاف التتبع.")
            : tr("Availability updated live!", "تم تحديث حالة التوفر فوراً!")
        );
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
