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
    jobFilter: "active",
    enqStatus: "all",
    evStatus: "open",
    search: {},
    schedMonth: new Date().toISOString().slice(0, 7),
    schedule: { assignments: [], reservations: [], staffList: [], daysInMonth: 30 },
    schedFilter: "all",
    schedStaffId: "",
    schedBookOpen: false,
    schedBookDraft: null,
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
    ["submitted_to_sabil", "Submitted to SABIL", "مُقدَّم إلى سبيل"],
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

  const QUEUE_KEY = "sabil_staff_queue_v1";
  function readQueue() {
    try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch { return []; }
  }
  function saveQueue(q) {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(0, 50))); } catch {}
    renderQueueBar();
  }
  function renderQueueBar() {
    const bar = $("#stQueueBar");
    if (!bar) return;
    const q = readQueue();
    const offline = typeof navigator !== "undefined" && navigator.onLine === false;
    if (!q.length && !offline) { bar.classList.add("hidden"); return; }
    bar.classList.remove("hidden");
    const msg = $("#stQueueMsg");
    if (msg) {
      msg.textContent = offline
        ? tr(`Offline — ${q.length} update(s) queued and will sync when signal returns.`, `غير متصل — ${q.length} تحديث(ات) في الانتظار وستتم مزامنتها عند عودة الإشارة.`)
        : tr(`${q.length} queued update(s) waiting to sync.`, `${q.length} تحديث(ات) بانتظار المزامنة.`);
    }
    const btn = $("#stQueueSyncBtn");
    if (btn) {
      btn.textContent = tr("Sync now", "مزامنة الآن");
      btn.classList.toggle("hidden", offline || !q.length);
    }
  }
  async function apiQueued(path, options, label) {
    try {
      return await api(path, options);
    } catch (err) {
      if (!err.status || (typeof navigator !== "undefined" && navigator.onLine === false)) {
        const q = readQueue();
        q.push({ path, method: options.method || "POST", body: options.body, label: label || path, ts: Date.now() });
        saveQueue(q);
        notify(tr("Offline — saved to sync queue.", "غير متصل — تم الحفظ في قائمة المزامنة."));
        return { queued: true };
      }
      throw err;
    }
  }
  async function flushQueue() {
    const q = readQueue();
    if (!q.length || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
    const rem = [];
    let synced = 0;
    for (const item of q) {
      try {
        await api(item.path, { method: item.method, body: item.body });
        synced++;
      } catch (err) {
        if (!err.status) rem.push(item);
      }
    }
    saveQueue(rem);
    if (synced) {
      notify(tr(`Synced ${synced} queued update(s)!`, `تمت مزامنة ${synced} تحديث(ات)!`));
      loadAllData().catch(() => {});
    }
  }
  function compressPhoto(file, maxDim = 1280, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error(tr("Could not read image.", "تعذر قراءة الصورة.")));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error(tr("Invalid image file.", "ملف صورة غير صالح.")));
        img.onload = () => {
          let w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const c = document.createElement("canvas");
          c.width = w; c.height = h;
          c.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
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
    if ($("#stPwBtn")) $("#stPwBtn").textContent = tr("Password", "كلمة المرور");
    if ($("#stSchedHeading")) $("#stSchedHeading").textContent = tr("Monthly Schedule & Reservations", "الجدول الشهري والحجوزات");
    if ($("#stSchedSub")) $("#stSchedSub").textContent = tr("Your assigned trips and division resource bookings for the selected month.", "مهامك المسندة وحجوزات الموارد للشهر المحدد.");
    if ($("#stPwTitle")) $("#stPwTitle").textContent = tr("Change Password", "تغيير كلمة المرور");
    if ($("#stPwCurLbl")) $("#stPwCurLbl").textContent = tr("Current password", "كلمة المرور الحالية");
    if ($("#stPwNewLbl")) $("#stPwNewLbl").textContent = tr("New password (min 8 characters)", "كلمة المرور الجديدة (8 أحرف على الأقل)");
    if ($("#stPwConfLbl")) $("#stPwConfLbl").textContent = tr("Confirm new password", "تأكيد كلمة المرور الجديدة");
    if ($("#stPwCancel")) $("#stPwCancel").textContent = tr("Cancel", "إلغاء");
    if ($("#stPwSubmit")) $("#stPwSubmit").textContent = tr("Update password", "تحديث كلمة المرور");
    $("#stOpsLabel").textContent = tr("SABIL OPS", "عمليات سبيل");
    $("#stOpsCall span").textContent = tr("Call Ops", "اتصل بالعمليات");
    $("#stOpsWa span").textContent = tr("WhatsApp Ops", "واتساب العمليات");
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
    if ($("#paneSchedule")) $("#paneSchedule").classList.toggle("hidden", tab !== "schedule");
    if (tab === "schedule") loadSchedule();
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
    if ($("#tabSchedule")) $("#tabSchedule").innerHTML = `${tr("Calendar", "التقويم")} <span class="st-count" id="cntSched">${(state.schedule.assignments || []).length + (state.schedule.reservations || []).length}</span>`;
    $("#tabGps").innerHTML = `${tr("Live GPS & Route", "التتبع والمسار")} <span class="st-count" id="cntGps">${liveNow ? tr("LIVE", "مباشر") : tr("OFF", "متوقف")}</span>`;
    $("#tabEnquiries").innerHTML = `${tr("Division Enquiries", "استفسارات القطاع")} <span class="st-count" id="cntEnq">${state.enquiries.length}</span>`;
    $("#tabEvisa").innerHTML = `${tr("eVisa Desk", "مكتب التأشيرة")} <span class="st-count" id="cntEvisa">${state.evisa.length}</span>`;
    $("#tabEquipment").innerHTML = `${tr("Equipment Stock", "مخزون المعدات")} <span class="st-count" id="cntEq">${state.equipment.length}</span>`;
    $("#tabFleet").innerHTML = `${tr("Fleet Stock", "أسطول المركبات")} <span class="st-count" id="cntFleet">${state.fleet.length}</span>`;
  }

  // ---------- Shared helpers: contact links, search toolbars ----------
  const OPS_PHONE = "+218910640201";
  function phoneDigits(v) {
    let d = String(v || "").replace(/[^\d+]/g, "");
    if (!d) return "";
    if (d.startsWith("+")) d = d.slice(1);
    else if (d.startsWith("00")) d = d.slice(2);
    else if (d.startsWith("0") && d.length >= 9 && d.length <= 10) d = "218" + d.slice(1);
    return d.replace(/\D/g, "");
  }
  function extractEmail(v) {
    const m = String(v || "").match(/[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+/);
    return m ? m[0] : "";
  }
  function extractPhone(v) {
    const m = String(v || "").match(/\+?[\d][\d\s\-()]{6,}\d/);
    return m ? m[0] : "";
  }
  function contactLinks({ phone, email, name }) {
    const out = [];
    const d = phoneDigits(phone);
    if (d && d.length >= 8) {
      out.push(`<a class="st-qa st-qa-call" href="tel:+${d}">📞 ${tr("Call", "اتصال")}</a>`);
      out.push(`<a class="st-qa st-qa-wa" href="https://wa.me/${d}" target="_blank" rel="noopener">💬 WhatsApp</a>`);
    }
    if (email) {
      out.push(`<a class="st-qa st-qa-mail" href="mailto:${esc(email)}?subject=${encodeURIComponent("SABIL — " + (name || ""))}">✉️ ${tr("Email", "بريد")}</a>`);
    }
    return out.join("");
  }
  function mapsDirUrl(lat, lng, q) {
    if (lat !== null && lat !== undefined && lng !== null && lng !== undefined && lat !== "" && lng !== "") {
      return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lat + "," + lng)}`;
    }
    return q ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q + ", Libya")}` : "";
  }
  function matchesSearch(key, fields) {
    const q = (state.search[key] || "").trim().toLowerCase();
    if (!q) return true;
    return fields.map((f) => String(f ?? "")).join(" ").toLowerCase().includes(q);
  }
  // Toolbar input is created once and never re-rendered, so typing keeps focus; only chips re-render.
  function mountToolbar(key, listSel, { placeholder, chips, active, onChip, onSearch }) {
    const list = $(listSel);
    if (!list) return;
    let bar = document.getElementById(`stTb_${key}`);
    if (!bar) {
      bar = document.createElement("div");
      bar.id = `stTb_${key}`;
      bar.className = "st-toolbar";
      bar.innerHTML = `<input type="search" class="st-search" autocomplete="off"/><div class="st-toolbar-chips"></div>`;
      list.parentNode.insertBefore(bar, list.previousElementSibling && list.previousElementSibling.classList.contains("st-meta-chips") ? list.previousElementSibling : list);
      const inp = bar.querySelector(".st-search");
      inp.value = state.search[key] || "";
      inp.addEventListener("input", () => {
        state.search[key] = inp.value;
        onSearch();
      });
    }
    const inp = bar.querySelector(".st-search");
    inp.placeholder = placeholder;
    inp.setAttribute("aria-label", placeholder);
    const chipWrap = bar.querySelector(".st-toolbar-chips");
    if (chips && chips.length) {
      chipWrap.innerHTML = chips
        .map(([val, label, cnt]) => `<button type="button" class="st-step-btn ${active === val ? "active" : ""}" data-tb-chip="${esc(val)}">${esc(label)}${cnt !== undefined ? ` (${cnt})` : ""}</button>`)
        .join("");
      chipWrap.querySelectorAll("[data-tb-chip]").forEach((b) => b.addEventListener("click", () => onChip(b.dataset.tbChip)));
    } else {
      chipWrap.innerHTML = "";
    }
  }

  // ---------- Jobs ----------
  const ACTIVE_JOB = ["assigned", "accepted", "in_progress"];
  const MILESTONES = [
    ["picked_up", "Guests picked up", "تم استقبال الضيوف", "🧳"],
    ["departed", "Departed", "انطلقنا", "🚙"],
    ["arrived_site", "Arrived at site", "وصلنا إلى الموقع", "🏛️"],
    ["rest_stop", "Rest / lunch stop", "استراحة / غداء", "☕"],
    ["delay", "Traffic / checkpoint delay", "تأخير مروري / نقطة تفتيش", "⏳"],
    ["dropped_off", "Dropped off safely", "تم توصيل الضيوف بأمان", "✅"],
  ];
  const INCIDENT_TYPES = [
    ["vehicle", "Vehicle issue", "عطل في المركبة"],
    ["checkpoint", "Checkpoint delay", "تأخير في نقطة تفتيش"],
    ["traffic", "Heavy traffic / road closure", "ازدحام / إغلاق طريق"],
    ["guest_medical", "Guest assistance / medical", "مساعدة ضيف / حالة طبية"],
    ["other", "Other issue", "مشكلة أخرى"],
  ];
  function gpsPayload(payload) {
    if (state.gpsLastPos) {
      payload.lat = state.gpsLastPos.lat;
      payload.lng = state.gpsLastPos.lng;
      payload.accuracy = state.gpsLastPos.accuracy;
    }
    return payload;
  }
  function quickFix() {
    // Try a one-off GPS fix (max 6s) so milestones/incidents carry a location even when live GPS is off.
    return new Promise((resolve) => {
      if (state.gpsLastPos && (state.gpsWatchId !== null || Date.now() - (state.gpsLastPos.ts || 0) < 3 * 60 * 1000)) return resolve();
      if (!("geolocation" in navigator)) return resolve();
      let done = false;
      const t = setTimeout(() => { if (!done) { done = true; resolve(); } }, 6000);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (done) return;
          done = true;
          clearTimeout(t);
          state.gpsLastPos = { ...(state.gpsLastPos || {}), lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy, ts: Date.now() };
          resolve();
        },
        () => { if (!done) { done = true; clearTimeout(t); resolve(); } },
        { enableHighAccuracy: true, timeout: 5500, maximumAge: 120000 }
      );
    });
  }
  async function postCheckin(id, payload) {
    await quickFix();
    return apiQueued(`/staff-api/assignments/${id}/checkin`, { method: "POST", body: JSON.stringify(gpsPayload(payload)) }, "check-in");
  }

  function renderJobs() {
    const wrap = $("#stJobsList");
    const all = state.jobs;
    const cnt = {
      active: all.filter((j) => ACTIVE_JOB.includes(j.status)).length,
      completed: all.filter((j) => j.status === "completed").length,
      all: all.length,
    };
    mountToolbar("jobs", "#stJobsList", {
      placeholder: tr("Search jobs, guests, routes…", "ابحث في المهام أو الضيوف أو المسارات…"),
      chips: [
        ["active", tr("Active", "النشطة"), cnt.active],
        ["completed", tr("Completed", "المكتملة"), cnt.completed],
        ["all", tr("All", "الكل"), cnt.all],
      ],
      active: state.jobFilter,
      onChip: (v) => { state.jobFilter = v; renderJobs(); },
      onSearch: () => renderJobs(),
    });
    if (!all.length) {
      wrap.innerHTML = `<div class="st-empty">${tr(
        "No jobs or trips are assigned to you right now. When Admin dispatches an assignment, it will appear here immediately.",
        "لا توجد مهام أو رحلات مسندة إليك حالياً. ستظهر هنا فور إسنادها من لوحة الإدارة."
      )}</div>`;
      return;
    }
    const jobs = all.filter((a) => {
      if (state.jobFilter === "active" && !ACTIVE_JOB.includes(a.status)) return false;
      if (state.jobFilter === "completed" && a.status !== "completed") return false;
      return matchesSearch("jobs", [a.assignment_number, a.title, a.division, a.guest_name, a.guest_contact, a.pickup_point, a.route_location, a.target_name, a.booking_number, a.brief_notes]);
    });
    if (!jobs.length) {
      wrap.innerHTML = `<div class="st-empty">${tr("No jobs match this filter.", "لا توجد مهام مطابقة لهذا الفلتر.")}</div>`;
      return;
    }
    wrap.innerHTML = jobs
      .map((a) => {
        const stPair = JOB_STATUS_MAP[a.status] || [a.status, a.status];
        const cl = Array.isArray(a.checklist) ? a.checklist : [];
        const doneCount = cl.filter((x) => x.done).length;
        const cks = Array.isArray(a.checkins) ? a.checkins : [];
        const isActive = ACTIVE_JOB.includes(a.status);
        const gEmail = extractEmail(a.guest_contact);
        const gPhone = extractPhone(a.guest_contact);
        const navUrl = mapsDirUrl(a.target_lat, a.target_lng, a.route_location || a.target_name || a.pickup_point);
        const pickUrl = a.pickup_point ? mapsDirUrl(null, null, a.pickup_point) : "";
        const doneMs = new Set(cks.filter((c) => c.checkin_type === "milestone").map((c) => String(c.message || "").split(" · ")[0]));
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

          <div class="st-quick-actions">
            ${contactLinks({ phone: gPhone, email: gEmail, name: a.assignment_number })}
            ${pickUrl ? `<a class="st-qa st-qa-nav" href="${esc(pickUrl)}" target="_blank" rel="noopener">📍 ${tr("Pickup route", "طريق الاستقبال")}</a>` : ""}
            ${navUrl ? `<a class="st-qa st-qa-nav" href="${esc(navUrl)}" target="_blank" rel="noopener">🧭 ${tr("Navigate", "الملاحة")}</a>` : ""}
          </div>

          ${a.brief_notes ? `<div class="st-section-box"><div class="st-section-title">${tr("Operational brief", "تفاصيل المهمة")}</div><p class="st-muted" style="white-space:pre-line">${esc(a.brief_notes)}</p></div>` : ""}

          <div>
            <div class="st-section-title" style="margin-bottom:8px">${tr("Update live job status (syncs linked booking)", "تحديث حالة المهمة (يتزامن مع الحجز المرتبط)")}</div>
            <div class="st-status-steps">
              <button class="st-step-btn ${a.status === "accepted" ? "active" : ""}" data-job-status="${esc(a.id)}" data-next="accepted" type="button">1. ${tr("Accept job", "قبول المهمة")}</button>
              <button class="st-step-btn ${a.status === "in_progress" ? "active" : ""}" data-job-status="${esc(a.id)}" data-next="in_progress" type="button">2. ${tr("In progress", "قيد التنفيذ")}</button>
              <button class="st-step-btn ${a.status === "completed" ? "active" : ""}" data-job-status="${esc(a.id)}" data-next="completed" type="button">3. ${tr("Mark completed", "إتمام المهمة")}</button>
            </div>
          </div>

          ${
            isActive
              ? `<div class="st-section-box">
                  <div class="st-section-title"><span>${tr("One-tap trip milestones", "محطات الرحلة بلمسة واحدة")}</span><span class="st-muted" style="font-weight:500">${tr("GPS attached when available", "يُرفق الموقع عند توفره")}</span></div>
                  <div class="st-milestones">
                    ${MILESTONES.map(
                      ([k, en, ar, ic]) =>
                        `<button type="button" class="st-ms-btn ${doneMs.has(en) ? "done" : ""}" data-ms-job="${esc(a.id)}" data-ms-key="${k}">${ic} ${esc(tr(en, ar))}</button>`
                    ).join("")}
                  </div>
                </div>`
              : ""
          }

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
                    .slice(0, 8)
                    .map(
                      (c) => `<div class="st-log-item ${c.checkin_type === "incident" ? "st-log-incident" : c.checkin_type === "milestone" ? "st-log-milestone" : ""}"><span>${c.checkin_type === "incident" ? "🚨 " : c.checkin_type === "milestone" ? "🚩 " : ""}<strong>${esc(c.staff_name || "")}:</strong> ${esc(c.message)}${c.lat !== null && c.lat !== undefined ? ` <a href="https://www.google.com/maps?q=${esc(c.lat)},${esc(c.lng)}" target="_blank" rel="noopener" title="${tr("Location", "الموقع")}">📍</a>` : ""}</span><small dir="ltr">${esc(
                        (c.created_at || "").slice(0, 16).replace("T", " ")
                      )}</small></div>`
                    )
                    .join("")}</div>`
                : ""
            }
          </div>

          <div class="st-section-box">
            <div class="st-section-title"><span>📷 ${tr("Photo proof", "صور إثبات ميداني")}</span><span>${(a.photos || []).length}</span></div>
            <div class="st-photo-row">
              <input type="text" data-ph-cap="${esc(a.id)}" maxlength="180" placeholder="${tr("Caption (optional, e.g. Arrival at site)", "وصف الصورة (اختياري)")}" style="flex:1;min-width:140px"/>
              <label class="st-btn st-btn-sm" style="cursor:pointer">📷 ${tr("Take / upload photo", "التقاط / رفع صورة")}<input type="file" accept="image/*" capture="environment" data-ph-file="${esc(a.id)}" hidden/></label>
            </div>
            ${
              (a.photos || []).length
                ? `<div class="st-photo-strip">${a.photos
                    .map((ph) => `<a class="st-photo-thumb" href="${API}/staff-api/files/${encodeURIComponent(ph.id)}" target="_blank" rel="noopener">🖼️ ${esc(ph.label || ph.original_name || "Photo")} ↗</a>`)
                    .join("")}</div>`
                : ""
            }
          </div>

          <div class="st-section-box">
            <div class="st-section-title">${tr("Private field notes (visible to Admin only)", "ملاحظات ميدانية خاصة (تظهر للإدارة فقط)")}</div>
            <textarea rows="2" data-fn-input="${esc(a.id)}" maxlength="4000" placeholder="${tr("Fuel, mileage, guest preferences, follow-ups…", "الوقود، المسافة، تفضيلات الضيوف، متابعات…")}">${esc(a.field_notes || "")}</textarea>
            <div style="margin-top:6px"><button class="st-btn st-btn-sm" data-fn-save="${esc(a.id)}" type="button">${tr("Save notes", "حفظ الملاحظات")}</button></div>
          </div>

          ${
            isActive
              ? `<div class="st-incident">
                  <button type="button" class="st-btn st-btn-sm st-btn-danger" data-inc-toggle="${esc(a.id)}">🚨 ${tr("Report delay / issue", "الإبلاغ عن تأخير / مشكلة")}</button>
                  <div class="st-incident-form hidden" data-inc-form="${esc(a.id)}">
                    <label class="st-field">
                      <span>${tr("Issue type", "نوع المشكلة")}</span>
                      <select data-inc-type="${esc(a.id)}">
                        ${INCIDENT_TYPES.map(([k, en, ar]) => `<option value="${k}">${esc(tr(en, ar))}</option>`).join("")}
                      </select>
                    </label>
                    <label class="st-field">
                      <span>${tr("What happened? (ETA impact, help needed)", "ماذا حدث؟ (تأثيره على الوصول، المساعدة المطلوبة)")}</span>
                      <textarea rows="2" maxlength="1200" data-inc-note="${esc(a.id)}"></textarea>
                    </label>
                    <p class="st-muted" style="margin:0;font-size:12px">${tr("SABIL Operations is alerted by email immediately with your GPS location. For emergencies, also call Ops.", "سيتم تنبيه عمليات سبيل بالبريد فوراً مع موقعك. في الحالات الطارئة اتصل بالعمليات أيضاً.")}</p>
                    <div style="display:flex;gap:8px;flex-wrap:wrap">
                      <button type="button" class="st-btn st-btn-sm st-btn-danger" data-inc-send="${esc(a.id)}">${tr("Send alert to Ops", "إرسال التنبيه للعمليات")}</button>
                      <a class="st-qa st-qa-call" href="tel:${OPS_PHONE}">📞 ${tr("Call Ops", "اتصل بالعمليات")}</a>
                    </div>
                  </div>
                </div>`
              : ""
          }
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
            body: JSON.stringify(gpsPayload({ message, checkin_type: "field_update" })),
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

    // One-tap milestones (bilingual message so the client hub reads well in both languages)
    wrap.querySelectorAll("[data-ms-job]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const ms = MILESTONES.find((m) => m[0] === btn.dataset.msKey);
        if (!ms) return;
        btn.disabled = true;
        try {
          await postCheckin(btn.dataset.msJob, { message: `${ms[1]} · ${ms[2]}`, checkin_type: "milestone" });
          notify(tr(`Milestone logged: ${ms[1]}`, `تم تسجيل المحطة: ${ms[2]}`));
          await loadAllData();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );

    // Camera photo proof upload
    wrap.querySelectorAll("[data-ph-file]").forEach((inp) =>
      inp.addEventListener("change", async () => {
        const file = inp.files && inp.files[0];
        if (!file) return;
        const id = inp.dataset.phFile;
        const capInp = wrap.querySelector(`[data-ph-cap="${id}"]`);
        const caption = (capInp?.value || "").trim();
        notify(tr("Compressing & uploading photo…", "جارٍ ضغط ورفع الصورة…"));
        try {
          const data_url = await compressPhoto(file);
          await api(`/staff-api/assignments/${id}/photo`, {
            method: "POST",
            body: JSON.stringify({ data_url, caption }),
          });
          if (capInp) capInp.value = "";
          inp.value = "";
          notify(tr("Photo proof uploaded!", "تم رفع صورة الإثبات!"));
          await loadAllData();
        } catch (err) {
          notify(err.message);
        }
      })
    );

    // Private field notes
    wrap.querySelectorAll("[data-fn-save]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.fnSave;
        const field_notes = wrap.querySelector(`[data-fn-input="${id}"]`).value;
        btn.disabled = true;
        try {
          await api(`/staff-api/assignments/${id}`, { method: "PATCH", body: JSON.stringify({ field_notes }) });
          const job = state.jobs.find((j) => j.id === id);
          if (job) job.field_notes = field_notes;
          notify(tr("Field notes saved.", "تم حفظ الملاحظات الميدانية."));
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );

    // Incident / delay reporting
    wrap.querySelectorAll("[data-inc-toggle]").forEach((btn) =>
      btn.addEventListener("click", () => {
        wrap.querySelector(`[data-inc-form="${btn.dataset.incToggle}"]`)?.classList.toggle("hidden");
      })
    );
    wrap.querySelectorAll("[data-inc-send]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const id = btn.dataset.incSend;
        const type = INCIDENT_TYPES.find((t) => t[0] === wrap.querySelector(`[data-inc-type="${id}"]`).value) || INCIDENT_TYPES[4];
        const note = wrap.querySelector(`[data-inc-note="${id}"]`).value.trim();
        if (!confirm(tr("Send this incident alert to SABIL Operations now?", "هل تريد إرسال تنبيه المشكلة إلى عمليات سبيل الآن؟"))) return;
        btn.disabled = true;
        try {
          await postCheckin(id, { message: `[${type[1]}] ${note || type[1]}`, checkin_type: "incident" });
          notify(tr("Incident sent — Operations has been alerted.", "تم إرسال البلاغ وتنبيه العمليات."));
          await loadAllData();
        } catch (err) {
          notify(err.message);
        } finally {
          btn.disabled = false;
        }
      })
    );
  }

  // ---------- Enquiries ----------
  function renderEnquiries() {
    const wrap = $("#stEnqList");
    const all = state.enquiries;
    mountToolbar("enq", "#stEnqList", {
      placeholder: tr("Search name, email, phone, subject…", "ابحث بالاسم أو البريد أو الهاتف أو الموضوع…"),
      chips: [["all", tr("All", "الكل"), all.length], ...ENQ_STATUSES.map(([v, en, ar]) => [v, tr(en, ar), all.filter((e) => e.status === v).length])],
      active: state.enqStatus,
      onChip: (v) => { state.enqStatus = v; renderEnquiries(); },
      onSearch: () => renderEnquiries(),
    });
    if (!all.length) {
      wrap.innerHTML = `<div class="st-empty">${tr("No enquiries in your assigned division queue.", "لا توجد استفسارات في قطاعك حالياً.")}</div>`;
      return;
    }
    const items = all.filter(
      (e) => (state.enqStatus === "all" || e.status === state.enqStatus) && matchesSearch("enq", [e.full_name, e.email, e.phone, e.subject, e.message, e.division_name, e.assigned_to])
    );
    if (!items.length) {
      wrap.innerHTML = `<div class="st-empty">${tr("No enquiries match this filter.", "لا توجد استفسارات مطابقة لهذا الفلتر.")}</div>`;
      return;
    }
    wrap.innerHTML = items
      .map((e) => {
        const msg = e.message || "";
        const long = msg.length > 600;
        const stPair = (ENQ_STATUSES.find((s) => s[0] === e.status) || [e.status, e.status, e.status]).slice(1);
        return `<article class="st-card">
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
            <span class="st-badge st-badge-${esc(e.status)}">${esc(tr(stPair[0], stPair[1]))}</span>
          </div>
          <div class="st-quick-actions">${contactLinks({ phone: e.phone, email: e.email, name: e.subject || "Enquiry" })}</div>
          <div class="st-brief">
            <p class="st-muted" style="white-space:pre-line" data-brief-short="${esc(e.id)}">${esc(long ? msg.slice(0, 600) + "…" : msg)}</p>
            ${
              long
                ? `<p class="st-muted hidden" style="white-space:pre-line" data-brief-full="${esc(e.id)}">${esc(msg)}</p>
                   <button type="button" class="st-link-btn" data-brief-toggle="${esc(e.id)}">${tr("Read full brief ▾", "عرض التفاصيل كاملة ▾")}</button>`
                : ""
            }
          </div>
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
        </article>`;
      })
      .join("");

    wrap.querySelectorAll("[data-brief-toggle]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.briefToggle;
        const full = wrap.querySelector(`[data-brief-full="${id}"]`);
        const short = wrap.querySelector(`[data-brief-short="${id}"]`);
        const open = full.classList.contains("hidden");
        full.classList.toggle("hidden", !open);
        short.classList.toggle("hidden", open);
        btn.textContent = open ? tr("Show less ▴", "عرض أقل ▴") : tr("Read full brief ▾", "عرض التفاصيل كاملة ▾");
      })
    );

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

  // ---------- eVisa ----------
  function evisaLabel(st) {
    const p = EVISA_STATUSES.find((s) => s[0] === st);
    return p ? tr(p[1], p[2]) : String(st || "").replace(/_/g, " ");
  }
  function renderEvisa() {
    const wrap = $("#stEvisaList");
    const all = state.evisa;
    const OPEN = (a) => !["approved", "rejected", "withdrawn"].includes(a.status);
    mountToolbar("evisa", "#stEvisaList", {
      placeholder: tr("Search applicant, nationality, ref…", "ابحث بمقدم الطلب أو الجنسية أو المرجع…"),
      chips: [
        ["open", tr("Open", "المفتوحة"), all.filter(OPEN).length],
        ["all", tr("All", "الكل"), all.length],
        ...EVISA_STATUSES.filter(([v]) => all.some((a) => a.status === v)).map(([v, en, ar]) => [v, tr(en, ar), all.filter((a) => a.status === v).length]),
      ],
      active: state.evStatus,
      onChip: (v) => { state.evStatus = v; renderEvisa(); },
      onSearch: () => renderEvisa(),
    });
    if (!all.length) {
      wrap.innerHTML = `<div class="st-empty">${tr("No eVisa applications found.", "لا توجد طلبات تأشيرة إلكترونية حالياً.")}</div>`;
      return;
    }
    const items = all.filter((a) => {
      if (state.evStatus === "open" && !OPEN(a)) return false;
      if (!["open", "all"].includes(state.evStatus) && a.status !== state.evStatus) return false;
      return matchesSearch("evisa", [a.application_number, a.full_name, a.email, a.phone, a.nationality, a.country_of_residence, a.travel_purpose, a.authority_reference, a.entry_point]);
    });
    if (!items.length) {
      wrap.innerHTML = `<div class="st-empty">${tr("No applications match this filter.", "لا توجد طلبات مطابقة لهذا الفلتر.")}</div>`;
      return;
    }
    wrap.innerHTML = items
      .map((a) => {
        const evs = Array.isArray(a.events) ? a.events : [];
        return `<article class="st-card">
          <div class="st-card-head">
            <div>
              <div class="st-kicker">${esc(a.application_number)} · ${esc(a.travel_purpose || "")}</div>
              <h3>${esc(a.full_name)} (${esc(a.nationality)})</h3>
              <div class="st-meta-chips">
                <span class="st-chip">${tr("Residence", "الإقامة")}: ${esc(a.country_of_residence)}</span>
                ${a.intended_arrival_date ? `<span class="st-chip">📅 ${esc(a.intended_arrival_date)} → ${esc(a.intended_departure_date || "")}</span>` : ""}
                ${a.entry_point ? `<span class="st-chip">✈️ ${esc(a.entry_point)}</span>` : ""}
                ${a.email ? `<span class="st-chip" dir="ltr">${esc(a.email)}</span>` : ""}
                ${a.phone ? `<span class="st-chip" dir="ltr">${esc(a.phone)}</span>` : ""}
              </div>
            </div>
            <span class="st-badge st-badge-${esc(a.status)}">${esc(evisaLabel(a.status))}</span>
          </div>
          <div class="st-quick-actions">${contactLinks({ phone: a.phone, email: a.email, name: a.application_number })}</div>
          ${
            evs.length
              ? `<div class="st-section-box">
                  <div class="st-section-title">${tr("Recent timeline", "آخر التحديثات")}</div>
                  <ul class="st-timeline">
                    ${evs
                      .map(
                        (ev) => `<li>
                          <div><strong>${esc(ev.new_status ? evisaLabel(ev.new_status) : String(ev.event_type || "").replace(/_/g, " "))}</strong>${ev.visible_to_customer ? "" : ` <span class="st-chip" style="padding:1px 6px;font-size:10px">${tr("internal", "داخلي")}</span>`}</div>
                          ${ev.message ? `<div class="st-muted">${esc(ev.message)}</div>` : ""}
                          <small dir="ltr">${esc((ev.created_at || "").slice(0, 16).replace("T", " "))}${ev.created_by ? " · " + esc(ev.created_by) : ""}</small>
                        </li>`
                      )
                      .join("")}
                  </ul>
                </div>`
              : ""
          }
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
            <label class="st-field st-wide">
              <span>${tr("Internal notes (staff & Admin only)", "ملاحظات داخلية (للموظفين والإدارة فقط)")}</span>
              <textarea rows="2" data-ev-notes="${esc(a.id)}" maxlength="3000">${esc(a.internal_notes || "")}</textarea>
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
        </article>`;
      })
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
        const internal_notes = wrap.querySelector(`[data-ev-notes="${id}"]`).value;
        const send_email = wrap.querySelector(`[data-ev-mail="${id}"]`).checked;
        btn.disabled = true;
        try {
          const out = await api(`/staff-api/evisa/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ status, authority_reference, message, internal_notes, send_email, visible_to_customer: true }),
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

  // ---------- Smart multi-unit stock logic ----------
  // A status button moves ONE unit (e.g. 1 of 3 cameras goes On Shoot) instead of zeroing the whole stock.
  function smartStock(item, next, outKey) {
    const total = Math.max(1, Number(item.quantity_total) || 1);
    const avail = Math.max(0, Math.min(total, Number(item.quantity_available) || 0));
    const derive = (q, zeroStatus) => (q === 0 ? zeroStatus : q < total ? "limited" : "available");
    if (next === "available") return { status: "available", qty: total };
    if (next === "limited") {
      let q = Math.max(1, avail);
      if (q >= total && total > 1) q = total - 1;
      return { status: "limited", qty: q };
    }
    // outKey (on_shoot / on_trip) or maintenance: one unit leaves the available pool
    const q = Math.max(0, avail - 1);
    return { status: derive(q, next), qty: q };
  }
  function smartDelta(item, delta, outKey) {
    const total = Math.max(1, Number(item.quantity_total) || 1);
    const q = Math.max(0, Math.min(total, (Number(item.quantity_available) || 0) + delta));
    const cur = item.availability_status;
    const status = q === 0 ? (cur === outKey || cur === "maintenance" ? cur : outKey) : q < total ? "limited" : "available";
    return { status, qty: q };
  }
  function stockToast(item, label) {
    return tr(
      `${label}: ${item.quantity_available}/${item.quantity_total} available — synced live.`,
      `${label}: المتاح ${item.quantity_available}/${item.quantity_total} — تمت المزامنة مباشرة.`
    );
  }

  function renderStockSection(cfg) {
    const { key, filtersSel, listSel, items: allItems, cats, statusMap, outKey, filterKey, apiPath, dataAttr, kickerFn, emptyCat, searchPh, renderSelf } = cfg;
    const fWrap = $(filtersSel);
    const wrap = $(listSel);
    if (!wrap) return;
    mountToolbar(key, listSel, { placeholder: searchPh, chips: [], onSearch: renderSelf });

    const visCats = cats.filter(([id]) => id === "all" || allItems.some((x) => x.category === id));
    if (fWrap) {
      fWrap.innerHTML = visCats
        .map(([id, en, ar]) => {
          const cnt = id === "all" ? allItems.length : allItems.filter((x) => x.category === id).length;
          return `<button type="button" class="st-step-btn ${state[filterKey] === id ? "active" : ""}" data-${dataAttr}-cat="${id}">${esc(tr(en, ar))} (${cnt})</button>`;
        })
        .join("");
      fWrap.querySelectorAll(`[data-${dataAttr}-cat]`).forEach((b) =>
        b.addEventListener("click", () => {
          state[filterKey] = b.getAttribute(`data-${dataAttr}-cat`);
          renderSelf();
        })
      );
    }

    const items = allItems.filter(
      (x) =>
        (state[filterKey] === "all" || x.category === state[filterKey]) &&
        matchesSearch(key, [x.sku, x.brand, x.name_en, x.name_ar, x.specs_en, x.specs_ar, x.category, x.drivetrain])
    );
    if (!items.length) {
      wrap.innerHTML = `<div class="st-empty">${emptyCat}</div>`;
      return;
    }
    wrap.innerHTML = items
      .map((it) => {
        const stPair = statusMap[it.availability_status] || [it.availability_status, it.availability_status];
        return `<article class="st-card">
          <div class="st-card-head">
            <div>
              <div class="st-kicker" dir="ltr">${kickerFn(it)}</div>
              <h3>${esc(tr(it.name_en, it.name_ar || it.name_en))}</h3>
              <p class="st-muted" style="margin:4px 0 0">${esc(tr(it.specs_en, it.specs_ar || it.specs_en))}</p>
              ${(() => {
                const rt = key === "eq" ? "equipment" : "vehicle";
                const bks = (state.schedule.reservations || []).filter((r) => r.resource_type === rt && r.resource_id === it.id);
                if (!bks.length) return "";
                return `<div class="st-meta-chips" style="margin-top:6px">${bks.slice(0, 3).map((r) => `<span class="st-chip st-chip-link">📅 ${esc(r.start_date)}${r.end_date && r.end_date !== r.start_date ? " → " + esc(r.end_date) : ""} · ${esc(r.customer_name || (r.created_by || "").replace(/^staff:/, "") || r.title)} (×${r.quantity || 1})</span>`).join("")}</div>`;
              })()}
            </div>
            <span class="st-badge st-badge-${it.availability_status === "available" ? "completed" : it.availability_status === "limited" ? "in_progress" : "cancelled"}">${esc(tr(stPair[0], stPair[1]))}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px">
            <div class="st-status-steps">
              ${Object.entries(statusMap)
                .map(
                  ([k, [en, ar]]) =>
                    `<button type="button" class="st-step-btn ${it.availability_status === k ? "active" : ""}" data-stk-status="${esc(it.id)}" data-next="${k}" title="${
                      k === outKey || k === "maintenance" ? esc(tr("Moves one unit out of available stock", "ينقل وحدة واحدة من المخزون المتاح")) : ""
                    }">${esc(tr(en, ar))}</button>`
                )
                .join("")}
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <button type="button" class="st-step-btn" data-stk-cal="${esc(it.id)}" data-stk-type="${key === "eq" ? "equipment" : "vehicle"}">📅 ${tr("Book dates", "حجز بالتقويم")}</button>
              <span class="st-muted" style="font-size:12px">${tr("Available", "المتاح")}:</span>
              <button type="button" class="st-step-btn" data-stk-qty="${esc(it.id)}" data-delta="-1" style="padding:4px 10px" aria-label="-1">−</button>
              <strong style="min-width:34px;text-align:center" dir="ltr">${it.quantity_available}/${it.quantity_total}</strong>
              <button type="button" class="st-step-btn" data-stk-qty="${esc(it.id)}" data-delta="1" style="padding:4px 10px" aria-label="+1">+</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    const send = async (btn, item, plan) => {
      btn.disabled = true;
      try {
        const out = await api(`${apiPath}/${item.id}`, {
          method: "PATCH",
          body: JSON.stringify({ availability_status: plan.status, quantity_available: plan.qty }),
        });
        item.availability_status = out.availability_status;
        item.quantity_available = out.quantity_available;
        const sp = statusMap[item.availability_status] || [item.availability_status, item.availability_status];
        notify(stockToast(item, tr(sp[0], sp[1])));
        renderSelf();
      } catch (err) {
        notify(err.message);
      } finally {
        btn.disabled = false;
      }
    };
    wrap.querySelectorAll("[data-stk-status]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const item = allItems.find((x) => x.id === btn.dataset.stkStatus);
        if (item) send(btn, item, smartStock(item, btn.dataset.next, outKey));
      })
    );
    wrap.querySelectorAll("[data-stk-cal]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.schedBookOpen = true;
        state.schedBookDraft = { resource_type: btn.dataset.stkType, resource_id: btn.dataset.stkCal };
        state.schedFilter = btn.dataset.stkType;
        showTab("schedule");
      })
    );
    wrap.querySelectorAll("[data-stk-qty]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const item = allItems.find((x) => x.id === btn.dataset.stkQty);
        if (item) send(btn, item, smartDelta(item, Number(btn.dataset.delta), outKey));
      })
    );
  }

  function renderEquipment() {
    renderStockSection({
      key: "eq",
      filtersSel: "#stEqFilters",
      listSel: "#stEqList",
      items: state.equipment,
      cats: EQ_CATS,
      statusMap: EQ_STATUS_MAP,
      outKey: "on_shoot",
      filterKey: "eqFilter",
      apiPath: "/staff-api/equipment",
      dataAttr: "eq",
      kickerFn: (it) => `${esc(it.sku)} · ${esc(it.brand || it.category)}`,
      emptyCat: tr("No equipment items match this filter.", "لا توجد معدات مطابقة لهذا الفلتر."),
      searchPh: tr("Search gear by name, SKU, brand…", "ابحث عن المعدات بالاسم أو الرمز أو العلامة…"),
      renderSelf: renderEquipment,
    });
  }

  function renderFleet() {
    renderStockSection({
      key: "fleet",
      filtersSel: "#stFleetFilters",
      listSel: "#stFleetList",
      items: state.fleet,
      cats: VEH_CATS,
      statusMap: VEH_STATUS_MAP,
      outKey: "on_trip",
      filterKey: "fleetFilter",
      apiPath: "/staff-api/vehicles",
      dataAttr: "fl",
      kickerFn: (it) => `${esc(it.sku)} · ${esc(it.seats)} ${tr("seats", "مقاعد")} · ${esc(it.drivetrain)}`,
      emptyCat: tr("No vehicles match this filter.", "لا توجد مركبات مطابقة لهذا الفلتر."),
      searchPh: tr("Search vehicles by name, SKU…", "ابحث عن المركبات بالاسم أو الرمز…"),
      renderSelf: renderFleet,
    });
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
    if (state.gpsWakeLock && !state.gpsWakeLock.released) return;
    try {
      const lock = await navigator.wakeLock.request("screen");
      state.gpsWakeLock = lock;
      lock.addEventListener("release", () => {
        if (state.gpsWakeLock === lock) state.gpsWakeLock = null;
      });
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

  // Browsers drop the screen Wake Lock whenever the tab is hidden or the screen turns off.
  // Re-acquire it automatically when the worker returns to the portal while live GPS is running.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && state.gpsWatchId !== null && state.gpsKeepAwake) {
      requestWakeLock();
    }
  });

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

  async function loadSchedule() {
    try {
      const out = await api(`/staff-api/schedule?month=${encodeURIComponent(state.schedMonth)}`);
      state.schedule = out || { assignments: [], reservations: [], daysInMonth: 30 };
      renderSchedule();
      renderProfileHeader();
    } catch (err) {
      const m = $("#stSchedMount");
      if (m) m.innerHTML = `<div class="st-empty">${esc(err.message)}</div>`;
    }
  }
  function shiftMonth(ym, delta) {
    const [y, m] = ym.split("-").map(Number);
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0");
  }
  function renderSchedule() {
    const mount = $("#stSchedMount");
    if (!mount) return;
    const ym = state.schedMonth;
    const [yy, mm] = ym.split("-").map(Number);
    const dim = state.schedule.daysInMonth || new Date(Date.UTC(yy, mm, 0)).getUTCDate();
    const firstDow = new Date(Date.UTC(yy, mm - 1, 1)).getUTCDay();
    const todayStr = new Date().toISOString().slice(0, 10);
    const allAsgns = state.schedule.assignments || [];
    const allResvs = state.schedule.reservations || [];
    const staffList = state.schedule.staffList || [];

    const asgns = allAsgns.filter((a) => {
      if (state.schedFilter !== "all" && state.schedFilter !== "staff") return false;
      if (state.schedStaffId && a.staff_id !== state.schedStaffId) return false;
      return true;
    });
    const resvs = allResvs.filter((r) => {
      if (state.schedFilter !== "all" && r.resource_type !== state.schedFilter) return false;
      if (state.schedStaffId) {
        const stObj = staffList.find((u) => u.id === state.schedStaffId);
        const matchStaff = (r.resource_type === "staff" && r.resource_id === state.schedStaffId) || (stObj && (r.created_by === "staff:" + stObj.full_name || r.customer_name === stObj.full_name));
        if (!matchStaff) return false;
      }
      return true;
    });

    const dows = isAr() ? ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push('<div class="st-cal-day empty"></div>');
    for (let d = 1; d <= dim; d++) {
      const ds = `${ym}-${String(d).padStart(2, "0")}`;
      const dayA = asgns.filter((a) => a.start_date <= ds && (a.end_date || a.start_date) >= ds);
      const dayR = resvs.filter((r) => r.start_date <= ds && (r.end_date || r.start_date) >= ds);
      cells.push(`<div class="st-cal-day ${ds === todayStr ? "today" : ""}">
        <span class="st-cal-num">${d}</span>
        ${dayA.slice(0, 2).map((a) => `<span class="st-cal-pill staff" title="${esc((a.staff_name || "") + ": " + a.title)}">👤 ${esc(a.staff_name || a.assignment_number)}</span>`).join("")}
        ${dayR.slice(0, 2).map((r) => `<span class="st-cal-pill ${esc(r.resource_type)}" title="${esc(r.resource_name + " — " + r.title + " (" + (r.customer_name || "") + ")")}">${r.resource_type === "vehicle" ? "🚙" : r.resource_type === "equipment" ? "🎥" : "👤"} ${esc(r.resource_name || r.title)}</span>`).join("")}
      </div>`);
    }

    const draft = state.schedBookDraft || { resource_type: state.staff?.canManageFleet ? "vehicle" : state.staff?.canManageEquipment ? "equipment" : "staff", resource_id: state.staff?.id || "" };
    const resourceOptions = (rt) => {
      if (rt === "vehicle") return (state.fleet || []).map((v) => `<option value="${esc(v.id)}" ${draft.resource_id === v.id ? "selected" : ""}>${esc(tr(v.name_en, v.name_ar || v.name_en))} (${v.quantity_available}/${v.quantity_total})</option>`).join("");
      if (rt === "equipment") return (state.equipment || []).map((q) => `<option value="${esc(q.id)}" ${draft.resource_id === q.id ? "selected" : ""}>${esc(tr(q.name_en, q.name_ar || q.name_en))} (${q.quantity_available}/${q.quantity_total})</option>`).join("");
      return staffList.map((u) => `<option value="${esc(u.id)}" ${(draft.resource_id || state.staff?.id) === u.id ? "selected" : ""}>${esc(u.full_name)} (${esc(u.role)})</option>`).join("");
    };

    mount.innerHTML = `
      <div class="st-sched-bar">
        <div style="display:flex;gap:8px;align-items:center">
          <button type="button" class="st-btn st-btn-sm" id="stSchedPrev">← ${tr("Prev", "السابق")}</button>
          <h3 dir="ltr">${esc(ym)}</h3>
          <button type="button" class="st-btn st-btn-sm" id="stSchedNext">${tr("Next", "التالي")} →</button>
        </div>
        <button type="button" class="st-btn st-btn-sm st-btn-gold" id="stSchedBookToggle">+ ${tr("Book / Block on Calendar", "حجز / حجب في التقويم")}</button>
      </div>

      <div class="st-toolbar" style="flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between">
        <div class="st-toolbar-chips">
          <button type="button" class="st-step-btn ${state.schedFilter === "all" ? "active" : ""}" data-sf="all">${tr("All", "الكل")}</button>
          <button type="button" class="st-step-btn ${state.schedFilter === "staff" ? "active" : ""}" data-sf="staff">👥 ${tr("Staff", "الفريق")}</button>
          ${state.staff?.canManageFleet ? `<button type="button" class="st-step-btn ${state.schedFilter === "vehicle" ? "active" : ""}" data-sf="vehicle">🚙 ${tr("Vehicles", "المركبات")}</button>` : ""}
          ${state.staff?.canManageEquipment ? `<button type="button" class="st-step-btn ${state.schedFilter === "equipment" ? "active" : ""}" data-sf="equipment">🎥 ${tr("Equipment", "المعدات")}</button>` : ""}
        </div>
        <select id="stSchedStaffSel" class="st-search" style="max-width:240px;padding:7px 10px">
          <option value="">${tr("All staff calendars", "تقويم جميع الموظفين")}</option>
          ${staffList.map((u) => `<option value="${esc(u.id)}" ${state.schedStaffId === u.id ? "selected" : ""}>${esc(u.full_name)} (${esc(u.role)})</option>`).join("")}
        </select>
      </div>

      <form id="stSchedBookForm" class="st-card ${state.schedBookOpen ? "" : "hidden"}" style="margin-bottom:16px">
        <div class="st-section-title" style="margin-bottom:8px">📅 ${tr("Reserve Vehicle, Equipment, or Staff on Calendar", "حجز مركبة أو معدة أو موظف في التقويم")}</div>
        <div class="st-inline-form">
          <label class="st-field">
            <span>${tr("Resource type", "نوع المورد")}</span>
            <select id="sbType">
              <option value="staff" ${draft.resource_type === "staff" ? "selected" : ""}>${tr("Staff member", "موظف")}</option>
              ${state.staff?.canManageFleet ? `<option value="vehicle" ${draft.resource_type === "vehicle" ? "selected" : ""}>${tr("Vehicle", "مركبة")}</option>` : ""}
              ${state.staff?.canManageEquipment ? `<option value="equipment" ${draft.resource_type === "equipment" ? "selected" : ""}>${tr("Equipment", "معدة")}</option>` : ""}
            </select>
          </label>
          <label class="st-field">
            <span>${tr("Select item / person", "اختر المورد / الموظف")}</span>
            <select id="sbResId">${resourceOptions(draft.resource_type)}</select>
          </label>
          <label class="st-field">
            <span>${tr("Start date", "تاريخ البداية")}</span>
            <input id="sbStart" type="date" value="${todayStr}" required/>
          </label>
          <label class="st-field">
            <span>${tr("End date", "تاريخ النهاية")}</span>
            <input id="sbEnd" type="date" value="${todayStr}" required/>
          </label>
          <label class="st-field">
            <span>${tr("Quantity", "الكمية")}</span>
            <input id="sbQty" type="number" min="1" max="99" value="1"/>
          </label>
          <label class="st-field st-wide">
            <span>${tr("Trip / Shoot title", "عنوان المهمة / التصوير")}</span>
            <input id="sbTitle" type="text" required maxlength="180" placeholder="${tr("e.g. Leptis Magna film crew / VIP airport transfer", "مثلاً: تصوير في لبدة الكبرى / استقبال مطار")}"/>
          </label>
          <div class="st-wide" style="display:flex;gap:8px;align-items:center">
            <button type="submit" id="sbSubmit" class="st-btn st-btn-sm st-btn-primary">${tr("Confirm calendar booking", "تأكيد الحجز في التقويم")}</button>
            <button type="button" id="sbCancel" class="st-btn st-btn-sm">${tr("Cancel", "إلغاء")}</button>
          </div>
        </div>
      </form>

      <div class="st-cal-grid">
        ${dows.map((w) => `<div class="st-cal-dow">${w}</div>`).join("")}
        ${cells.join("")}
      </div>

      <div class="st-cards-grid">
        ${asgns.map((a) => `<article class="st-card"><div class="st-card-head"><div><div class="st-kicker">👤 ${esc(a.staff_name || "Staff")} · ${esc(a.assignment_number)} · ${esc(a.division)}</div><h3>${esc(a.title)}</h3><div class="st-meta-chips"><span class="st-chip">📅 ${esc(a.start_date)}${a.end_date ? " → " + esc(a.end_date) : ""}</span>${a.route_location ? `<span class="st-chip">🗺️ ${esc(a.route_location)}</span>` : ""}</div></div><span class="st-badge st-badge-${esc(a.status)}">${esc(a.status)}</span></div></article>`).join("")}
        ${resvs.map((r) => `<article class="st-card"><div class="st-card-head"><div><div class="st-kicker">${r.resource_type === "vehicle" ? "🚙 " + tr("VEHICLE", "مركبة") : r.resource_type === "equipment" ? "🎥 " + tr("EQUIPMENT", "معدة") : "👤 " + tr("STAFF", "موظف")} · ${esc(r.resource_name)} (×${r.quantity || 1})</div><h3>${esc(r.title)}</h3><div class="st-meta-chips"><span class="st-chip">📅 ${esc(r.start_date)}${r.end_date && r.end_date !== r.start_date ? " → " + esc(r.end_date) : ""}</span><span class="st-chip st-chip-link">👤 ${tr("Staff", "الموظف")}: ${esc(r.customer_name || (r.created_by || "").replace(/^staff:/, "") || "Ops")}</span>${r.booking_number ? `<span class="st-chip">🔗 ${esc(r.booking_number)}</span>` : ""}</div></div><button type="button" class="st-btn st-btn-sm st-btn-danger" data-del-sres="${esc(r.id)}">${tr("Cancel", "إلغاء")}</button></div></article>`).join("")}
        ${!asgns.length && !resvs.length ? `<div class="st-empty">${tr("No scheduled assignments or bookings for this filter.", "لا توجد مهام أو حجوزات مجدولة لهذا الفلتر.")}</div>` : ""}
      </div>`;

    $("#stSchedPrev").addEventListener("click", () => { state.schedMonth = shiftMonth(state.schedMonth, -1); loadSchedule(); });
    $("#stSchedNext").addEventListener("click", () => { state.schedMonth = shiftMonth(state.schedMonth, 1); loadSchedule(); });
    $("#stSchedBookToggle").addEventListener("click", () => { state.schedBookOpen = !state.schedBookOpen; renderSchedule(); });
    $("#sbCancel")?.addEventListener("click", () => { state.schedBookOpen = false; state.schedBookDraft = null; renderSchedule(); });
    mount.querySelectorAll("[data-sf]").forEach((b) => b.addEventListener("click", () => { state.schedFilter = b.dataset.sf; renderSchedule(); }));
    $("#stSchedStaffSel")?.addEventListener("change", (e) => { state.schedStaffId = e.target.value; renderSchedule(); });
    $("#sbType")?.addEventListener("change", (e) => {
      const rt = e.target.value;
      state.schedBookDraft = { resource_type: rt, resource_id: "" };
      $("#sbResId").innerHTML = resourceOptions(rt);
    });
    $("#stSchedBookForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("#sbSubmit");
      btn.disabled = true;
      try {
        await api("/staff-api/schedule/reservations", {
          method: "POST",
          body: JSON.stringify({
            resource_type: $("#sbType").value,
            resource_id: $("#sbResId").value,
            start_date: $("#sbStart").value,
            end_date: $("#sbEnd").value,
            quantity: parseInt($("#sbQty").value, 10) || 1,
            title: $("#sbTitle").value.trim(),
          }),
        });
        state.schedBookOpen = false;
        state.schedBookDraft = null;
        notify(tr("Calendar booking saved & synced!", "تم حفظ الحجز في التقويم ومزامنته!"));
        await loadSchedule();
        renderEquipment();
        renderFleet();
      } catch (err) {
        notify(err.message);
      } finally {
        btn.disabled = false;
      }
    });
    mount.querySelectorAll("[data-del-sres]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        if (!confirm(tr("Cancel this calendar booking?", "هل تريد إلغاء هذا الحجز من التقويم؟"))) return;
        btn.disabled = true;
        try {
          await api(`/staff-api/schedule/reservations/${btn.dataset.delSres}`, { method: "DELETE" });
          notify(tr("Calendar booking cancelled.", "تم إلغاء الحجز من التقويم."));
          await loadSchedule();
          renderEquipment();
          renderFleet();
        } catch (err) {
          notify(err.message);
          btn.disabled = false;
        }
      })
    );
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
    const reqs = [api("/staff-api/assignments"), api(`/staff-api/schedule?month=${encodeURIComponent(state.schedMonth)}`).catch(() => ({ assignments: [], reservations: [], staffList: [], daysInMonth: 30 }))];
    if (state.staff.canManageEnquiries) reqs.push(api("/staff-api/enquiries"));
    if (state.staff.canManageEvisa) reqs.push(api("/staff-api/evisa"));
    if (state.staff.canManageEquipment) reqs.push(api("/staff-api/equipment"));
    if (state.staff.canManageFleet) reqs.push(api("/staff-api/vehicles"));
    const results = await Promise.all(reqs);
    state.jobs = results[0].items || [];
    state.schedule = results[1] || { assignments: [], reservations: [], staffList: [], daysInMonth: 30 };
    let idx = 2;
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
      $("#stLogoutBtn").classList.remove("hidden"); $("#stOpsBar").classList.remove("hidden"); if ($("#stPwBtn")) $("#stPwBtn").classList.remove("hidden");
      showTab(state.tab);
    } catch {
      $("#stWorkspace").classList.add("hidden");
      $("#stLoginScreen").classList.remove("hidden");
      $("#stRefreshBtn").classList.add("hidden");
      $("#stLogoutBtn").classList.add("hidden"); $("#stOpsBar").classList.add("hidden"); if ($("#stPwBtn")) $("#stPwBtn").classList.add("hidden");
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
    $("#stLogoutBtn").classList.add("hidden"); $("#stOpsBar").classList.add("hidden"); if ($("#stPwBtn")) $("#stPwBtn").classList.add("hidden");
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

  // Password change modal
  if ($("#stPwBtn")) {
    $("#stPwBtn").addEventListener("click", () => {
      $("#stPwErr").textContent = "";
      $("#stPwForm").reset();
      $("#stPwModal").classList.remove("hidden");
    });
    $("#stPwCancel").addEventListener("click", () => $("#stPwModal").classList.add("hidden"));
    $("#stPwForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const cur = $("#stPwCur").value, nxt = $("#stPwNew").value, conf = $("#stPwConf").value;
      if (nxt !== conf) { $("#stPwErr").textContent = tr("New passwords do not match.", "كلمتا المرور الجديدتان غير متطابقتين."); return; }
      $("#stPwErr").textContent = "";
      $("#stPwSubmit").disabled = true;
      try {
        await api("/staff-api/change-password", { method: "POST", body: JSON.stringify({ current_password: cur, new_password: nxt }) });
        $("#stPwModal").classList.add("hidden");
        notify(tr("Password updated successfully!", "تم تحديث كلمة المرور بنجاح!"));
      } catch (err) {
        $("#stPwErr").textContent = err.message;
      } finally {
        $("#stPwSubmit").disabled = false;
      }
    });
  }

  // Offline queue sync + 45s auto-refresh
  if ($("#stQueueSyncBtn")) $("#stQueueSyncBtn").addEventListener("click", flushQueue);
  window.addEventListener("online", () => { renderQueueBar(); flushQueue(); });
  window.addEventListener("offline", renderQueueBar);
  renderQueueBar();
  setInterval(() => {
    if (!state.staff || document.hidden || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    loadAllData().catch(() => {});
  }, 45000);

  boot();
})();
