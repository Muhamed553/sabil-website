(() => {
  const root = document.getElementById("mobilityCatalog");
  if (!root) return;

  const API_BASE = window.SABIL_API_BASE || "https://sabil-api.muhamedabufaris.workers.dev";
  const isAr = () => document.documentElement.lang === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const arCount = (n, one, two, few, many) =>
    typeof window.sabilArCount === "function" ? window.sabilArCount(n, one, two, few, many) : `${n} ${many}`;

  const CATEGORIES = [
    { id: "all", en: "All Vehicles", ar: "جميع المركبات" },
    { id: "sedan", en: "Executive Sedans", ar: "سيدان تنفيذية" },
    { id: "suv", en: "City & Highway SUVs", ar: "سيارات SUV" },
    { id: "expedition_4x4", en: "Expedition 4×4", ar: "دفع رباعي صحراوي" },
    { id: "van_minibus", en: "Vans & Minibuses", ar: "فان وحافلات" },
    { id: "utility_support", en: "Utility & Support", ar: "دعم ونقل معدات" },
  ];

  // Strictly ONLY these 3 places offer self-drive driving licensing
  const SELF_DRIVE_ZONES = [
    {
      id: "tripoli",
      en: "Tripoli",
      ar: "طرابلس",
      subEn: "City, diplomatic quarter & Mitiga Airport corridor",
      subAr: "العاصمة والأحياء الحيوية ومحور مطار معيتيقة",
    },
    {
      id: "leptis-magna",
      en: "Leptis Magna",
      ar: "لبدة الكبرى",
      subEn: "Eastern coastal highway to Khoms & Leptis Magna",
      subAr: "الطريق الساحلي الشرقي نحو الخمس ولبدة الكبرى",
    },
    {
      id: "sabratha",
      en: "Sabratha",
      ar: "صبراتة",
      subEn: "Western coastal highway to Sabratha heritage zone",
      subAr: "الطريق الساحلي الغربي نحو المنطقة الأثرية بصبراتة",
    },
  ];

  // Remote areas — NO self-drive licensing; licensed SABIL driver required
  const REMOTE_ZONES = [
    { id: "nafusa-ghadames", en: "Jebel Nafusa & Ghadames", ar: "جبل نفوسة وغدامس" },
    { id: "fezzan-sahara", en: "Ubari, Acacus & Fezzan", ar: "أوباري وأكاكوس وفزان" },
    { id: "cyrenaica", en: "Cyrene & Jebel Akhdar", ar: "قورينا والجبل الأخضر" },
    { id: "benghazi", en: "Benghazi & East", ar: "بنغازي والمنطقة الشرقية" },
  ];

  const ALL_DESTINATIONS = [...SELF_DRIVE_ZONES, ...REMOTE_ZONES];

  const DRIVER_LICENSE_MODES = [
    {
      id: "sabil_license",
      en: "Arrange Driving Licensing via SABIL",
      ar: "استصدار ترخيص القيادة عبر سبيل",
      descEn: "SABIL arranges driving authorization & vehicle permits for each selected zone above.",
      descAr: "تتولى سبيل تجهيز تصريح القيادة وترخيص المركبة لكل منطقة مختارة أعلاه.",
    },
    {
      id: "client_license",
      en: "Client holds valid Libyan / International License (IDP)",
      ar: "العميل يحمل رخصة قيادة ليبية أو دولية سارية",
      descEn: "Enter your license / IDP reference below for verification before handover.",
      descAr: "أدخل رقم الرخصة الليبية أو الدولية أدناه للتحقق قبل استلام المركبة.",
    },
  ];

  const ADDONS = [
    { id: "airport-meet", en: "Airport Meet & Assist (MJI / BEN)", ar: "استقبال في المطار (معيتيقة / بنينا)" },
    { id: "hotel-delivery", en: "Hotel / Office Vehicle Delivery", ar: "تسليم المركبة في الفندق أو المكتب" },
    { id: "desert-kit", en: "Desert Recovery & Satellite Kit", ar: "معدات إنقاذ صحراوي واتصال فضائي" },
    { id: "coordinator", en: "Dedicated Route Coordinator", ar: "منسّق مسار ومرافق ميداني" },
  ];

  const PRESETS = [
    {
      id: "exec-tripoli",
      en: "Tripoli Executive Chauffeur",
      ar: "نقل تنفيذي مع سائق في طرابلس",
      descEn: "Mercedes E-Class with SABIL chauffeur + airport meet & assist",
      descAr: "مرسيدس E-Class مع سائق معتمد واستقبال في مطار معيتيقة",
      skus: [{ sku: "VEH-ECLASS", qty: 1 }],
      driveMode: "with_driver",
      destinations: ["tripoli"],
      addons: ["airport-meet"],
      days: 3,
      passengers: 2,
    },
    {
      id: "coastal-self-drive",
      en: "Coastal Self-Drive (Tripoli · Leptis · Sabratha)",
      ar: "قيادة ذاتية ساحلية (طرابلس · لبدة · صبراتة)",
      descEn: "Toyota Camry or Prado self-drive with driving licensing for all 3 coastal zones",
      descAr: "تويوتا كامري للقيادة الذاتية مع ترخيص قيادة لطرابلس ولبدة وصبراتة",
      skus: [{ sku: "VEH-CAMRY", qty: 1 }],
      driveMode: "self_drive",
      licensedZones: ["tripoli", "leptis-magna", "sabratha"],
      addons: ["hotel-delivery"],
      days: 4,
      passengers: 3,
    },
    {
      id: "sahara-overland",
      en: "Sahara 4×4 Overland Convoy",
      ar: "قافلة دفع رباعي لاستكشاف الصحراء",
      descEn: "2× Land Cruiser 76 Desert 4×4 + SABIL drivers + recovery kit (Fezzan / Acacus)",
      descAr: "سيارتا لاندكروزر 76 للصحراء مع سائقين ومعدات إنقاذ نحو فزان وأكاكوس",
      skus: [{ sku: "VEH-LC76", qty: 2 }],
      driveMode: "with_driver",
      destinations: ["fezzan-sahara", "nafusa-ghadames"],
      addons: ["desert-kit", "coordinator"],
      days: 7,
      passengers: 6,
    },
    {
      id: "delegation-van",
      en: "VIP Delegation & Crew Van",
      ar: "فان للوفود وفرق العمل",
      descEn: "Mercedes V-Class VIP + HiAce 14-seat with professional SABIL chauffeurs",
      descAr: "مرسيدس V-Class + حافلة هايس 14 راكباً مع سائقين محترفين من سبيل",
      skus: [{ sku: "VEH-VCLASS", qty: 1 }, { sku: "VEH-HIACE", qty: 1 }],
      driveMode: "with_driver",
      destinations: ["tripoli", "leptis-magna"],
      addons: ["airport-meet", "coordinator"],
      days: 3,
      passengers: 12,
    },
  ];

  const STATUS_META = {
    available: { en: "Available", ar: "متوفرة", cls: "mc-st-avail" },
    limited: { en: "Limited", ar: "عدد محدود", cls: "mc-st-limited" },
    on_trip: { en: "On trip", ar: "في رحلة", cls: "mc-st-out" },
    maintenance: { en: "Maintenance", ar: "قيد الصيانة", cls: "mc-st-maint" },
  };

  const VEH_IMAGES = {
    "veh-camry": "assets/media/fleet/veh-camry.webp",
    "veh-eclass": "assets/media/fleet/veh-eclass.webp",
    "veh-sonata": "assets/media/fleet/veh-sonata.webp",
    "veh-prado": "assets/media/fleet/veh-prado.webp",
    "veh-fortuner": "assets/media/fleet/veh-fortuner.webp",
    "veh-tahoe": "assets/media/fleet/veh-tahoe.webp",
    "veh-rav4": "assets/media/fleet/veh-rav4.webp",
    "veh-lc300": "assets/media/fleet/veh-lc300.webp",
    "veh-lc76": "assets/media/fleet/veh-lc76.webp",
    "veh-patrol": "assets/media/fleet/veh-patrol.webp",
    "veh-hilux": "assets/media/fleet/veh-hilux.webp",
    "veh-vclass": "assets/media/fleet/veh-vclass.webp",
    "veh-hiace": "assets/media/fleet/veh-hiace.webp",
    "veh-coaster": "assets/media/fleet/veh-coaster.webp",
    "veh-gearvan": "assets/media/fleet/veh-gearvan.webp",
    "veh-tender": "assets/media/fleet/veh-tender.webp",
  };
  const CAT_FALLBACK_IMG = {
    sedan: "assets/media/fleet/veh-camry.webp",
    suv: "assets/media/fleet/veh-prado.webp",
    expedition_4x4: "assets/media/fleet/veh-lc76.webp",
    van_minibus: "assets/media/fleet/veh-vclass.webp",
    utility_support: "assets/media/fleet/veh-gearvan.webp",
  };
  const getVehicleImage = (item) =>
    item.image_url || VEH_IMAGES[item.id] || CAT_FALLBACK_IMG[item.category] || "assets/media/fleet/veh-prado.webp";

  const state = {
    loading: true,
    error: "",
    items: [],
    category: "all",
    search: "",
    availableOnly: false,
    activePreset: "",
    fleet: {}, // { [id]: { qty, futureRequest } }
    driveMode: "with_driver", // "with_driver" | "self_drive"
    licensedZones: new Set(["tripoli"]), // strictly subset of SELF_DRIVE_ZONES ids
    licenseMode: "sabil_license", // "sabil_license" | "client_license"
    licenseRef: "",
    destinations: new Set(["tripoli", "leptis-magna"]), // used in with_driver mode
    addons: new Set(["airport-meet"]),
    days: 3,
    passengers: 2,
    startDate: "",
    pickup: "",
    name: "",
    contact: "",
    notes: "",
    submitting: false,
    feedback: null,
  };

  const getCatLabel = (catId) => {
    const c = CATEGORIES.find((x) => x.id === catId);
    return c ? tr(c.en, c.ar) : catId;
  };

  const fmtRate = (item) => {
    if (!item.show_price || !Number(item.daily_rate_minor)) {
      return tr("Quote on request", "السعر حسب الطلب");
    }
    const withDriver = state.driveMode === "with_driver";
    const drvMinor = withDriver ? Math.max(0, Number(item.driver_rate_minor) || 0) : 0;
    const totalMinor = Number(item.daily_rate_minor) + drvMinor;
    const amt = (totalMinor / 100).toLocaleString(isAr() ? "ar-LY" : "en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    const cur = item.currency || "USD";
    const drvTag = drvMinor > 0 ? (isAr() ? " (شامل السائق)" : " (incl. driver)") : "";
    return (isAr() ? `${amt} ${cur} / يوم` : `${amt} ${cur} / day`) + drvTag;
  };

  const isInStock = (item) =>
    (item.availability_status === "available" || item.availability_status === "limited") &&
    Number(item.quantity_available) > 0;

  const filteredItems = () => {
    const q = state.search.trim().toLowerCase();
    return state.items.filter((it) => {
      if (state.category !== "all" && it.category !== state.category) return false;
      if (state.availableOnly && !isInStock(it)) return false;
      if (q) {
        const hay = `${it.sku} ${it.brand} ${it.name_en} ${it.name_ar} ${it.specs_en} ${it.specs_ar} ${it.drivetrain} ${it.transmission} ${it.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const fleetEntries = () =>
    Object.entries(state.fleet)
      .map(([id, meta]) => {
        const item = state.items.find((x) => x.id === id);
        return item ? { item, qty: meta.qty, futureRequest: !!meta.futureRequest } : null;
      })
      .filter(Boolean);

  const fleetTotalUnits = () => fleetEntries().reduce((s, e) => s + e.qty, 0);

  const hasChauffeurOnlyInFleet = () =>
    fleetEntries().some((e) => Number(e.item.self_drive_allowed) === 0);

  const applyPreset = (presetId) => {
    const p = PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    state.activePreset = presetId;
    state.fleet = {};
    p.skus.forEach(({ sku, qty }) => {
      const found = state.items.find((it) => String(it.sku || "").toUpperCase() === sku);
      if (found) {
        const maxQty = isInStock(found) ? Math.max(1, Number(found.quantity_available) || 1) : Math.max(1, Number(found.quantity_total) || 1);
        state.fleet[found.id] = { qty: Math.min(maxQty, qty || 1), futureRequest: !isInStock(found) };
      }
    });
    state.driveMode = p.driveMode || "with_driver";
    if (p.licensedZones) state.licensedZones = new Set(p.licensedZones);
    if (p.destinations) state.destinations = new Set(p.destinations);
    state.addons = new Set(p.addons || []);
    state.days = p.days || 2;
    state.passengers = p.passengers || 2;
    state.feedback = null;
    render();
  };

  const addVehicle = (id, futureRequest = false) => {
    const item = state.items.find((x) => x.id === id);
    if (!item) return;
    const maxQty = futureRequest ? Math.max(1, Number(item.quantity_total) || 1) : Math.max(1, Number(item.quantity_available) || 1);
    const cur = state.fleet[id];
    if (cur) cur.qty = Math.min(maxQty, cur.qty + 1);
    else state.fleet[id] = { qty: 1, futureRequest };
    state.activePreset = "";
    state.feedback = null;
    render();
  };

  const stepVehicle = (id, delta) => {
    const item = state.items.find((x) => x.id === id);
    const cur = state.fleet[id];
    if (!item || !cur) return;
    const maxQty = cur.futureRequest ? Math.max(1, Number(item.quantity_total) || 1) : Math.max(1, Number(item.quantity_available) || 1);
    const next = cur.qty + delta;
    if (next <= 0) delete state.fleet[id];
    else cur.qty = Math.min(maxQty, next);
    state.activePreset = "";
    render();
  };

  const render = () => {
    const ar = isAr();
    const catCount = (cid) =>
      cid === "all" ? state.items.length : state.items.filter((x) => x.category === cid).length;

    const list = filteredItems();
    const entries = fleetEntries();
    const totalUnits = fleetTotalUnits();
    const chauffeurOnlyWarn = state.driveMode === "self_drive" && hasChauffeurOnlyInFleet();

    const liveCountLabel = ar
      ? arCount(state.items.length, "فئة مركبات متاحة", "فئتا مركبات متاحتان", "فئات مركبات متاحة", "فئة مركبات متاحة")
      : `${state.items.length} vehicle models listed`;

    const bagCountLabel = ar
      ? arCount(totalUnits, "مركبة في الطلب", "مركبتان في الطلب", "مركبات في الطلب", "مركبة في الطلب")
      : `${totalUnits} ${totalUnits === 1 ? "vehicle" : "vehicles"} selected`;

    // Estimate priced vehicles if any have show_price=1
    const pricedByCur = {};
    let hasUnpriced = false;
    entries.forEach(({ item, qty }) => {
      if (item.show_price && Number(item.daily_rate_minor) > 0) {
        const cur = item.currency || "USD";
        const drvAdd = state.driveMode === "with_driver" ? Math.max(0, Number(item.driver_rate_minor) || 0) : 0;
        pricedByCur[cur] = (pricedByCur[cur] || 0) + (Number(item.daily_rate_minor) + drvAdd) * qty * Math.max(1, Number(state.days) || 1);
      } else {
        hasUnpriced = true;
      }
    });
    const estStrings = Object.entries(pricedByCur).map(([cur, minor]) => {
      const val = (minor / 100).toLocaleString(ar ? "ar-LY" : "en-US", { maximumFractionDigits: 2 });
      return `${val} ${cur}`;
    });

    root.innerHTML = `
      <section class="mc-section" id="fleetCatalog">
        <div class="section-wrap">
          <div class="mc-header">
            <div>
              <div class="section-kicker">${tr("SABIL / LIVE MOBILITY FLEET & LICENSING", "سبيل / أسطول المركبات المباشر وتراخيص القيادة")}</div>
              <h2>${tr("Choose your vehicles — with a SABIL driver or self-drive.", "اختر مركباتك — مع سائق معتمد من سبيل أو للقيادة الذاتية.")}</h2>
              <p>${tr("Live fleet availability synced with SABIL Mobility operations. Hire a licensed chauffeur nationwide, or operate the vehicle yourself with driving licensing available strictly for Tripoli, Leptis Magna, and Sabratha.", "حالة الأسطول محدّثة مباشرة من فريق سبيل للتنقل. احجز مركبتك مع سائق محترف لجميع أنحاء ليبيا، أو اختر القيادة الذاتية مع تراخيص قيادة متاحة حصرياً لطرابلس ولبدة الكبرى وصبراتة.")}</p>
            </div>
            <div class="mc-live-pill">
              <span class="mc-live-dot"></span>
              <span>${state.loading ? tr("Syncing live fleet…", "جارٍ مزامنة الأسطول…") : esc(liveCountLabel)}</span>
            </div>
          </div>

          <div class="mc-presets">
            <div class="mc-presets-label">${tr("QUICK-START MOBILITY PACKAGES", "باقات تنقّل جاهزة للانطلاق السريع")}</div>
            <div class="mc-presets-grid">
              ${PRESETS.map(
                (p) => `
                <button type="button" class="mc-preset-card ${state.activePreset === p.id ? "is-active" : ""}" data-preset="${p.id}">
                  <strong>${esc(tr(p.en, p.ar))}</strong>
                  <span>${esc(tr(p.descEn, p.descAr))}</span>
                </button>`
              ).join("")}
            </div>
          </div>

          <div class="mc-controls">
            <div class="mc-tabs" role="tablist">
              ${CATEGORIES.map(
                (c) => `
                <button type="button" role="tab" aria-selected="${state.category === c.id}" class="mc-tab ${state.category === c.id ? "active" : ""}" data-cat="${c.id}">
                  <span>${esc(tr(c.en, c.ar))}</span>
                  <small>${catCount(c.id)}</small>
                </button>`
              ).join("")}
            </div>
            <div class="mc-filter-row">
              <input type="search" id="mbSearch" class="mc-search" value="${esc(state.search)}" placeholder="${esc(tr("Search Land Cruiser, Prado, Camry, Mercedes, Patrol, HiAce…", "ابحث بالنوع أو الطراز: لاندكروزر، برادو، كامري، مرسيدس، باترول، هايس…"))}"/>
              <label class="mc-avail-toggle">
                <input type="checkbox" id="mbAvailOnly" ${state.availableOnly ? "checked" : ""}/>
                <span>${tr("Available now only", "المتوفر حالياً فقط")}</span>
              </label>
            </div>
          </div>

          <div class="mc-layout">
            <div class="mc-catalog-col">
              ${
                state.loading
                  ? `<div class="mc-state-box">${tr("Loading live vehicle fleet…", "جارٍ تحميل أسطول المركبات…")}</div>`
                  : state.error
                  ? `<div class="mc-state-box mc-state-err">${esc(state.error)} <button type="button" class="button button-small button-dark" id="mbRetry">${tr("Retry", "إعادة المحاولة")}</button></div>`
                  : list.length === 0
                  ? `<div class="mc-state-box">${tr("No vehicles match your current filter.", "لا توجد مركبات مطابقة لخيارات البحث الحالية.")} <button type="button" class="mc-link-btn" id="mbResetFilters">${tr("Reset filters", "إعادة ضبط الفلاتر")}</button></div>`
                  : `<div class="mc-grid">
                      ${list
                        .map((item) => {
                          const st = STATUS_META[item.availability_status] || STATUS_META.available;
                          const inStock = isInStock(item);
                          const inBag = state.fleet[item.id];
                          const availUnits = Number(item.quantity_available) || 0;
                          const totalStock = Number(item.quantity_total) || 1;
                          const stockText = inStock
                            ? ar
                              ? `${st.ar} · ${availUnits}/${totalStock}`
                              : `${st.en} · ${availUnits}/${totalStock}`
                            : tr(st.en, st.ar);
                          const transLabel = item.transmission === "manual" ? tr("Manual", "عادي") : tr("Automatic", "أوتوماتيك");
                          const seatsLabel = ar ? `${item.seats} مقاعد` : `${item.seats} seats`;
                          const imgSrc = getVehicleImage(item);
                          const vehTitle = tr(item.name_en, item.name_ar || item.name_en);
                          return `
                          <article class="mc-card mc-veh-card ${inBag ? "is-selected" : ""} ${!inStock ? "is-unavailable" : ""}" data-id="${esc(item.id)}">
                            <div class="mc-veh-photo">
                              <img src="${esc(imgSrc)}" alt="${esc(vehTitle)}" loading="lazy" width="960" height="640"/>
                              <span class="mc-sku mc-photo-sku" dir="ltr">${esc(item.sku)}</span>
                              <span class="mc-status mc-photo-status ${st.cls}">${esc(stockText)}</span>
                            </div>
                            <div class="mc-veh-body">
                              <div class="mc-card-cat">${esc(getCatLabel(item.category))}${item.brand ? ` · <span dir="ltr">${esc(item.brand)}</span>` : ""}</div>
                              <h3>${esc(vehTitle)}</h3>
                              <div class="mc-veh-meta">
                                <span>${esc(seatsLabel)}</span>
                                <span>${esc(transLabel)}</span>
                                <span dir="ltr">${esc(item.drivetrain || "2WD")}</span>
                              </div>
                              <p class="mc-specs">${esc(tr(item.specs_en, item.specs_ar || item.specs_en))}</p>
                              <div class="mc-flags">
                                ${
                                  Number(item.self_drive_allowed) === 1
                                    ? `<span class="mc-flag mc-flag-ok">${tr("Self-drive or With Driver", "قيادة ذاتية أو مع سائق")}</span>`
                                    : `<span class="mc-flag">${tr("SABIL Driver Required", "مع سائق سبيل فقط")}</span>`
                                }
                              </div>
                              <div class="mc-card-foot">
                                <span class="mc-rate">${esc(fmtRate(item))}</span>
                                ${
                                  inBag
                                    ? `<div class="mc-stepper">
                                        <button type="button" class="mc-step-btn" data-step="-1" data-id="${esc(item.id)}" aria-label="${tr("Decrease vehicles", "تقليل العدد")}">−</button>
                                        <span class="mc-step-val">${inBag.qty}</span>
                                        <button type="button" class="mc-step-btn" data-step="1" data-id="${esc(item.id)}" aria-label="${tr("Increase vehicles", "زيادة العدد")}">+</button>
                                      </div>`
                                    : inStock
                                    ? `<button type="button" class="mc-add-btn" data-add="${esc(item.id)}">+ ${tr("Select vehicle", "اختر المركبة")}</button>`
                                    : `<button type="button" class="mc-add-btn mc-add-future" data-add-future="${esc(item.id)}">${tr("Request future dates", "اطلب لتواريخ قادمة")}</button>`
                                }
                              </div>
                            </div>
                          </article>`;
                        })
                        .join("")}
                    </div>`
              }
            </div>

            <aside class="mc-bag" id="mbFleetBag" aria-label="${tr("Vehicle Request & Licensing", "طلب المركبات والترخيص")}">
              <div class="mc-bag-head">
                <div>
                  <div class="mc-bag-kicker">${tr("MOBILITY FLEET REQUEST", "طلب أسطول سبيل للتنقل")}</div>
                  <h3>${esc(bagCountLabel)}</h3>
                </div>
                ${
                  entries.length
                    ? `<button type="button" class="mc-clear-btn" id="mbClearBag">${tr("Clear all", "تفريغ الكل")}</button>`
                    : ""
                }
              </div>

              ${
                entries.length === 0
                  ? `<div class="mc-bag-empty">${tr("Pick sedans, SUVs, expedition 4×4s, or vans from the fleet—or select a quick-start package above.", "اختر سيارات السيدان أو الدفع الرباعي أو الفان من الأسطول، أو اختر باقة جاهزة أعلاه.")}</div>`
                  : `<ul class="mc-bag-list">
                      ${entries
                        .map(
                          ({ item, qty, futureRequest }) => `
                        <li class="mc-bag-item">
                          <img class="mc-bag-thumb" src="${esc(getVehicleImage(item))}" alt="" loading="lazy"/>
                          <div class="mc-bag-item-info">
                            <strong>${esc(tr(item.name_en, item.name_ar || item.name_en))}</strong>
                            <small><span dir="ltr">${esc(item.sku)}</span>${Number(item.self_drive_allowed) === 0 ? ` · ${tr("Driver required", "مع سائق فقط")}` : ""}${futureRequest ? ` · ${tr("Future dates", "تواريخ قادمة")}` : ""}</small>
                          </div>
                          <div class="mc-stepper mc-stepper-sm">
                            <button type="button" class="mc-step-btn" data-step="-1" data-id="${esc(item.id)}">−</button>
                            <span class="mc-step-val">${qty}</span>
                            <button type="button" class="mc-step-btn" data-step="1" data-id="${esc(item.id)}">+</button>
                          </div>
                        </li>`
                        )
                        .join("")}
                    </ul>`
              }

              ${
                estStrings.length
                  ? `<div class="mc-est-bar">
                      <span>${tr("Estimated fleet subtotal", "تقدير مبدئي للمركبات المسعّرة")}</span>
                      <strong>${esc(estStrings.join(" + "))}${hasUnpriced ? ` <small>+ ${tr("quoted vehicles", "مركبات حسب الطلب")}</small>` : ""}</strong>
                    </div>`
                  : ""
              }

              <form id="mbQuoteForm" class="mc-form">
                <div class="mc-op-group">
                  <span class="mc-chip-label">${tr("Driving option", "طريقة القيادة")}</span>
                  <div class="mc-op-toggle" role="radiogroup" aria-label="${tr("Driving option", "طريقة القيادة")}">
                    <button type="button" role="radio" aria-checked="${state.driveMode === "with_driver"}" class="mc-op-btn ${state.driveMode === "with_driver" ? "active" : ""}" data-drivemode="with_driver">
                      <strong>${tr("With SABIL Driver", "مع سائق من سبيل")}</strong>
                      <small>${tr("Chauffeur — all Libya", "سائق معتمد لكافة المناطق")}</small>
                    </button>
                    <button type="button" role="radio" aria-checked="${state.driveMode === "self_drive"}" class="mc-op-btn ${state.driveMode === "self_drive" ? "active" : ""}" data-drivemode="self_drive">
                      <strong>${tr("Self-Drive", "قيادة ذاتية")}</strong>
                      <small>${tr("Client operates vehicle", "العميل يقود المركبة")}</small>
                    </button>
                  </div>
                </div>

                ${
                  state.driveMode === "self_drive"
                    ? `<div class="mc-license-box" id="mcDriveLicenseBox">
                        <div class="mc-license-head">
                          <strong>${tr("Driving Licensing by Location (Self-Drive)", "ترخيص القيادة حسب الوجهة (القيادة الذاتية)")}</strong>
                          <span>${tr("Select each place where you require self-drive licensing. Licensing is issued strictly for Tripoli, Leptis Magna, and Sabratha.", "حدّد كل منطقة ترغب في ترخيص القيادة الذاتية إليها. تتوفر التراخيص حصرياً لطرابلس ولبدة الكبرى وصبراتة.")}</span>
                        </div>

                        <div class="mc-zone-list" role="group" aria-label="${tr("Permitted self-drive licensing zones", "المناطق المسموح بها لترخيص القيادة الذاتية")}">
                          ${SELF_DRIVE_ZONES.map((z) => {
                            const on = state.licensedZones.has(z.id);
                            return `
                            <button type="button" aria-pressed="${on}" class="mc-zone-btn ${on ? "active" : ""}" data-liczone="${z.id}">
                              <span class="mc-zone-check">${on ? "✓" : ""}</span>
                              <span class="mc-zone-text">
                                <strong>${esc(tr(z.en, z.ar))}</strong>
                                <small>${esc(tr(z.subEn, z.subAr))}</small>
                              </span>
                              <span class="mc-zone-tag">${on ? tr("Licensed", "مُرخّص") : tr("Add license", "أضف ترخيصاً")}</span>
                            </button>`;
                          }).join("")}
                        </div>

                        <div class="mc-license-options" role="radiogroup" aria-label="${tr("Driving license arrangement", "ترتيب رخصة القيادة")}">
                          ${DRIVER_LICENSE_MODES.map(
                            (opt) => `
                            <button type="button" role="radio" aria-checked="${state.licenseMode === opt.id}" class="mc-license-opt ${state.licenseMode === opt.id ? "active" : ""}" data-licmode="${opt.id}">
                              <span class="mc-radio-dot"></span>
                              <span>
                                <strong>${esc(tr(opt.en, opt.ar))}</strong>
                                <small>${esc(tr(opt.descEn, opt.descAr))}</small>
                              </span>
                            </button>`
                          ).join("")}
                        </div>

                        ${
                          state.licenseMode === "client_license"
                            ? `<label class="mc-field">
                                <span>${tr("Libyan license / IDP reference (optional)", "رقم الرخصة الليبية أو الدولية (اختياري)")}</span>
                                <input type="text" id="mbLicenseRef" maxlength="140" value="${esc(state.licenseRef)}" placeholder="${esc(tr("e.g. IDP #, issuing country", "مثلاً: رقم الرخصة وبلد الإصدار"))}"/>
                              </label>`
                            : ""
                        }

                        <div class="mc-remote-block">
                          <div class="mc-remote-title">${tr("Remote Areas — No Self-Drive Licensing", "المناطق البعيدة — لا يتوفر ترخيص قيادة ذاتية")}</div>
                          <p>${tr("Self-drive licensing is not available for remote or desert areas. A licensed SABIL driver is required for:", "لا تُصدر تراخيص قيادة ذاتية للمناطق البعيدة أو الصحراوية؛ ويلزم وجود سائق معتمد من سبيل للوجهات التالية:")}</p>
                          <div class="mc-remote-chips">
                            ${REMOTE_ZONES.map((rz) => `<span class="mc-remote-chip">${esc(tr(rz.en, rz.ar))}</span>`).join("")}
                          </div>
                          <button type="button" class="mc-switch-driver-btn" id="mbSwitchToDriver">${tr("Travelling to remote areas? Switch to With SABIL Driver →", "هل تخطط لزيارة مناطق بعيدة؟ انتقل إلى «مع سائق من سبيل» ←")}</button>
                        </div>

                        ${
                          chauffeurOnlyWarn
                            ? `<div class="mc-license-note">
                                ${tr(
                                  "Note: One or more selected vehicles (minibus, coach, or support truck) require a commercial SABIL driver and cannot be self-driven.",
                                  "ملاحظة: تتطلب إحدى المركبات المختارة (الحافلات أو شاحنة الدعم) سائقاً تجارياً معتمداً من سبيل ولا تتاح للقيادة الذاتية."
                                )}
                              </div>`
                            : ""
                        }
                      </div>`
                    : `<div class="mc-chip-group">
                        <span class="mc-chip-label">${tr("Operating routes & destinations (all Libya)", "المسارات والوجهات (كافة مناطق ليبيا)")}</span>
                        <div class="mc-chips">
                          ${ALL_DESTINATIONS.map(
                            (loc) => `
                            <button type="button" class="mc-chip ${state.destinations.has(loc.id) ? "active" : ""}" data-dest="${loc.id}">
                              ${esc(tr(loc.en, loc.ar))}
                            </button>`
                          ).join("")}
                        </div>
                      </div>`
                }

                <div class="mc-form-row">
                  <label>
                    <span>${tr("Rental days", "عدد الأيام")}</span>
                    <input type="number" id="mbDays" min="1" max="90" value="${state.days}"/>
                  </label>
                  <label>
                    <span>${tr("Passengers", "عدد الركاب")}</span>
                    <input type="number" id="mbPax" min="1" max="80" value="${state.passengers}"/>
                  </label>
                </div>

                <div class="mc-form-row">
                  <label>
                    <span>${tr("Start date", "تاريخ البدء")}</span>
                    <input type="date" id="mbDate" value="${esc(state.startDate)}"/>
                  </label>
                  <label>
                    <span>${tr("Pickup point", "موقع الاستلام")}</span>
                    <input type="text" id="mbPickup" maxlength="140" value="${esc(state.pickup)}" placeholder="${esc(tr("MJI Airport / Hotel", "مطار معيتيقة / الفندق"))}"/>
                  </label>
                </div>

                <div class="mc-chip-group">
                  <span class="mc-chip-label">${tr("Connected SABIL support", "خدمات مساندة من سبيل")}</span>
                  <div class="mc-chips">
                    ${ADDONS.map(
                      (ad) => `
                      <button type="button" class="mc-chip ${state.addons.has(ad.id) ? "active" : ""}" data-addon="${ad.id}">
                        ${esc(tr(ad.en, ad.ar))}
                      </button>`
                    ).join("")}
                  </div>
                </div>

                <div class="mc-divider"></div>
                <div class="sabil-auth-gate-slot" id="mbAuthGate"></div>

                <label class="mc-field">
                  <span>${tr("Your name / Organisation *", "الاسم أو الجهة *")}</span>
                  <input type="text" id="mbName" required maxlength="120" value="${esc(state.name)}" placeholder="${esc(tr("Full name or company", "الاسم الكامل أو اسم الشركة"))}"/>
                </label>

                <label class="mc-field">
                  <span>${tr("Email or WhatsApp / phone *", "البريد الإلكتروني أو رقم الهاتف *")}</span>
                  <input type="text" id="mbContact" required maxlength="160" value="${esc(state.contact)}" placeholder="${esc(tr("name@company.com or +218 91…", "example@company.com أو +218 91…"))}"/>
                </label>

                <label class="mc-field">
                  <span>${tr("Trip details or special requirements", "تفاصيل الرحلة أو متطلبات إضافية")}</span>
                  <textarea id="mbNotes" rows="3" maxlength="1200" placeholder="${esc(tr("Flight number, child seat, luggage volume, long-term contract…", "رقم الرحلة، حجم الأمتعة، مقعد أطفال، عقد طويل الأجل…"))}">${esc(state.notes)}</textarea>
                </label>

                <div class="sabil-turnstile-slot" id="mbTurnstileSlot"></div>

                <button type="submit" class="button button-bronze mc-submit" ${state.submitting ? "disabled" : ""}>
                  ${
                    state.submitting
                      ? tr("Sending fleet request…", "جارٍ إرسال طلب التنقل…")
                      : entries.length
                      ? tr("Request mobility quotation ↗", "اطلب عرض سعر للمركبات ↗")
                      : tr("Send custom mobility enquiry ↗", "أرسل طلب تنقل مخصّص ↗")
                  }
                </button>

                ${
                  state.feedback
                    ? `<div class="mc-feedback ${state.feedback.ok ? "is-ok" : "is-err"}" role="status">
                        ${esc(state.feedback.text)}
                        ${state.feedback.ref ? `<strong dir="ltr">${esc(state.feedback.ref)}</strong>` : ""}
                      </div>`
                    : `<p class="mc-footnote">${tr("Submitting sends your vehicle manifest and driving/licensing selection directly to SABIL Mobility. Availability, deposits, and final authorization are confirmed individually.", "يُرسل الطلب بقائمة المركبات وخيار القيادة والترخيص مباشرة إلى فريق سبيل للتنقل، وتُؤكَّد الترتيبات والتراخيص النهائية لكل طلب على حدة.")}</p>`
                }
              </form>
            </aside>
          </div>
        </div>
      </section>
    `;

    bindEvents();
    const mbAuthSlot = root.querySelector("#mbAuthGate");
    if (mbAuthSlot && window.SabilAuth) window.SabilAuth.renderGate(mbAuthSlot);
    const mbTsSlot = root.querySelector("#mbTurnstileSlot");
    if (mbTsSlot && window.SabilTurnstile && !state.submitting) {
      window.SabilTurnstile.mount("mobility-catalog", mbTsSlot, "mobility_enquiry", { delayMs: 250 });
    }
  };

  const bindEvents = () => {
    root.querySelectorAll("[data-preset]").forEach((btn) =>
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset))
    );
    root.querySelectorAll("[data-cat]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        render();
      })
    );

    const searchEl = root.querySelector("#mbSearch");
    if (searchEl) {
      searchEl.addEventListener("input", (e) => {
        state.search = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextEl = root.querySelector("#mbSearch");
        if (nextEl) {
          nextEl.focus();
          if (typeof pos === "number") nextEl.setSelectionRange(pos, pos);
        }
      });
    }

    const availEl = root.querySelector("#mbAvailOnly");
    if (availEl) {
      availEl.addEventListener("change", (e) => {
        state.availableOnly = e.target.checked;
        render();
      });
    }

    root.querySelector("#mbRetry")?.addEventListener("click", loadFleet);
    root.querySelector("#mbResetFilters")?.addEventListener("click", () => {
      state.category = "all";
      state.search = "";
      state.availableOnly = false;
      render();
    });

    root.querySelectorAll("[data-add]").forEach((btn) =>
      btn.addEventListener("click", () => addVehicle(btn.dataset.add, false))
    );
    root.querySelectorAll("[data-add-future]").forEach((btn) =>
      btn.addEventListener("click", () => addVehicle(btn.dataset.addFuture, true))
    );
    root.querySelectorAll("[data-step]").forEach((btn) =>
      btn.addEventListener("click", () => stepVehicle(btn.dataset.id, Number(btn.dataset.step)))
    );

    root.querySelector("#mbClearBag")?.addEventListener("click", () => {
      state.fleet = {};
      state.activePreset = "";
      render();
    });

    root.querySelectorAll("[data-drivemode]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.driveMode = btn.dataset.drivemode;
        if (state.driveMode === "self_drive" && state.licensedZones.size === 0) {
          state.licensedZones.add("tripoli");
        }
        render();
      })
    );

    root.querySelectorAll("[data-liczone]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const zId = btn.dataset.liczone;
        if (state.licensedZones.has(zId)) state.licensedZones.delete(zId);
        else state.licensedZones.add(zId);
        render();
      })
    );

    root.querySelectorAll("[data-licmode]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.licenseMode = btn.dataset.licmode;
        render();
      })
    );

    root.querySelector("#mbSwitchToDriver")?.addEventListener("click", () => {
      state.driveMode = "with_driver";
      render();
    });

    root.querySelectorAll("[data-dest]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.dest;
        if (state.destinations.has(id)) state.destinations.delete(id);
        else state.destinations.add(id);
        render();
      })
    );

    root.querySelectorAll("[data-addon]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.addon;
        if (state.addons.has(id)) state.addons.delete(id);
        else state.addons.add(id);
        render();
      })
    );

    const bindVal = (sel, key, num = false) => {
      const el = root.querySelector(sel);
      if (el) {
        el.addEventListener("input", (e) => {
          state[key] = num ? Math.max(1, parseInt(e.target.value, 10) || 1) : e.target.value;
        });
      }
    };
    bindVal("#mbLicenseRef", "licenseRef", false);
    bindVal("#mbDays", "days", true);
    bindVal("#mbPax", "passengers", true);
    bindVal("#mbDate", "startDate", false);
    bindVal("#mbPickup", "pickup", false);
    bindVal("#mbName", "name", false);
    bindVal("#mbContact", "contact", false);
    bindVal("#mbNotes", "notes", false);

    const form = root.querySelector("#mbQuoteForm");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (state.submitting) return;
        if (window.SabilAuth && !window.SabilAuth.requireSignIn()) return;
        const name = state.name.trim();
        const contact = state.contact.trim();
        if (!name || !contact) {
          state.feedback = {
            ok: false,
            text: tr("Please enter your name and email or phone number.", "يرجى إدخال الاسم والبريد الإلكتروني أو رقم الهاتف."),
          };
          render();
          return;
        }
        const entries = fleetEntries();
        if (entries.length === 0 && !state.notes.trim()) {
          state.feedback = {
            ok: false,
            text: tr("Select at least one vehicle or describe your transport needs in the notes.", "اختر مركبة واحدة على الأقل أو اذكر احتياجاتك في الملاحظات."),
          };
          render();
          return;
        }
        if (state.driveMode === "self_drive" && state.licensedZones.size === 0) {
          state.feedback = {
            ok: false,
            text: tr("Please select at least one permitted driving zone (Tripoli, Leptis Magna, or Sabratha) for self-drive.", "يرجى اختيار منطقة واحدة على الأقل من مناطق القيادة الذاتية المصرّح بها (طرابلس أو لبدة الكبرى أو صبراتة)."),
          };
          render();
          return;
        }

        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
        const addonLabels = ADDONS.filter((a) => state.addons.has(a.id)).map((a) => a.en);

        let routeSummary = "";
        let licensingLine = null;
        if (state.driveMode === "self_drive") {
          const zLabels = SELF_DRIVE_ZONES.filter((z) => state.licensedZones.has(z.id)).map((z) => z.en);
          const licObj = DRIVER_LICENSE_MODES.find((x) => x.id === state.licenseMode);
          routeSummary = `Self-drive permitted zones (licensed): ${zLabels.join(", ")}`;
          licensingLine = `Driving licensing arrangement: ${licObj ? licObj.en : state.licenseMode}${
            state.licenseMode === "client_license" && state.licenseRef.trim() ? ` (Ref: ${state.licenseRef.trim()})` : ""
          }`;
        } else {
          const dLabels = ALL_DESTINATIONS.filter((d) => state.destinations.has(d.id)).map((d) => d.en);
          routeSummary = dLabels.length ? `Routes / destinations: ${dLabels.join(", ")}` : "Routes: To be confirmed";
        }

        const lines = [
          "SABIL Mobility — Vehicle & Transport Request",
          `Driving option: ${state.driveMode === "with_driver" ? "With SABIL Driver / Chauffeur" : "Self-Drive (Client Operated)"}`,
          routeSummary,
          licensingLine,
          `Duration: ${state.days} day(s) | Passengers: ${state.passengers}`,
          state.startDate ? `Start date: ${state.startDate}` : null,
          state.pickup.trim() ? `Pickup point: ${state.pickup.trim()}` : null,
          addonLabels.length ? `Connected SABIL support: ${addonLabels.join(", ")}` : null,
          "",
          entries.length ? "Selected Vehicles:" : "Vehicles: Custom request (see notes)",
          ...entries.map(
            ({ item, qty, futureRequest }) =>
              `- [${item.sku}] ${item.name_en} (${item.seats} seats, ${item.drivetrain}) × ${qty}${futureRequest ? " (Future dates requested)" : ""}${Number(item.self_drive_allowed) === 0 ? " [Driver Required]" : ""}`
          ),
          state.notes.trim() ? `\nAdditional notes:\n${state.notes.trim()}` : null,
        ].filter((x) => x !== null);

        const tsToken = window.SabilTurnstile ? window.SabilTurnstile.get("mobility-catalog").getToken() : "";
        if (!tsToken) {
          const msg = window.SabilTurnstile
            ? window.SabilTurnstile.promptMessage()
            : tr("Please complete the security check before submitting.", "يرجى إتمام التحقق الأمني قبل الإرسال.");
          let fb = form.querySelector(".mc-feedback");
          if (!fb) {
            fb = document.createElement("div");
            fb.className = "mc-feedback is-err";
            fb.setAttribute("role", "status");
            form.appendChild(fb);
          } else {
            fb.className = "mc-feedback is-err";
          }
          fb.textContent = msg;
          return;
        }

        state.submitting = true;
        state.feedback = null;
        render();

        try {
          const resp = await fetch(`${API_BASE}/api/enquiries`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name,
              email: isEmail ? contact : "",
              phone: isEmail ? "" : contact,
              division: "mobility",
              service: "Mobility / Vehicle rental",
              language: isAr() ? "ar" : "en",
              message: lines.join("\n"),
              "cf-turnstile-response": tsToken,
            }),
          });
          const data = await resp.json().catch(() => ({}));
          if (resp.status === 401) {
            window.SabilAuth?.open("register");
            throw new Error(data.error || tr("Please sign in or create a My SABIL account to submit.", "يرجى تسجيل الدخول أو إنشاء حساب في سبيل لإرسال الطلب."));
          }
          if (!resp.ok) throw new Error(data.error || "Request failed");

          state.submitting = false;
          state.feedback = {
            ok: true,
            text: tr(
              "Your vehicle & mobility request has been received by SABIL Mobility operations. Reference:",
              "تم استلام طلب المركبات والتنقل لدى فريق سبيل للتنقل بنجاح. الرقم المرجعي:"
            ),
            ref: data.reference || "",
          };
          render();
          if (typeof window.showToast === "function") {
            window.showToast(tr("Mobility request sent to SABIL.", "تم إرسال طلب التنقل إلى سبيل."));
          }
        } catch (err) {
          state.submitting = false;
          state.feedback = {
            ok: false,
            text: err.message || tr("Could not submit your request right now. Please try again.", "تعذّر إرسال الطلب حالياً. يرجى المحاولة مرة أخرى."),
          };
          render();
        } finally {
          window.SabilTurnstile?.get("mobility-catalog").reset();
        }
      });
    }
  };

  // Wire top 6 .mobility-card overview tiles to jump straight to #fleetCatalog with context
  const wireOverviewCards = () => {
    const actions = [
      () => { state.category = "all"; state.driveMode = "self_drive"; },
      () => { state.category = "sedan"; state.driveMode = "with_driver"; },
      () => { state.category = "suv"; state.driveMode = "with_driver"; },
      () => { state.category = "van_minibus"; state.driveMode = "with_driver"; },
      () => { state.category = "all"; },
      () => { state.category = "expedition_4x4"; state.driveMode = "with_driver"; },
    ];
    document.querySelectorAll(".mobility-grid .mobility-card").forEach((card, idx) => {
      card.style.cursor = "pointer";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      const jump = () => {
        if (actions[idx]) actions[idx]();
        render();
        document.getElementById("fleetCatalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      card.addEventListener("click", jump);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          jump();
        }
      });
    });

    const ctaBtn = document.getElementById("mobilityEnquiry");
    if (ctaBtn) {
      ctaBtn.addEventListener(
        "click",
        (e) => {
          e.preventDefault();
          e.stopImmediatePropagation();
          document.getElementById("fleetCatalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
        },
        true
      );
    }
  };

  const loadFleet = async () => {
    state.loading = true;
    state.error = "";
    render();
    try {
      const resp = await fetch(`${API_BASE}/api/vehicles`, { credentials: "include" });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data.error || "Failed to load fleet");
      state.items = Array.isArray(data.items) ? data.items : [];
      state.loading = false;
      render();
    } catch (err) {
      state.loading = false;
      state.error = tr("Could not load live vehicle fleet.", "تعذّر تحميل أسطول المركبات المباشر.");
      render();
    }
  };

  let lastAuthSignedIn = !!window.SabilAuth?.isSignedIn?.();
  const syncAuthPrefill = () => {
    const nowSignedIn = !!window.SabilAuth?.isSignedIn?.();
    const u = window.SabilAuth?.getUser?.();
    if (u && u.id) {
      let dirty = false;
      if (!state.name && u.fullName) { state.name = u.fullName; dirty = true; }
      if (!state.contact && u.email) { state.contact = u.email; dirty = true; }
      if (dirty) {
        const nEl = root.querySelector("#mbName");
        const cEl = root.querySelector("#mbContact");
        if (nEl && !nEl.value) nEl.value = state.name;
        if (cEl && !cEl.value) cEl.value = state.contact;
      }
    }
    if (nowSignedIn !== lastAuthSignedIn) {
      lastAuthSignedIn = nowSignedIn;
      loadFleet();
    }
  };
  window.addEventListener("sabil:auth-changed", syncAuthPrefill);
  window.addEventListener("sabil:lang-changed", () => render());
  syncAuthPrefill();
  wireOverviewCards();
  loadFleet();
})();
