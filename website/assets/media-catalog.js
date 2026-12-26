(() => {
  const root = document.getElementById("mediaCatalog");
  if (!root) return;

  const API_BASE = window.SABIL_API_BASE || "https://sabil-api.muhamedabufaris.workers.dev";
  const isAr = () => document.documentElement.lang === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const arCount = (n, one, two, few, many) =>
    typeof window.sabilArCount === "function" ? window.sabilArCount(n, one, two, few, many) : `${n} ${many}`;

  const CATEGORIES = [
    { id: "all", en: "All Gear", ar: "جميع المعدات" },
    { id: "cameras", en: "Cameras", ar: "الكاميرات" },
    { id: "lenses", en: "Lenses", ar: "العدسات" },
    { id: "gimbals", en: "Gimbals & Grip", ar: "المثبّتات والحوامل" },
    { id: "drones", en: "Drones & Aerial", ar: "الطائرات المسيّرة" },
    { id: "lighting", en: "Lighting", ar: "الإضاءة" },
    { id: "audio", en: "Audio", ar: "الصوت" },
    { id: "monitors_power", en: "Monitors & Power", ar: "الشاشات والطاقة" },
    { id: "support", en: "Support & Crew", ar: "الدعم الميداني" },
  ];

  const PRESETS = [
    {
      id: "doc-run-gun",
      en: "Documentary Run & Gun",
      ar: "حزمة وثائقي متنقلة",
      descEn: "FX6 + 24–70mm GM II + RS 4 Pro + MKH 416 + Wireless Lavs",
      descAr: "كاميرا FX6 + عدسة 24–70 + مثبت RS 4 Pro + صوت ميداني ولاسلكي",
      skus: ["CAM-FX6", "LNS-2470", "GMB-RS4P", "AUD-416", "AUD-WL2"],
      days: 4,
      crew: 3,
      addons: ["fixer-permits", "crew-4x4"],
    },
    {
      id: "cinema-commercial",
      en: "Commercial Cinema Package",
      ar: "حزمة إنتاج سينمائي وتجاري",
      descEn: "RED Komodo 6K + Cinema Primes + Aputure 600d + 7\" Monitor + Wireless Video",
      descAr: "كاميرا RED Komodo 6K + عدسات سينمائية + إضاءة 600d + شاشة ونقل لاسلكي",
      skus: ["CAM-RED6K", "LNS-CINE4", "GRP-SACH75", "LGT-600D", "MON-7HB", "MON-WVT"],
      days: 3,
      crew: 6,
      addons: ["fixer-permits", "desert-power"],
      opMode: "with_operator",
    },
    {
      id: "aerial-heritage",
      en: "Aerial & Heritage Shoot",
      ar: "حزمة تصوير جوي ومواقع تاريخية",
      descEn: "Inspire 3 8K + Mavic 3 Pro Cine + Sony FX3 + Field Power",
      descAr: "طائرة Inspire 3 8K + مافيك 3 برو + كاميرا FX3 + محطة طاقة ميدانية",
      skus: ["DRN-INSP3", "DRN-M3PC", "CAM-FX3", "PWR-EFPRO"],
      days: 2,
      crew: 4,
      addons: ["fixer-permits", "crew-4x4"],
      opMode: "with_operator",
    },
    {
      id: "interview-studio",
      en: "Executive Interview Kit",
      ar: "حزمة مقابلات وبودكاست تنفيذي",
      descEn: "Sony FX3 + A7 IV + Amaran 300c Dual + PavoTube + Zoom F8n Pro + Lavs",
      descAr: "كاميرتان FX3 و A7 IV + إضاءة 300c + أنابيب Nanlite + مسجل Zoom ولاقطات",
      skus: ["CAM-FX3", "CAM-A7IV", "LGT-300C", "LGT-TUBE4", "AUD-F8NP", "AUD-WL2"],
      days: 1,
      crew: 2,
      addons: [],
      opMode: "without_operator",
    },
  ];

  const LOCATIONS = [
    { id: "tripoli", en: "Tripoli & Coastal West", ar: "طرابلس والساحل الغربي" },
    { id: "leptis-sabratha", en: "Leptis Magna & Sabratha", ar: "لبدة الكبرى وصبراتة" },
    { id: "nafusa-ghadames", en: "Jebel Nafusa & Ghadames", ar: "جبل نفوسة وغدامس" },
    { id: "fezzan-sahara", en: "Ubari, Acacus & Fezzan", ar: "أوباري وأكاكوس وفزان" },
    { id: "cyrenaica", en: "Cyrene & Jebel Akhdar", ar: "قورينا والجبل الأخضر" },
    { id: "benghazi", en: "Benghazi & East", ar: "بنغازي والمنطقة الشرقية" },
  ];

  const ADDONS = [
    { id: "fixer-permits", en: "Licensed Fixer & Location Permits", ar: "منسّق إنتاج وتصاريح مواقع" },
    { id: "grip-assistant", en: "On-Set Grip / Tech Assistant", ar: "فني تجهيز ومساعد تصوير" },
    { id: "crew-4x4", en: "Crew 4×4 / Gear Van (Mobility)", ar: "مركبة دفع رباعي / نقل معدات" },
    { id: "desert-power", en: "Portable Generator / Extra Power", ar: "مولّد ميداني / طاقة إضافية" },
  ];

  const LICENSE_OPTIONS = [
    {
      id: "sabil_license",
      en: "Add Equipment Licensing via SABIL",
      ar: "إضافة ترخيص المعدات عبر سبيل",
      descEn: "SABIL arranges official equipment operating & filming licensing for your rental.",
      descAr: "تتولى سبيل استصدار ترخيص تشغيل المعدات وتصاريح التصوير الرسمية لفترة الاستئجار.",
    },
    {
      id: "client_license",
      en: "We already hold a valid license",
      ar: "لدينا ترخيص تشغيل سارٍ",
      descEn: "Provide your permit / license reference below for pre-handover verification.",
      descAr: "اذكر رقم الترخيص أو الجهة المانحة أدناه للتحقق قبل التسليم.",
    },
    {
      id: "no_license",
      en: "No licensing needed (private / studio)",
      ar: "بدون ترخيص إضافي (تصوير داخلي / خاص)",
      descEn: "Equipment-only dry hire subject to SABIL verification & local rules.",
      descAr: "استئجار معدات فقط، ويخضع لمراجعة سبيل والضوابط المحلية.",
    },
  ];

  const STATUS_META = {
    available: { en: "Available", ar: "متوفر", cls: "mc-st-avail" },
    limited: { en: "Limited stock", ar: "كمية محدودة", cls: "mc-st-limited" },
    on_shoot: { en: "On shoot", ar: "قيد التصوير", cls: "mc-st-out" },
    maintenance: { en: "Maintenance", ar: "قيد الصيانة", cls: "mc-st-maint" },
  };

  const EQ_IMAGES = {
    "eq-sony-fx6": "assets/media/equipment/eq-sony-fx6.webp",
    "eq-sony-fx3": "assets/media/equipment/eq-sony-fx3.webp",
    "eq-sony-a7iv": "assets/media/equipment/eq-sony-a7iv.webp",
    "eq-red-komodo": "assets/media/equipment/eq-red-komodo.webp",
    "eq-gm-2470": "assets/media/equipment/eq-gm-2470.webp",
    "eq-gm-70200": "assets/media/equipment/eq-gm-70200.webp",
    "eq-gm-1635": "assets/media/equipment/eq-gm-1635.webp",
    "eq-cine-primes": "assets/media/equipment/eq-cine-primes.webp",
    "eq-rs4-pro": "assets/media/equipment/eq-rs4-pro.webp",
    "eq-rs3-mini": "assets/media/equipment/eq-rs3-mini.webp",
    "eq-sachtler": "assets/media/equipment/eq-sachtler.webp",
    "eq-slider-grip": "assets/media/equipment/eq-slider-grip.webp",
    "eq-inspire3": "assets/media/equipment/eq-inspire3.webp",
    "eq-mavic3-cine": "assets/media/equipment/eq-mavic3-cine.webp",
    "eq-fpv-cine": "assets/media/equipment/eq-fpv-cine.webp",
    "eq-aputure-600d": "assets/media/equipment/eq-aputure-600d.webp",
    "eq-amaran-300c": "assets/media/equipment/eq-amaran-300c.webp",
    "eq-led-tubes": "assets/media/equipment/eq-led-tubes.webp",
    "eq-mkh416": "assets/media/equipment/eq-mkh416.webp",
    "eq-zoom-f8n": "assets/media/equipment/eq-zoom-f8n.webp",
    "eq-wireless-lav": "assets/media/equipment/eq-wireless-lav.webp",
    "eq-monitor-7": "assets/media/equipment/eq-monitor-7.webp",
    "eq-wireless-tx": "assets/media/equipment/eq-wireless-tx.webp",
    "eq-field-power": "assets/media/equipment/eq-field-power.webp",
  };

  const EQ_CAT_FALLBACK = {
    cameras: "assets/media/equipment/eq-sony-fx6.webp",
    lenses: "assets/media/equipment/eq-gm-2470.webp",
    gimbals: "assets/media/equipment/eq-rs4-pro.webp",
    drones: "assets/media/equipment/eq-inspire3.webp",
    lighting: "assets/media/equipment/eq-aputure-600d.webp",
    audio: "assets/media/equipment/eq-mkh416.webp",
    monitors_power: "assets/media/equipment/eq-monitor-7.webp",
    support: "assets/media/equipment/eq-field-power.webp",
  };

  const getEquipmentImage = (item) =>
    item.image_url || EQ_IMAGES[item.id] || EQ_CAT_FALLBACK[item.category] || "assets/media/equipment/eq-sony-fx6.webp";

  const state = {
    loading: true,
    error: "",
    items: [],
    category: "all",
    search: "",
    availableOnly: false,
    activePreset: "",
    kit: {}, // { [id]: { qty, futureRequest } }
    operatorMode: "with_operator", // "with_operator" | "without_operator"
    licenseOption: "sabil_license", // "sabil_license" | "client_license" | "no_license"
    licenseRef: "",
    days: 2,
    crew: 3,
    startDate: "",
    locations: new Set(["tripoli"]),
    addons: new Set(["fixer-permits"]),
    name: "",
    contact: "",
    notes: "",
    submitting: false,
    feedback: null, // { ok, text, ref }
  };

  const getCatLabel = (catId) => {
    const c = CATEGORIES.find((x) => x.id === catId);
    return c ? tr(c.en, c.ar) : catId;
  };

  const fmtRate = (item) => {
    if (!item.show_price || !Number(item.daily_rate_minor)) {
      return tr("Quote on request", "السعر حسب الطلب");
    }
    const withOp = state.operatorMode !== "dry_hire";
    const opMinor = withOp ? Math.max(0, Number(item.operator_rate_minor) || 0) : 0;
    const totalMinor = Number(item.daily_rate_minor) + opMinor;
    const amt = (totalMinor / 100).toLocaleString(isAr() ? "ar-LY" : "en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    const cur = item.currency || "USD";
    const opTag = opMinor > 0 ? (isAr() ? " (شامل المشغّل)" : " (incl. operator)") : "";
    return (isAr() ? `${amt} ${cur} / يوم` : `${amt} ${cur} / day`) + opTag;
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
        const hay = `${it.sku} ${it.brand} ${it.name_en} ${it.name_ar} ${it.specs_en} ${it.specs_ar} ${it.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const kitEntries = () =>
    Object.entries(state.kit)
      .map(([id, meta]) => {
        const item = state.items.find((x) => x.id === id);
        return item ? { item, qty: meta.qty, futureRequest: !!meta.futureRequest } : null;
      })
      .filter(Boolean);

  const kitTotalUnits = () => kitEntries().reduce((s, e) => s + e.qty, 0);

  const hasDroneInKit = () =>
    kitEntries().some((e) => e.item.category === "drones" || Number(e.item.requires_permit) === 1);

  const hasOperatorRequiredInKit = () =>
    kitEntries().some((e) => Number(e.item.requires_operator) === 1);

  const applyPreset = (presetId) => {
    const p = PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    state.activePreset = presetId;
    state.kit = {};
    p.skus.forEach((sku) => {
      const found = state.items.find((it) => String(it.sku || "").toUpperCase() === sku);
      if (found) {
        state.kit[found.id] = { qty: 1, futureRequest: !isInStock(found) };
      }
    });
    if (p.opMode) state.operatorMode = p.opMode;
    state.days = p.days;
    state.crew = p.crew;
    state.addons = new Set(p.addons);
    state.feedback = null;
    render();
  };

  const addToKit = (id, futureRequest = false) => {
    const item = state.items.find((x) => x.id === id);
    if (!item) return;
    const maxQty = futureRequest ? Math.max(1, Number(item.quantity_total) || 1) : Math.max(1, Number(item.quantity_available) || 1);
    const cur = state.kit[id];
    if (cur) {
      cur.qty = Math.min(maxQty, cur.qty + 1);
    } else {
      state.kit[id] = { qty: 1, futureRequest };
    }
    state.activePreset = "";
    state.feedback = null;
    render();
  };

  const stepKit = (id, delta) => {
    const item = state.items.find((x) => x.id === id);
    const cur = state.kit[id];
    if (!item || !cur) return;
    const maxQty = cur.futureRequest ? Math.max(1, Number(item.quantity_total) || 1) : Math.max(1, Number(item.quantity_available) || 1);
    const next = cur.qty + delta;
    if (next <= 0) delete state.kit[id];
    else cur.qty = Math.min(maxQty, next);
    state.activePreset = "";
    render();
  };

  const render = () => {
    const ar = isAr();
    const visibleCats = CATEGORIES.filter((c) => {
      if (c.id === "all") return true;
      if (c.id === "support") return state.items.some((x) => x.category === "support");
      return true;
    });

    const catCount = (cid) =>
      cid === "all" ? state.items.length : state.items.filter((x) => x.category === cid).length;

    const list = filteredItems();
    const entries = kitEntries();
    const totalUnits = kitTotalUnits();
    const droneAlert = hasDroneInKit();

    const liveCountLabel = ar
      ? arCount(state.items.length, "قطعة معدات مسجّلة", "قطعتا معدات مسجّلتان", "قطع معدات مسجّلة", "قطعة معدات مسجّلة")
      : `${state.items.length} gear items listed`;

    const kitCountLabel = ar
      ? arCount(totalUnits, "قطعة في الحقيبة", "قطعتان في الحقيبة", "قطع في الحقيبة", "قطعة في الحقيبة")
      : `${totalUnits} ${totalUnits === 1 ? "item" : "items"} in kit`;

    // Estimate priced items per day if any have show_price=1
    const pricedByCur = {};
    let hasUnpriced = false;
    entries.forEach(({ item, qty }) => {
      if (item.show_price && Number(item.daily_rate_minor) > 0) {
        const cur = item.currency || "USD";
        const opAdd = state.operatorMode !== "dry_hire" ? Math.max(0, Number(item.operator_rate_minor) || 0) : 0;
        pricedByCur[cur] = (pricedByCur[cur] || 0) + (Number(item.daily_rate_minor) + opAdd) * qty * Math.max(1, Number(state.days) || 1);
      } else {
        hasUnpriced = true;
      }
    });
    const estStrings = Object.entries(pricedByCur).map(([cur, minor]) => {
      const val = (minor / 100).toLocaleString(ar ? "ar-LY" : "en-US", { maximumFractionDigits: 2 });
      return `${val} ${cur}`;
    });

    root.innerHTML = `
      <section class="mc-section" id="gearCatalog">
        <div class="section-wrap">
          <div class="mc-header">
            <div>
              <div class="section-kicker">${tr("SABIL / LIVE PRODUCTION GEAR CATALOG", "سبيل / كتالوج معدات الإنتاج المباشر")}</div>
              <h2>${tr("Browse cinema cameras, gimbals, drones &amp; full production gear.", "استعرض الكاميرات السينمائية والمثبّتات والطائرات المسيّرة ومعدات الإنتاج.")}</h2>
              <p>${tr("Live stock status synced directly with SABIL Media operations. Build your exact equipment kit below and request a tailored quotation.", "حالة التوفر محدّثة مباشرة من فريق سبيل للإعلام. اختر معداتك لتجهيز حقيبة الإنتاج واطلب عرض سعر مخصّص.")}</p>
            </div>
            <div class="mc-live-pill">
              <span class="mc-live-dot"></span>
              <span>${state.loading ? tr("Syncing live stock…", "جارٍ مزامنة المخزون…") : esc(liveCountLabel)}</span>
            </div>
          </div>

          <div class="mc-presets">
            <div class="mc-presets-label">${tr("QUICK-START PRODUCTION PACKAGES", "حزم إنتاج جاهزة للانطلاق السريع")}</div>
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
              ${visibleCats
                .map(
                  (c) => `
                <button type="button" role="tab" aria-selected="${state.category === c.id}" class="mc-tab ${state.category === c.id ? "active" : ""}" data-cat="${c.id}">
                  <span>${esc(tr(c.en, c.ar))}</span>
                  <small>${catCount(c.id)}</small>
                </button>`
                )
                .join("")}
            </div>
            <div class="mc-filter-row">
              <input type="search" id="mcSearch" class="mc-search" value="${esc(state.search)}" placeholder="${esc(tr("Search Sony FX6, RS 4 Pro, Inspire 3, Aputure, Sennheiser…", "ابحث بالاسم أو الطراز: FX6، RS 4 Pro، Inspire 3، إضاءة، صوت…"))}"/>
              <label class="mc-avail-toggle">
                <input type="checkbox" id="mcAvailOnly" ${state.availableOnly ? "checked" : ""}/>
                <span>${tr("Available now only", "المتوفر حالياً فقط")}</span>
              </label>
            </div>
          </div>

          <div class="mc-layout">
            <div class="mc-catalog-col">
              ${
                state.loading
                  ? `<div class="mc-state-box">${tr("Loading live equipment inventory…", "جارٍ تحميل قائمة المعدات المتوفرة…")}</div>`
                  : state.error
                  ? `<div class="mc-state-box mc-state-err">${esc(state.error)} <button type="button" class="button button-small button-dark" id="mcRetry">${tr("Retry", "إعادة المحاولة")}</button></div>`
                  : list.length === 0
                  ? `<div class="mc-state-box">${tr("No equipment matches your current filter.", "لا توجد معدات مطابقة لخيارات البحث الحالية.")} <button type="button" class="mc-link-btn" id="mcResetFilters">${tr("Reset filters", "إعادة ضبط الفلاتر")}</button></div>`
                  : `<div class="mc-grid">
                      ${list
                        .map((item) => {
                          const st = STATUS_META[item.availability_status] || STATUS_META.available;
                          const inStock = isInStock(item);
                          const inKit = state.kit[item.id];
                          const availUnits = Number(item.quantity_available) || 0;
                          const totalStock = Number(item.quantity_total) || 1;
                          const stockText = inStock
                            ? ar
                              ? `${st.ar} · ${availUnits}/${totalStock}`
                              : `${st.en} · ${availUnits}/${totalStock}`
                            : tr(st.en, st.ar);
                          const imgSrc = getEquipmentImage(item);
                          const eqTitle = tr(item.name_en, item.name_ar || item.name_en);
                          return `
                          <article class="mc-card mc-veh-card ${inKit ? "is-selected" : ""} ${!inStock ? "is-unavailable" : ""}" data-id="${esc(item.id)}">
                            <div class="mc-veh-photo">
                              <img src="${esc(imgSrc)}" alt="${esc(eqTitle)}" loading="lazy" width="960" height="640"/>
                              <span class="mc-sku mc-photo-sku" dir="ltr">${esc(item.sku)}</span>
                              <span class="mc-status mc-photo-status ${st.cls}">${esc(stockText)}</span>
                            </div>
                            <div class="mc-veh-body">
                              <div class="mc-card-cat">${esc(getCatLabel(item.category))}${item.brand ? ` · <span dir="ltr">${esc(item.brand)}</span>` : ""}</div>
                              <h3>${esc(eqTitle)}</h3>
                              <p class="mc-specs">${esc(tr(item.specs_en, item.specs_ar || item.specs_en))}</p>
                              ${
                                item.requires_permit || item.requires_operator
                                  ? `<div class="mc-flags">
                                      ${item.requires_permit ? `<span class="mc-flag">${tr("Permit required", "يتطلب تصريحاً")}</span>` : ""}
                                      ${item.requires_operator ? `<span class="mc-flag">${tr("Certified operator", "بمشغّل معتمد")}</span>` : ""}
                                    </div>`
                                  : ""
                              }
                              <div class="mc-card-foot">
                                <span class="mc-rate">${esc(fmtRate(item))}</span>
                                ${
                                  inKit
                                    ? `<div class="mc-stepper">
                                        <button type="button" class="mc-step-btn" data-step="-1" data-id="${esc(item.id)}" aria-label="${tr("Decrease quantity", "تقليل الكمية")}">−</button>
                                        <span class="mc-step-val">${inKit.qty}</span>
                                        <button type="button" class="mc-step-btn" data-step="1" data-id="${esc(item.id)}" aria-label="${tr("Increase quantity", "زيادة الكمية")}">+</button>
                                      </div>`
                                    : inStock
                                    ? `<button type="button" class="mc-add-btn" data-add="${esc(item.id)}">+ ${tr("Add to kit", "أضف للحقيبة")}</button>`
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

            <aside class="mc-bag" id="mcKitBag" aria-label="${tr("Production Kit Bag", "حقيبة معدات الإنتاج")}">
              <div class="mc-bag-head">
                <div>
                  <div class="mc-bag-kicker">${tr("PRODUCTION KIT BAG", "حقيبة معدات الإنتاج")}</div>
                  <h3>${esc(kitCountLabel)}</h3>
                </div>
                ${
                  entries.length
                    ? `<button type="button" class="mc-clear-btn" id="mcClearKit">${tr("Clear all", "تفريغ الكل")}</button>`
                    : ""
                }
              </div>

              ${
                entries.length === 0
                  ? `<div class="mc-bag-empty">${tr("Select cameras, lenses, gimbals, drones, lighting, or audio from the catalog—or pick a quick-start package above.", "اختر الكاميرات أو العدسات أو المثبّتات أو الطائرات المسيّرة أو الإضاءة أو الصوت من القائمة، أو اختر حزمة جاهزة أعلاه.")}</div>`
                  : `<ul class="mc-bag-list">
                      ${entries
                        .map(
                          ({ item, qty, futureRequest }) => `
                        <li class="mc-bag-item">
                          <img class="mc-bag-thumb" src="${esc(getEquipmentImage(item))}" alt="${esc(tr(item.name_en, item.name_ar || item.name_en))}" loading="lazy"/>
                          <div class="mc-bag-item-info">
                            <strong>${esc(tr(item.name_en, item.name_ar || item.name_en))}</strong>
                            <small><span dir="ltr">${esc(item.sku)}</span>${futureRequest ? ` · ${tr("Future dates / alt", "تواريخ قادمة / بديل")}` : ""}</small>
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
                      <span>${tr("Estimated gear subtotal", "تقدير مبدئي للمعدات المسعّرة")}</span>
                      <strong>${esc(estStrings.join(" + "))}${hasUnpriced ? ` <small>+ ${tr("quoted items", "معدات حسب الطلب")}</small>` : ""}</strong>
                    </div>`
                  : ""
              }

              ${
                droneAlert
                  ? `<div class="mc-compliance-box">
                      <strong>${tr("Aerial & Drone Permit Notice", "تنبيه تصاريح التصوير الجوي والطائرات المسيّرة")}</strong>
                      <p>${tr("Your kit includes aerial gear. SABIL will route this to our Drone & Aerial Compliance desk—official permissions, certified operators, and insurance must be confirmed prior to operation.", "تتضمن حقيبتك معدات تصوير جوي. سيُحوَّل طلبك تلقائياً إلى قسم الامتثال الجوي في سبيل؛ ويُشترط استيفاء التصاريح الرسمية والتأمين والمشغّلين المعتمدين قبل التشغيل.")}</p>
                    </div>`
                  : ""
              }

              <form id="mcQuoteForm" class="mc-form">
                <div class="mc-op-group">
                  <span class="mc-chip-label">${tr("Operation mode", "طريقة التشغيل")}</span>
                  <div class="mc-op-toggle" role="radiogroup" aria-label="${tr("Operation mode", "طريقة التشغيل")}">
                    <button type="button" role="radio" aria-checked="${state.operatorMode === "with_operator"}" class="mc-op-btn ${state.operatorMode === "with_operator" ? "active" : ""}" data-opmode="with_operator">
                      <strong>${tr("With Operator", "مع مشغّل")}</strong>
                      <small>${tr("Certified SABIL crew", "فني معتمد من سبيل")}</small>
                    </button>
                    <button type="button" role="radio" aria-checked="${state.operatorMode === "without_operator"}" class="mc-op-btn ${state.operatorMode === "without_operator" ? "active" : ""}" data-opmode="without_operator">
                      <strong>${tr("Without Operator", "بدون مشغّل")}</strong>
                      <small>${tr("Equipment only (dry hire)", "استئجار معدات فقط")}</small>
                    </button>
                  </div>
                </div>

                ${
                  state.operatorMode === "without_operator"
                    ? `<div class="mc-license-box" id="mcLicenseBox">
                        <div class="mc-license-head">
                          <strong>${tr("Equipment Licensing Option", "خيار ترخيص المعدات")}</strong>
                          <span>${tr("Choose whether SABIL should arrange operating licensing for your self-operated rental.", "اختر ما إذا كنت ترغب في إضافة ترخيص تشغيل المعدات عبر سبيل لفترة الاستئجار.")}</span>
                        </div>
                        <div class="mc-license-options" role="radiogroup" aria-label="${tr("Equipment licensing", "ترخيص المعدات")}">
                          ${LICENSE_OPTIONS.map(
                            (opt) => `
                            <button type="button" role="radio" aria-checked="${state.licenseOption === opt.id}" class="mc-license-opt ${state.licenseOption === opt.id ? "active" : ""}" data-license="${opt.id}">
                              <span class="mc-radio-dot"></span>
                              <span>
                                <strong>${esc(tr(opt.en, opt.ar))}</strong>
                                <small>${esc(tr(opt.descEn, opt.descAr))}</small>
                              </span>
                            </button>`
                          ).join("")}
                        </div>
                        ${
                          state.licenseOption === "client_license"
                            ? `<label class="mc-field" style="margin-top:8px">
                                <span>${tr("Existing license / permit reference (optional)", "رقم الترخيص أو الجهة المانحة (اختياري)")}</span>
                                <input type="text" id="mcLicenseRef" maxlength="140" value="${esc(state.licenseRef)}" placeholder="${esc(tr("e.g. Permit #, production company, or issuing body", "مثلاً: رقم التصريح أو اسم الشركة أو الجهة المانحة"))}"/>
                              </label>`
                            : ""
                        }
                        ${
                          hasOperatorRequiredInKit()
                            ? `<div class="mc-license-note">
                                ${tr(
                                  "Note: Aerial / drone items in your kit require verified pilot certification & official flight licensing before self-operation — or SABIL can assign a certified pilot for the drone while keeping ground gear without an operator.",
                                  "ملاحظة: تتطلب الطائرات المسيّرة في حقيبتك شهادة طيّار معتمد وترخيص طيران رسمي قبل التشغيل الذاتي، أو يمكن لسبيل توفير طيّار معتمد للطائرة مع إبقاء المعدات الأرضية بدون مشغّل."
                                )}
                              </div>`
                            : ""
                        }
                      </div>`
                    : ""
                }

                <div class="mc-form-row">
                  <label>
                    <span>${tr("Shoot days", "أيام التصوير")}</span>
                    <input type="number" id="mcDays" min="1" max="60" value="${state.days}"/>
                  </label>
                  <label>
                    <span>${tr("Crew size", "عدد الطاقم")}</span>
                    <input type="number" id="mcCrew" min="1" max="80" value="${state.crew}"/>
                  </label>
                </div>

                <label class="mc-field">
                  <span>${tr("Target start date", "تاريخ بدء التصوير المتوقع")}</span>
                  <input type="date" id="mcDate" value="${esc(state.startDate)}"/>
                </label>

                <div class="mc-chip-group">
                  <span class="mc-chip-label">${tr("Filming locations", "مواقع التصوير")}</span>
                  <div class="mc-chips">
                    ${LOCATIONS.map(
                      (loc) => `
                      <button type="button" class="mc-chip ${state.locations.has(loc.id) ? "active" : ""}" data-loc="${loc.id}">
                        ${esc(tr(loc.en, loc.ar))}
                      </button>`
                    ).join("")}
                  </div>
                </div>

                <div class="mc-chip-group">
                  <span class="mc-chip-label">${tr("Connected SABIL support", "خدمات دعم متكاملة من سبيل")}</span>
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
                <div class="sabil-auth-gate-slot" id="mcAuthGate"></div>

                <label class="mc-field">
                  <span>${tr("Your name / Production company *", "الاسم أو شركة الإنتاج *")}</span>
                  <input type="text" id="mcName" required maxlength="120" value="${esc(state.name)}" placeholder="${esc(tr("Full name or company", "الاسم الكامل أو اسم الجهة"))}"/>
                </label>

                <label class="mc-field">
                  <span>${tr("Email or WhatsApp / phone *", "البريد الإلكتروني أو رقم الهاتف *")}</span>
                  <input type="text" id="mcContact" required maxlength="160" value="${esc(state.contact)}" placeholder="${esc(tr("name@studio.com or +218 91…", "example@studio.com أو +218 91…"))}"/>
                </label>

                <label class="mc-field">
                  <span>${tr("Additional gear or shoot notes", "معدات إضافية أو ملاحظات المشروع")}</span>
                  <textarea id="mcNotes" rows="3" maxlength="1200" placeholder="${esc(tr("Special lenses, delivery to hotel/airport, permit details…", "عدسات خاصة، التسليم في الفندق أو المطار، تفاصيل التصاريح…"))}">${esc(state.notes)}</textarea>
                </label>

                <div class="sabil-turnstile-slot" id="mcTurnstileSlot"></div>

                <button type="submit" class="button button-bronze mc-submit" ${state.submitting ? "disabled" : ""}>
                  ${
                    state.submitting
                      ? tr("Sending kit request…", "جارٍ إرسال طلب المعدات…")
                      : entries.length
                      ? tr("Request quotation for this kit ↗", "اطلب عرض سعر لهذه الحقيبة ↗")
                      : tr("Send custom gear enquiry ↗", "أرسل استفسار معدات مخصّص ↗")
                  }
                </button>

                ${
                  state.feedback
                    ? `<div class="mc-feedback ${state.feedback.ok ? "is-ok" : "is-err"}" role="status">
                        ${esc(state.feedback.text)}
                        ${state.feedback.ref ? `<strong dir="ltr">${esc(state.feedback.ref)}</strong>` : ""}
                      </div>`
                    : `<p class="mc-footnote">${tr("Submitting sends an itemized kit manifest directly to SABIL Media operations. Availability, deposit, and final rates are confirmed individually.", "يُرسل الطلب بقائمة المعدات المفصّلة مباشرة إلى فريق سبيل للإعلام. وتُؤكَّد الأسعار النهائية والتوفر والودائع لكل طلب على حدة.")}</p>`
                }
              </form>
            </aside>
          </div>
        </div>
      </section>
    `;

    bindEvents();
    const mcAuthSlot = root.querySelector("#mcAuthGate");
    if (mcAuthSlot && window.SabilAuth) window.SabilAuth.renderGate(mcAuthSlot);
    const mcTsSlot = root.querySelector("#mcTurnstileSlot");
    if (mcTsSlot && window.SabilTurnstile && !state.submitting) {
      window.SabilTurnstile.mount("media-catalog", mcTsSlot, "equipment_enquiry", { delayMs: 250 });
    }
  };

  const bindEvents = () => {
    root.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });
    root.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        render();
      });
    });
    const searchEl = root.querySelector("#mcSearch");
    if (searchEl) {
      searchEl.addEventListener("input", (e) => {
        state.search = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextEl = root.querySelector("#mcSearch");
        if (nextEl) {
          nextEl.focus();
          if (typeof pos === "number") nextEl.setSelectionRange(pos, pos);
        }
      });
    }
    const availEl = root.querySelector("#mcAvailOnly");
    if (availEl) {
      availEl.addEventListener("change", (e) => {
        state.availableOnly = e.target.checked;
        render();
      });
    }
    const retryBtn = root.querySelector("#mcRetry");
    if (retryBtn) retryBtn.addEventListener("click", loadCatalog);

    const resetBtn = root.querySelector("#mcResetFilters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.category = "all";
        state.search = "";
        state.availableOnly = false;
        render();
      });
    }

    root.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => addToKit(btn.dataset.add, false));
    });
    root.querySelectorAll("[data-add-future]").forEach((btn) => {
      btn.addEventListener("click", () => addToKit(btn.dataset.addFuture, true));
    });
    root.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => stepKit(btn.dataset.id, Number(btn.dataset.step)));
    });

    const clearBtn = root.querySelector("#mcClearKit");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.kit = {};
        state.activePreset = "";
        render();
      });
    }

    root.querySelectorAll("[data-loc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.loc;
        if (state.locations.has(id)) state.locations.delete(id);
        else state.locations.add(id);
        render();
      });
    });
    root.querySelectorAll("[data-addon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.addon;
        if (state.addons.has(id)) state.addons.delete(id);
        else state.addons.add(id);
        render();
      });
    });

    root.querySelectorAll("[data-opmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.operatorMode = btn.dataset.opmode;
        render();
      });
    });
    root.querySelectorAll("[data-license]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.licenseOption = btn.dataset.license;
        render();
      });
    });

    const bindVal = (sel, key, num = false) => {
      const el = root.querySelector(sel);
      if (el) {
        el.addEventListener("input", (e) => {
          state[key] = num ? Math.max(1, parseInt(e.target.value, 10) || 1) : e.target.value;
        });
      }
    };
    bindVal("#mcLicenseRef", "licenseRef", false);
    bindVal("#mcDays", "days", true);
    bindVal("#mcCrew", "crew", true);
    bindVal("#mcDate", "startDate", false);
    bindVal("#mcName", "name", false);
    bindVal("#mcContact", "contact", false);
    bindVal("#mcNotes", "notes", false);

    const form = root.querySelector("#mcQuoteForm");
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
        const entries = kitEntries();
        if (entries.length === 0 && !state.notes.trim()) {
          state.feedback = {
            ok: false,
            text: tr("Add at least one gear item to your kit or describe what you need in the notes.", "أضف قطعة معدات واحدة على الأقل إلى الحقيبة أو اذكر ما تحتاجه في الملاحظات."),
          };
          render();
          return;
        }

        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
        const droneReq = hasDroneInKit();
        const locLabels = LOCATIONS.filter((l) => state.locations.has(l.id)).map((l) => l.en);
        const addonLabels = ADDONS.filter((a) => state.addons.has(a.id)).map((a) => a.en);
        const opLabel =
          state.operatorMode === "with_operator"
            ? "With SABIL Operator"
            : "Without Operator (Equipment Only / Dry Hire)";
        const licMeta = LICENSE_OPTIONS.find((x) => x.id === state.licenseOption);
        const licLine =
          state.operatorMode === "without_operator"
            ? `Equipment licensing: ${licMeta ? licMeta.en : state.licenseOption}${
                state.licenseOption === "client_license" && state.licenseRef.trim()
                  ? ` (Ref: ${state.licenseRef.trim()})`
                  : ""
              }`
            : null;

        const lines = [
          "SABIL Media & Equipment — Kit Request",
          `Operation mode: ${opLabel}`,
          licLine,
          `Shoot duration: ${state.days} day(s) | Crew size: ${state.crew}`,
          state.startDate ? `Target start date: ${state.startDate}` : null,
          locLabels.length ? `Locations: ${locLabels.join(", ")}` : null,
          addonLabels.length ? `Production support add-ons: ${addonLabels.join(", ")}` : null,
          "",
          entries.length ? "Selected Equipment Manifest:" : "Equipment: Custom request (see notes)",
          ...entries.map(
            ({ item, qty, futureRequest }) =>
              `- [${item.sku}] ${item.name_en} × ${qty}${futureRequest ? " (Future dates / alternative requested)" : ""}${item.requires_permit ? " [Permit Required]" : ""}`
          ),
          state.notes.trim() ? `\nAdditional notes:\n${state.notes.trim()}` : null,
        ].filter((x) => x !== null);

        const tsToken = window.SabilTurnstile ? window.SabilTurnstile.get("media-catalog").getToken() : "";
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
              division: "media-equipment",
              service: droneReq ? "Drone-related enquiry" : "Media & Equipment",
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
              "Your equipment kit request has been received by SABIL Media operations. Reference:",
              "تم استلام طلب حقيبة المعدات لدى فريق سبيل للإعلام بنجاح. الرقم المرجعي:"
            ),
            ref: data.reference || "",
          };
          render();
          if (typeof window.showToast === "function") {
            window.showToast(tr("Equipment kit request sent to SABIL.", "تم إرسال طلب المعدات إلى سبيل."));
          }
        } catch (err) {
          state.submitting = false;
          state.feedback = {
            ok: false,
            text: err.message || tr("Could not submit your request right now. Please try again.", "تعذّر إرسال الطلب حالياً. يرجى المحاولة مرة أخرى."),
          };
          render();
        } finally {
          window.SabilTurnstile?.get("media-catalog").reset();
        }
      });
    }
  };

  // Wire top .media-card overview tiles to jump straight to matching category
  const wireOverviewCards = () => {
    const mapIdxToCat = ["cameras", "cameras", "lighting", "audio", "all", "drones"];
    document.querySelectorAll(".media-grid .media-card").forEach((card, idx) => {
      card.style.cursor = "pointer";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      const jump = () => {
        state.category = mapIdxToCat[idx] || "all";
        render();
        const target = document.getElementById("gearCatalog");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      card.addEventListener("click", jump);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          jump();
        }
      });
    });

    const ctaBtn = document.getElementById("mediaEnquiry");
    if (ctaBtn) {
      ctaBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        const target = document.getElementById("gearCatalog");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }, true);
    }
  };

  const loadCatalog = async () => {
    state.loading = true;
    state.error = "";
    render();
    try {
      const resp = await fetch(`${API_BASE}/api/equipment`, { credentials: "include" });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data.error || "Failed to load equipment");
      state.items = Array.isArray(data.items) ? data.items : [];
      state.loading = false;
      render();
    } catch (err) {
      state.loading = false;
      state.error = tr("Could not load live gear inventory.", "تعذّر تحميل قائمة المعدات المباشرة.");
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
        const nEl = root.querySelector("#mcName");
        const cEl = root.querySelector("#mcContact");
        if (nEl && !nEl.value) nEl.value = state.name;
        if (cEl && !cEl.value) cEl.value = state.contact;
      }
    }
    if (nowSignedIn !== lastAuthSignedIn) {
      lastAuthSignedIn = nowSignedIn;
      loadCatalog();
    }
  };
  window.addEventListener("sabil:auth-changed", syncAuthPrefill);
  window.addEventListener("sabil:lang-changed", () => render());
  syncAuthPrefill();
  wireOverviewCards();
  loadCatalog();
})();
