(() => {
  const API = "https://sabil-api.muhamedabufaris.workers.dev";
  const REGIONS = window.SABIL_LIBYA_REGIONS || [];
  const SITES = window.SABIL_LIBYA_SITES || [];
  const SHORTLIST_KEY = "sabil_tour_sites";

  const byId = (id) => document.getElementById(id);
  const isAr = () => document.documentElement.lang === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const PRESETS = [
    {
      id: "quick-west",
      days: 4,
      title_en: "Quick Western Classics",
      title_ar: "كلاسيكيات الغرب السريعة",
      meta_en: "4 days · 2 UNESCO sites · Tripoli (MJI)",
      meta_ar: "4 أيام · موقعان في اليونسكو · طرابلس (MJI)",
      desc_en: "Ideal first visit: Tripoli's Old Medina plus full-day guided tours to Leptis Magna and coastal Sabratha.",
      desc_ar: "مثالية لأول زيارة: مدينة طرابلس القديمة مع جولتين إلى لبدة الكبرى وصبراتة الساحلية.",
      stops: [
        { id: "tripoli", days: 2 },
        { id: "leptis-magna", days: 1 },
        { id: "sabratha", days: 1 },
      ],
    },
    {
      id: "west-ghadames",
      days: 7,
      title_en: "Western Heritage & Ghadames",
      title_ar: "تراث الغرب وواحة غدامس",
      meta_en: "7 days · 3 UNESCO sites · Coast to Oasis",
      meta_ar: "7 أيام · 3 مواقع في اليونسكو · من الساحل إلى الواحة",
      desc_en: "Libya's signature one-week circuit: Roman coastal ruins, Jebel Nafusa fortified granaries, and UNESCO Ghadames.",
      desc_ar: "المسار الأسبوعي الأبرز: الآثار الرومانية الساحلية وقصور جبل نفوسة ومدينة غدامس القديمة.",
      stops: [
        { id: "tripoli", days: 2 },
        { id: "sabratha", days: 1 },
        { id: "leptis-magna", days: 1 },
        { id: "jebel-nafusa", days: 1 },
        { id: "ghadames", days: 2 },
      ],
    },
    {
      id: "sahara-acacus",
      days: 10,
      title_en: "Fezzan Sahara & Acacus Expedition",
      title_ar: "استكشاف فزان وأوباري وجبال أكاكوس",
      meta_en: "10 days · 4x4 Camps · UNESCO Rock Art",
      meta_ar: "10 أيام · تخييم 4×4 · فنون أكاكوس الصخرية",
      desc_en: "Deep-desert 4x4 adventure across Ubari oasis lakes (Gaberoun & Um el Ma), ancient Germa, Wadi Mathendous, Ghat, and Acacus.",
      desc_ar: "مغامرة دفع رباعي عبر بحيرات أوباري (قبرعون وأم الماء) وجرمة ووادي متخندوش وغات وجبال أكاكوس.",
      stops: [
        { id: "tripoli", days: 1 },
        { id: "sebha", days: 1 },
        { id: "germa", days: 1 },
        { id: "gaberoun", days: 1 },
        { id: "um-el-ma", days: 1 },
        { id: "wadi-mathendous", days: 1 },
        { id: "ghat", days: 1 },
        { id: "acacus", days: 3 },
      ],
    },
    {
      id: "cyrenaica-east",
      days: 7,
      title_en: "Cyrenaica & Classical East",
      title_ar: "برقة والكلاسيكيات الإغريقية",
      meta_en: "7 days · Benghazi (BEN) · Green Mountain",
      meta_ar: "7 أيام · بنغازي (BEN) · الجبل الأخضر",
      desc_en: "Hellenic temples at UNESCO Cyrene, sunken harbor ruins of Apollonia, Ptolemais, Qasr Libya mosaics, and Jebel Akhdar.",
      desc_ar: "معابد قورينا الإغريقية وميناء أبولونيا الغارق وبطولمايس وفسيفساء قصر ليبيا والجبل الأخضر.",
      stops: [
        { id: "benghazi", days: 1 },
        { id: "ptolemais", days: 1 },
        { id: "qasr-libya", days: 1 },
        { id: "jebel-akhdar", days: 1 },
        { id: "cyrene", days: 2 },
        { id: "apollonia", days: 1 },
      ],
    },
  ];

  const siteById = (id) => SITES.find((s) => s.id === id);
  const regionById = (id) => REGIONS.find((r) => r.id === id) || { name_en: id, name_ar: id };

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
  const VEH_FALLBACK = {
    sedan: "assets/media/fleet/veh-camry.webp",
    suv: "assets/media/fleet/veh-prado.webp",
    expedition_4x4: "assets/media/fleet/veh-lc76.webp",
    van_minibus: "assets/media/fleet/veh-vclass.webp",
    utility_support: "assets/media/fleet/veh-gearvan.webp",
  };
  const getVehImg = (v) => v.image_url || VEH_IMAGES[v.id] || VEH_FALLBACK[v.category] || "assets/media/fleet/veh-prado.webp";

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
  const EQ_FALLBACK = {
    cameras: "assets/media/equipment/eq-sony-fx6.webp",
    lenses: "assets/media/equipment/eq-gm-2470.webp",
    gimbals: "assets/media/equipment/eq-rs4-pro.webp",
    drones: "assets/media/equipment/eq-inspire3.webp",
    lighting: "assets/media/equipment/eq-aputure-600d.webp",
    audio: "assets/media/equipment/eq-mkh416.webp",
    monitors_power: "assets/media/equipment/eq-monitor-7.webp",
    support: "assets/media/equipment/eq-field-power.webp",
  };
  const getEqImg = (e) => e.image_url || EQ_IMAGES[e.id] || EQ_FALLBACK[e.category] || "assets/media/equipment/eq-sony-fx6.webp";

  const VEH_CATS = [
    ["all", "All", "الكل"],
    ["sedan", "Sedans", "سيدان"],
    ["suv", "SUVs", "SUV"],
    ["expedition_4x4", "Expedition 4×4", "دفع رباعي صحراوي"],
    ["van_minibus", "Vans & Coaches", "فان وحافلات"],
    ["utility_support", "Utility", "دعم"],
  ];
  const EQ_CATS = [
    ["all", "All", "الكل"],
    ["cameras", "Cameras", "الكاميرات"],
    ["lenses", "Lenses", "العدسات"],
    ["gimbals", "Gimbals & Grip", "المثبّتات"],
    ["drones", "Drones", "المسيّرات"],
    ["lighting", "Lighting", "الإضاءة"],
    ["audio", "Audio", "الصوت"],
    ["monitors_power", "Monitors & Power", "الشاشات والطاقة"],
  ];

  // Strictly ONLY these 3 places offer self-drive driving licensing
  const SELF_DRIVE_ZONES = [
    { id: "tripoli", en: "Tripoli", ar: "طرابلس" },
    { id: "leptis-magna", en: "Leptis Magna", ar: "لبدة الكبرى" },
    { id: "sabratha", en: "Sabratha", ar: "صبراتة" },
  ];
  const PERMITTED_SD_IDS = new Set(SELF_DRIVE_ZONES.map((z) => z.id));

  const DRIVER_LIC_MODES = [
    { id: "sabil_license", en: "Arrange driving licensing via SABIL", ar: "استصدار ترخيص القيادة عبر سبيل" },
    { id: "client_license", en: "Client holds valid Libyan / International License (IDP)", ar: "العميل يحمل رخصة ليبية أو دولية سارية" },
  ];

  const EQ_LIC_MODES = [
    { id: "sabil_license", en: "Add Equipment Licensing via SABIL", ar: "إضافة ترخيص المعدات عبر سبيل" },
    { id: "client_license", en: "We already hold a valid equipment license", ar: "لدينا ترخيص تشغيل سارٍ" },
    { id: "no_license", en: "No licensing needed (private / studio)", ar: "بدون ترخيص إضافي (استخدام خاص)" },
  ];

  const state = {
    activePreset: null,
    regionFilter: "all",
    search: "",
    stops: [], // [{ id, days, activities: [actId, ...] }]
    rentals: {
      tab: "vehicles", // "vehicles" | "equipment"
      loading: true,
      vehicles: [],
      equipment: [],
      vehCat: "all",
      eqCat: "all",
      vehSearch: "",
      eqSearch: "",
      selectedVehicles: {}, // { [id]: qty }
      selectedEquipment: {}, // { [id]: qty }
      driveMode: "with_driver", // "with_driver" | "self_drive"
      licensedZones: new Set(["tripoli"]),
      driveLicMode: "sabil_license",
      driveLicRef: "",
      eqOpMode: "with_operator", // "with_operator" | "without_operator"
      eqLicMode: "sabil_license",
      eqLicRef: "",
    },
  };

  function defaultActivities(siteId) {
    const s = siteById(siteId);
    return s && s.activities && s.activities.length ? [s.activities[0].id] : [];
  }

  function persistShortlist() {
    try {
      localStorage.setItem(SHORTLIST_KEY, JSON.stringify(state.stops.map((x) => x.id)));
    } catch {}
  }

  function loadInitialStops() {
    const params = new URLSearchParams(location.search);
    const presetParam = params.get("preset");
    if (presetParam && PRESETS.some((p) => p.id === presetParam)) {
      applyPreset(presetParam, false);
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(SHORTLIST_KEY) || "[]");
      if (Array.isArray(saved) && saved.length) {
        const valid = saved.filter((id) => siteById(id));
        if (valid.length) {
          state.stops = valid.map((id) => {
            const s = siteById(id);
            return { id, days: s.recommended_days || 1, activities: defaultActivities(id) };
          });
          return;
        }
      }
    } catch {}
    // Default to the signature 7-day Western Heritage & Ghadames blueprint so visitors immediately see a rich working route
    applyPreset("west-ghadames", false);
  }

  function applyPreset(presetId, notifyUser = true) {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    state.activePreset = presetId;
    state.stops = preset.stops
      .filter((st) => siteById(st.id))
      .map((st) => ({
        id: st.id,
        days: st.days,
        activities: defaultActivities(st.id),
      }));
    persistShortlist();
    renderAll();
    if (notifyUser && typeof window.toast === "function") {
      window.toast(tr(`Loaded "${preset.title_en}" blueprint.`, `تم تحميل مسار "${preset.title_ar}".`));
    }
  }

  function toggleSite(siteId) {
    state.activePreset = null;
    const idx = state.stops.findIndex((s) => s.id === siteId);
    if (idx >= 0) {
      state.stops.splice(idx, 1);
    } else {
      const s = siteById(siteId);
      if (!s) return;
      state.stops.push({ id: siteId, days: s.recommended_days || 1, activities: defaultActivities(siteId) });
    }
    persistShortlist();
    renderAll();
  }

  function toggleActivity(siteId, actId) {
    const stop = state.stops.find((s) => s.id === siteId);
    if (!stop) return;
    const i = stop.activities.indexOf(actId);
    if (i >= 0) stop.activities.splice(i, 1);
    else stop.activities.push(actId);
    renderSummary();
  }

  function adjustDays(siteId, delta) {
    const stop = state.stops.find((s) => s.id === siteId);
    if (!stop) return;
    stop.days = Math.min(7, Math.max(1, (stop.days || 1) + delta));
    state.activePreset = null;
    renderSummary();
  }

  function moveStop(idx, delta) {
    const next = idx + delta;
    if (next < 0 || next >= state.stops.length) return;
    const [item] = state.stops.splice(idx, 1);
    state.stops.splice(next, 0, item);
    state.activePreset = null;
    persistShortlist();
    renderSummary();
    syncRouteMap();
  }

  function renderPresets() {
    const root = byId("tbPresetsGrid");
    if (!root) return;
    root.innerHTML = PRESETS.map((p) => {
      const active = state.activePreset === p.id;
      return `<button class="tb-preset-card ${active ? "active" : ""}" data-preset="${esc(p.id)}" type="button">
        <span class="tb-preset-meta">${esc(tr(p.meta_en, p.meta_ar))}</span>
        <strong>${esc(tr(p.title_en, p.title_ar))}</strong>
        <p>${esc(tr(p.desc_en, p.desc_ar))}</p>
      </button>`;
    }).join("");
    root.querySelectorAll("[data-preset]").forEach((btn) =>
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset, true))
    );
  }

  function renderRegionTabs() {
    const root = byId("tbRegionTabs");
    if (!root) return;
    const all = `<button class="dest-tab ${state.regionFilter === "all" ? "active" : ""}" data-r="all" type="button">${tr(
      `All (${SITES.length})`,
      `الكل (${SITES.length})`
    )}</button>`;
    const tabs = REGIONS.map((r) => {
      const cnt = SITES.filter((s) => s.region === r.id).length;
      return `<button class="dest-tab ${state.regionFilter === r.id ? "active" : ""}" data-r="${esc(r.id)}" type="button">${esc(
        tr(r.name_en, r.name_ar)
      )} (${cnt})</button>`;
    }).join("");
    root.innerHTML = all + tabs;
    root.querySelectorAll("[data-r]").forEach((b) =>
      b.addEventListener("click", () => {
        state.regionFilter = b.dataset.r;
        renderRegionTabs();
        renderPicker();
      })
    );
  }

  function renderPicker() {
    const root = byId("tbPickerGrid");
    if (!root) return;
    const q = state.search.trim().toLowerCase();
    const list = SITES.filter((s) => {
      if (state.regionFilter !== "all" && s.region !== state.regionFilter) return false;
      if (!q) return true;
      return `${s.name_en} ${s.name_ar} ${s.subtitle_en} ${s.subtitle_ar} ${s.tags.join(" ")}`.toLowerCase().includes(q);
    });

    if (!list.length) {
      root.innerHTML = `<div class="dest-empty">${tr("No matching sites.", "لا توجد معالم مطابقة.")}</div>`;
      return;
    }

    root.innerHTML = list
      .map((site) => {
        const stop = state.stops.find((x) => x.id === site.id);
        const picked = !!stop;
        const reg = regionById(site.region);
        const signedIn = canViewPrices();
        const actsHtml =
          picked && site.activities && site.activities.length
            ? `<div class="tb-pick-acts">
                <div class="tb-pick-acts-label">${tr("Select experiences at this stop:", "اختر التجارب في هذا المعلم:")}</div>
                ${site.activities
                  .map((a) => {
                    const checked = stop.activities.includes(a.id);
                    const priceTag = signedIn && (a.price_en || a.price_ar) ? ` · <b>${esc(tr(a.price_en || a.price_ar, a.price_ar || a.price_en))}</b>` : "";
                    return `<label class="tb-act-check"><input type="checkbox" data-act-site="${esc(site.id)}" data-act-id="${esc(
                      a.id
                    )}" ${checked ? "checked" : ""}/><span>${esc(tr(a.title_en, a.title_ar))} <small>(${esc(
                      a.duration
                    )}${priceTag})</small></span></label>`;
                  })
                  .join("")}
              </div>`
            : "";

        return `<div class="tb-pick-card ${picked ? "picked" : ""}">
          <div class="tb-pick-head">
            <div>
              <div class="tb-pick-kicker">${esc(tr(reg.name_en, reg.name_ar))}${
          site.unesco ? ` · <b>${tr("UNESCO", "اليونسكو")}</b>` : ""
        }</div>
              <h4>${esc(tr(site.name_en, site.name_ar))}</h4>
              <p>${esc(tr(site.subtitle_en, site.subtitle_ar))}</p>
            </div>
            <button class="site-save-btn ${picked ? "saved" : ""}" data-toggle-site="${esc(site.id)}" type="button">${
          picked ? tr("✓ Added", "✓ مضاف") : tr("+ Add stop", "+ أضف")
        }</button>
          </div>
          <div class="tb-pick-meta">
            <span>${
              isAr()
                ? (window.sabilArCount || ((n, o, t, f) => `${n} ${f}`))(
                    site.recommended_days,
                    "يوم واحد مقترح",
                    "يومان مقترحان",
                    "أيام مقترحة",
                    "يوماً مقترحاً"
                  )
                : `${site.recommended_days} ${site.recommended_days === 1 ? "day rec." : "days rec."}`
            }</span>
            <span>${esc(tr(site.best_season_en, site.best_season_ar))}</span>
          </div>
          ${actsHtml}
        </div>`;
      })
      .join("");

    root.querySelectorAll("[data-toggle-site]").forEach((btn) =>
      btn.addEventListener("click", () => toggleSite(btn.dataset.toggleSite))
    );
    root.querySelectorAll("[data-act-site]").forEach((cb) =>
      cb.addEventListener("change", () => toggleActivity(cb.dataset.actSite, cb.dataset.actId))
    );
  }

  function buildLogisticsAdvice() {
    if (!state.stops.length) {
      return [
        tr(
          "Select a blueprint or add stops on the left to build your day-by-day Libya itinerary.",
          "اختر مساراً جاهزاً أو أضف المعالم من القائمة لبناء برنامج رحلتك يوماً بيوم."
        ),
      ];
    }
    const regionsUsed = new Set(state.stops.map((st) => siteById(st.id)?.region).filter(Boolean));
    const totalDays = state.stops.reduce((sum, st) => sum + (st.days || 1), 0);
    const notes = [];

    const hasWest = regionsUsed.has("tripolitania") || regionsUsed.has("nafusa");
    const hasFezzan = regionsUsed.has("fezzan");
    const hasEast = regionsUsed.has("cyrenaica");

    if (hasWest && !hasFezzan && !hasEast) {
      notes.push(
        tr(
          "Recommended gateway: Mitiga International Airport (Tripoli – MJI). All selected stops run overland smoothly from Tripoli.",
          "بوابة الوصول الموصى بها: مطار معيتيقة الدولي (طرابلس – MJI). جميع المعالم المختارة متصلة برياً بسلاسة."
        )
      );
    } else if (hasEast && !hasWest && !hasFezzan) {
      notes.push(
        tr(
          "Recommended gateway: Benina International Airport (Benghazi – BEN). Eastern Cyrenaica routes are coordinated with regional permits.",
          "بوابة الوصول الموصى بها: مطار بنينا الدولي (بنغازي – BEN). تُنسَّق مسارات برقة بالتكامل مع التصاريح الإقليمية."
        )
      );
    } else {
      const gates = [];
      if (hasWest) gates.push(tr("Tripoli (MJI)", "طرابلس (MJI)"));
      if (hasFezzan) gates.push(tr("Sebha/Ghat domestic transfer", "طيران داخلي أو دفع رباعي نحو سبها/غات"));
      if (hasEast) gates.push(tr("Benghazi (BEN)", "بنغازي (BEN)"));
      notes.push(
        tr("Multi-region routing: ", "مسار متعدد الأقاليم: ") + gates.join(" + ")
      );
    }

    if (hasFezzan) {
      notes.push(
        tr(
          "Sahara expedition logistics: 4x4 vehicles, desert camp crew, and October–April travel window recommended for Fezzan & Acacus.",
          "لوجستيات الصحراء: يتطلب مسار فزان وأكاكوس مركبات دفع رباعي وطاقم تخييم، والأفضل السفر بين أكتوبر وأبريل."
        )
      );
    }
    if (regionsUsed.size >= 3 && totalDays < 10) {
      notes.push(
        tr(
          `Pacing tip: Combining ${regionsUsed.size} regions usually feels best with 10+ days to avoid rushed transfer days.`,
          `نصيحة للوتيرة: الجمع بين ${regionsUsed.size} أقاليم يُفضّل له 10 أيام فأكثر لتجنب إرهاق التنقلات.`
        )
      );
    }
    return notes;
  }

  function renderSummary() {
    const totalDays = state.stops.reduce((sum, st) => sum + (st.days || 1), 0);
    const unescoCount = state.stops.filter((st) => siteById(st.id)?.unesco).length;
    const totalActs = state.stops.reduce((sum, st) => sum + (st.activities?.length || 0), 0);
    const arCount = window.sabilArCount || ((n, o, t, f) => `${n} ${f}`);

    const titleEl = byId("tbSummaryTitle");
    if (titleEl) {
      titleEl.textContent = state.stops.length
        ? tr(
            `${totalDays}-Day Custom Libya Route`,
            `برنامج مخصص في ليبيا (${arCount(totalDays, "يوم واحد", "يومان", "أيام", "يوماً")})`
          )
        : tr("Your Libya Route", "مسار رحلتك في ليبيا");
    }

    const metricsEl = byId("tbMetrics");
    if (metricsEl) {
      metricsEl.innerHTML = `
        <div><strong>${totalDays}</strong><span>${tr("Total days", "إجمالي الأيام")}</span></div>
        <div><strong>${state.stops.length}</strong><span>${tr("Sites", "معالم")}</span></div>
        <div><strong>${unescoCount}</strong><span>${tr("UNESCO", "يونسكو")}</span></div>
        <div><strong>${totalActs}</strong><span>${tr("Experiences", "تجارب")}</span></div>`;
    }

    const advEl = byId("tbAdvisor");
    if (advEl) {
      const advice = buildLogisticsAdvice();
      advEl.innerHTML = advice.map((n) => `<p>${esc(n)}</p>`).join("");
    }

    const listEl = byId("tbStopsList");
    if (!listEl) return;
    if (!state.stops.length) {
      listEl.innerHTML = `<div class="tb-stops-empty">${tr(
        "No stops added yet. Pick a blueprint or click + Add stop on any site.",
        "لم تُضف أي معالم بعد. اختر مساراً جاهزاً أو اضغط (+ أضف) على أي معلم."
      )}</div>`;
      return;
    }

    let cursorDay = 1;
    listEl.innerHTML = state.stops
      .map((stop, idx) => {
        const site = siteById(stop.id);
        if (!site) return "";
        const startD = cursorDay;
        const endD = cursorDay + stop.days - 1;
        cursorDay = endD + 1;
        const dayTag =
          startD === endD
            ? tr(`Day ${startD}`, `اليوم ${startD}`)
            : tr(`Days ${startD}–${endD}`, `الأيام ${startD}–${endD}`);

        const pickedActs = (site.activities || [])
          .filter((a) => stop.activities.includes(a.id))
          .map((a) => tr(a.title_en, a.title_ar));

        return `<div class="tb-stop-row">
          <div class="tb-stop-main">
            <span class="tb-day-pill">${esc(dayTag)}</span>
            <div>
              <strong>${esc(tr(site.name_en, site.name_ar))}</strong>
              ${pickedActs.length ? `<small>${esc(pickedActs.join(" · "))}</small>` : ""}
            </div>
          </div>
          <div class="tb-stop-controls">
            <div class="tb-day-stepper">
              <button type="button" data-dec="${esc(site.id)}" aria-label="Decrease days">−</button>
              <span>${stop.days}d</span>
              <button type="button" data-inc="${esc(site.id)}" aria-label="Increase days">+</button>
            </div>
            <button class="tb-icon-btn" type="button" data-up="${idx}" ${idx === 0 ? "disabled" : ""} title="${tr("Move up", "للأعلى")}">↑</button>
            <button class="tb-icon-btn" type="button" data-down="${idx}" ${idx === state.stops.length - 1 ? "disabled" : ""} title="${tr("Move down", "للأسفل")}">↓</button>
            <button class="tb-icon-btn tb-remove-btn" type="button" data-rm="${esc(site.id)}" title="${tr("Remove", "حذف")}">×</button>
          </div>
        </div>`;
      })
      .join("");

    listEl.querySelectorAll("[data-dec]").forEach((b) => b.addEventListener("click", () => adjustDays(b.dataset.dec, -1)));
    listEl.querySelectorAll("[data-inc]").forEach((b) => b.addEventListener("click", () => adjustDays(b.dataset.inc, 1)));
    listEl.querySelectorAll("[data-up]").forEach((b) => b.addEventListener("click", () => moveStop(Number(b.dataset.up), -1)));
    listEl.querySelectorAll("[data-down]").forEach((b) => b.addEventListener("click", () => moveStop(Number(b.dataset.down), 1)));
    listEl.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => toggleSite(b.dataset.rm)));
  }

  function rentalVehicleEntries() {
    return Object.entries(state.rentals.selectedVehicles)
      .map(([id, qty]) => {
        const item = state.rentals.vehicles.find((v) => v.id === id);
        return item && qty > 0 ? { item, qty } : null;
      })
      .filter(Boolean);
  }

  function rentalEquipmentEntries() {
    return Object.entries(state.rentals.selectedEquipment)
      .map(([id, qty]) => {
        const item = state.rentals.equipment.find((e) => e.id === id);
        return item && qty > 0 ? { item, qty } : null;
      })
      .filter(Boolean);
  }

  function remoteStopsInTour() {
    return state.stops
      .map((st) => siteById(st.id))
      .filter((s) => s && !PERMITTED_SD_IDS.has(s.id));
  }

  function stepRentalVehicle(id, delta) {
    const item = state.rentals.vehicles.find((v) => v.id === id);
    if (!item) return;
    const maxQty = Math.max(1, Number(item.quantity_available) || Number(item.quantity_total) || 1);
    const cur = state.rentals.selectedVehicles[id] || 0;
    const next = cur + delta;
    if (next <= 0) delete state.rentals.selectedVehicles[id];
    else state.rentals.selectedVehicles[id] = Math.min(maxQty, next);
    renderRentalsPanel();
    renderRentalsSummary();
  }

  function stepRentalEquipment(id, delta) {
    const item = state.rentals.equipment.find((e) => e.id === id);
    if (!item) return;
    const maxQty = Math.max(1, Number(item.quantity_available) || Number(item.quantity_total) || 1);
    const cur = state.rentals.selectedEquipment[id] || 0;
    const next = cur + delta;
    if (next <= 0) delete state.rentals.selectedEquipment[id];
    else state.rentals.selectedEquipment[id] = Math.min(maxQty, next);
    renderRentalsPanel();
    renderRentalsSummary();
  }

  function renderRentalsPanel() {
    const mount = byId("tbRentalsMount");
    if (!mount) return;
    const R = state.rentals;
    const ar = isAr();
    const vehEntries = rentalVehicleEntries();
    const eqEntries = rentalEquipmentEntries();
    const vehUnits = vehEntries.reduce((s, e) => s + e.qty, 0);
    const eqUnits = eqEntries.reduce((s, e) => s + e.qty, 0);
    const remoteStops = remoteStopsInTour();
    const hasChauffeurOnly = vehEntries.some((e) => Number(e.item.self_drive_allowed) === 0);
    const hasDrone = eqEntries.some((e) => e.item.category === "drones" || Number(e.item.requires_permit) === 1);

    // Sync default licensedZones to include any of Tripoli/Leptis Magna/Sabratha present in tour stops
    const tourPermitted = state.stops.map((s) => s.id).filter((id) => PERMITTED_SD_IDS.has(id));

    const vq = R.vehSearch.trim().toLowerCase();
    const vehList = R.vehicles.filter((v) => {
      if (R.vehCat !== "all" && v.category !== R.vehCat) return false;
      if (vq) {
        const hay = `${v.sku} ${v.brand} ${v.name_en} ${v.name_ar} ${v.drivetrain} ${v.specs_en} ${v.specs_ar}`.toLowerCase();
        if (!hay.includes(vq)) return false;
      }
      return true;
    });

    const eq = R.eqSearch.trim().toLowerCase();
    const eqList = R.equipment.filter((e) => {
      if (R.eqCat !== "all" && e.category !== R.eqCat) return false;
      if (eq) {
        const hay = `${e.sku} ${e.brand} ${e.name_en} ${e.name_ar} ${e.specs_en} ${e.specs_ar}`.toLowerCase();
        if (!hay.includes(eq)) return false;
      }
      return true;
    });

    mount.innerHTML = `
      <div class="tb-panel-head">
        <div>
          <div class="section-kicker">${tr("04 / OPTIONAL RENTALS FOR YOUR TRIP", "04 / إيجار المركبات والمعدات لرحلتك (اختياري)")}</div>
          <h3>${tr("Add Vehicles &amp; Production Equipment to your itinerary", "أضف مركبات التنقل أو معدات التصوير مباشرةً إلى برنامج رحلتك")}</h3>
          <p class="tbr-sub">${tr("Live availability synced with SABIL Mobility &amp; SABIL Media. Everything you select here is bundled into your single custom tour quotation.", "حالة التوفر محدّثة مباشرة من سبيل للتنقل وسبيل للإعلام، وتُدمج جميع اختياراتك تلقائياً ضمن عرض السعر الموحّد لرحلتك.")}</p>
        </div>
        ${
          vehUnits + eqUnits > 0
            ? `<button type="button" class="account-text-button" id="tbrClearRentals">${tr("Clear rentals", "إزالة الإيجارات")}</button>`
            : ""
        }
      </div>

      <div class="tbr-mode-tabs" role="tablist">
        <button type="button" role="tab" aria-selected="${R.tab === "vehicles"}" class="tbr-mode-tab ${R.tab === "vehicles" ? "active" : ""}" data-tbr-tab="vehicles">
          <span>${tr("Vehicle Rentals (Mobility)", "تأجير المركبات (سبيل للتنقل)")}</span>
          <small>${vehUnits > 0 ? vehUnits : R.vehicles.length}</small>
        </button>
        <button type="button" role="tab" aria-selected="${R.tab === "equipment"}" class="tbr-mode-tab ${R.tab === "equipment" ? "active" : ""}" data-tbr-tab="equipment">
          <span>${tr("Media &amp; Production Gear", "معدات التصوير والإنتاج")}</span>
          <small>${eqUnits > 0 ? eqUnits : R.equipment.length}</small>
        </button>
      </div>

      ${
        R.loading
          ? `<div class="dest-empty">${tr("Loading live SABIL fleet &amp; equipment inventory…", "جارٍ تحميل أسطول المركبات ومعدات الإنتاج…")}</div>`
          : R.tab === "vehicles"
          ? `
            <div class="tbr-options-bar">
              <div class="tbr-opt-label">${tr("Driving option for rented vehicles:", "طريقة قيادة المركبات المستأجرة:")}</div>
              <div class="tbr-toggle-row" role="radiogroup">
                <button type="button" role="radio" aria-checked="${R.driveMode === "with_driver"}" class="tbr-toggle-btn ${R.driveMode === "with_driver" ? "active" : ""}" data-tbr-dmode="with_driver">
                  <strong>${tr("With SABIL Driver", "مع سائق من سبيل")}</strong>
                  <small>${tr("Licensed chauffeur — covers all Libya including remote &amp; Sahara routes", "سائق معتمد لجميع مناطق ليبيا بما فيها الصحراء والمناطق البعيدة")}</small>
                </button>
                <button type="button" role="radio" aria-checked="${R.driveMode === "self_drive"}" class="tbr-toggle-btn ${R.driveMode === "self_drive" ? "active" : ""}" data-tbr-dmode="self_drive">
                  <strong>${tr("Self-Drive (Operate Yourself)", "قيادة ذاتية (تشغيل العميل)")}</strong>
                  <small>${tr("Driving licensing available strictly for Tripoli, Leptis Magna &amp; Sabratha", "تراخيص القيادة الذاتية متاحة حصرياً لطرابلس ولبدة الكبرى وصبراتة")}</small>
                </button>
              </div>

              ${
                R.driveMode === "self_drive"
                  ? `<div class="tbr-license-panel" id="tbrDriveLicenseBox">
                      <div class="tbr-lic-title">${tr("Self-Drive Driving Licensing by Place (Tripoli · Leptis Magna · Sabratha Only)", "ترخيص القيادة الذاتية حسب المكان (طرابلس · لبدة الكبرى · صبراتة فقط)")}</div>
                      <p class="tbr-lic-desc">${tr("Select each permitted location where you want self-drive driving licensing. No self-drive licensing is issued for remote areas.", "اختر كل مكان ترغب في ترخيص القيادة الذاتية إليه. لا تُمنح تراخيص قيادة ذاتية للمناطق البعيدة.")}</p>
                      <div class="tbr-zones-grid">
                        ${SELF_DRIVE_ZONES.map((z) => {
                          const on = R.licensedZones.has(z.id);
                          const inTour = tourPermitted.includes(z.id);
                          return `<button type="button" aria-pressed="${on}" class="tbr-zone-pill ${on ? "active" : ""}" data-tbr-zone="${z.id}">
                            <span class="tbr-chk">${on ? "✓" : ""}</span>
                            <span><strong>${esc(tr(z.en, z.ar))}</strong>${inTour ? ` <em>${tr("(in your tour)", "(ضمن مسارك)")}</em>` : ""}</span>
                          </button>`;
                        }).join("")}
                      </div>

                      <div class="tbr-lic-radios">
                        ${DRIVER_LIC_MODES.map(
                          (m) => `<button type="button" role="radio" aria-checked="${R.driveLicMode === m.id}" class="tbr-radio-pill ${R.driveLicMode === m.id ? "active" : ""}" data-tbr-dlic="${m.id}">
                            <span class="tbr-rdot"></span>
                            <span>${esc(tr(m.en, m.ar))}</span>
                          </button>`
                        ).join("")}
                      </div>

                      ${
                        R.driveLicMode === "client_license"
                          ? `<input type="text" id="tbrDriveLicRef" class="tbr-inline-input" maxlength="140" value="${esc(R.driveLicRef)}" placeholder="${esc(tr("Optional: Libyan license / IDP number & issuing country", "اختياري: رقم الرخصة الليبية أو الدولية وبلد الإصدار"))}"/>`
                          : ""
                      }

                      ${
                        remoteStops.length
                          ? `<div class="tbr-warn-box">
                              <div>
                                <strong>${tr("Remote stops detected in your tour — No Self-Drive Licensing", "تضم رحلتك مناطق بعيدة — لا يتوفر لها ترخيص قيادة ذاتية")}</strong>
                                <p>${tr(
                                  `Your itinerary includes ${remoteStops.map((s) => s.name_en).join(", ")}. Self-drive licensing applies strictly to Tripoli, Leptis Magna, and Sabratha; remote/desert legs require a licensed SABIL driver.`,
                                  `يتضمن مسارك: ${remoteStops.map((s) => s.name_ar).join("، ")}. تراخيص القيادة الذاتية مقتصرة على طرابلس ولبدة الكبرى وصبراتة فقط، وتتطلب الوجهات البعيدة سائقاً معتمداً من سبيل.`
                                )}</p>
                              </div>
                              <button type="button" class="button button-small button-dark" id="tbrSwitchDriver">${tr("Switch to With SABIL Driver", "التحويل إلى «مع سائق سبيل»")}</button>
                            </div>`
                          : `<div class="tbr-info-line">${tr("Note: Remote areas outside Tripoli, Leptis Magna, and Sabratha are not eligible for self-drive licensing and require a SABIL driver.", "ملاحظة: المناطق البعيدة خارج طرابلس ولبدة الكبرى وصبراتة لا يشملها ترخيص القيادة الذاتية وتتطلب سائقاً من سبيل.")}</div>`
                      }

                      ${
                        hasChauffeurOnly
                          ? `<div class="tbr-warn-box"><span>${tr("Note: Selected commercial minibuses, coaches, or support trucks require a SABIL driver and cannot be self-driven.", "ملاحظة: الحافلات التجارية أو شاحنات الدعم المختارة تتطلب سائقاً من سبيل ولا تتاح للقيادة الذاتية.")}</span></div>`
                          : ""
                      }
                    </div>`
                  : ""
              }
            </div>

            <div class="tb-picker-controls">
              <div class="dest-tabs">
                ${VEH_CATS.map(([id, en, arLbl]) => {
                  const cnt = id === "all" ? R.vehicles.length : R.vehicles.filter((v) => v.category === id).length;
                  return `<button type="button" class="dest-tab ${R.vehCat === id ? "active" : ""}" data-tbr-vcat="${id}">${esc(tr(en, arLbl))} (${cnt})</button>`;
                }).join("")}
              </div>
              <input type="search" id="tbrVehSearch" class="dest-search" value="${esc(R.vehSearch)}" placeholder="${esc(tr("Search Prado, Camry, Land Cruiser, Mercedes…", "ابحث: برادو، كامري، لاندكروزر، مرسيدس…"))}"/>
            </div>

            <div class="tbr-grid">
              ${vehList
                .map((v) => {
                  const qty = R.selectedVehicles[v.id] || 0;
                  const title = tr(v.name_en, v.name_ar || v.name_en);
                  const avail = (v.availability_status === "available" || v.availability_status === "limited") && Number(v.quantity_available) > 0;
                  const rateTxt = fmtRentalRate(v);
                  return `<div class="tbr-card ${qty > 0 ? "is-picked" : ""}">
                    <div class="tbr-veh-img">
                      <img src="${esc(getVehImg(v))}" alt="${esc(title)}" loading="lazy"/>
                      <span class="tbr-sku" dir="ltr">${esc(v.sku)}</span>
                      <span class="tbr-avail ${avail ? "ok" : "out"}">${avail ? tr(`Avail · ${v.quantity_available}`, `متوفر · ${v.quantity_available}`) : tr("Request dates", "حسب التواريخ")}</span>
                    </div>
                    <div class="tbr-card-body">
                      <h4>${esc(title)}</h4>
                      <div class="tbr-meta">
                        <span>${ar ? `${v.seats} مقاعد` : `${v.seats} seats`}</span>
                        <span dir="ltr">${esc(v.drivetrain)}</span>
                        <span>${Number(v.self_drive_allowed) === 1 ? tr("Self-drive / Driver", "ذاتية / سائق") : tr("Driver only", "بسائق فقط")}</span>
                        ${rateTxt ? `<span style="background:#fdf6e3;color:#7a500c;font-weight:800">${esc(rateTxt)}</span>` : ""}
                      </div>
                      <div class="tbr-card-foot">
                        ${
                          qty > 0
                            ? `<div class="mc-stepper mc-stepper-sm">
                                <button type="button" class="mc-step-btn" data-tbr-vstep="-1" data-id="${esc(v.id)}">−</button>
                                <span class="mc-step-val">${qty}</span>
                                <button type="button" class="mc-step-btn" data-tbr-vstep="1" data-id="${esc(v.id)}">+</button>
                              </div>`
                            : `<button type="button" class="tbr-add-btn" data-tbr-vstep="1" data-id="${esc(v.id)}">+ ${tr("Add to trip", "أضف للرحلة")}</button>`
                        }
                      </div>
                    </div>
                  </div>`;
                })
                .join("")}
            </div>`
          : `
            <div class="tbr-options-bar">
              <div class="tbr-opt-label">${tr("Equipment operation mode:", "طريقة تشغيل معدات التصوير:")}</div>
              <div class="tbr-toggle-row" role="radiogroup">
                <button type="button" role="radio" aria-checked="${R.eqOpMode === "with_operator"}" class="tbr-toggle-btn ${R.eqOpMode === "with_operator" ? "active" : ""}" data-tbr-eqop="with_operator">
                  <strong>${tr("With SABIL Operator", "مع مشغّل من سبيل")}</strong>
                  <small>${tr("Certified camera / gimbal / drone operator included", "مصور أو فني معتمد من سبيل لتشغيل المعدات")}</small>
                </button>
                <button type="button" role="radio" aria-checked="${R.eqOpMode === "without_operator"}" class="tbr-toggle-btn ${R.eqOpMode === "without_operator" ? "active" : ""}" data-tbr-eqop="without_operator">
                  <strong>${tr("Without Operator (Dry Hire)", "بدون مشغّل (معدات فقط)")}</strong>
                  <small>${tr("Self-operated gear with optional equipment licensing", "تشغيل ذاتي للمعدات مع خيار إضافة الترخيص")}</small>
                </button>
              </div>

              ${
                R.eqOpMode === "without_operator"
                  ? `<div class="tbr-license-panel" id="tbrEqLicenseBox">
                      <div class="tbr-lic-title">${tr("Equipment Licensing Option", "خيار ترخيص المعدات")}</div>
                      <div class="tbr-lic-radios">
                        ${EQ_LIC_MODES.map(
                          (m) => `<button type="button" role="radio" aria-checked="${R.eqLicMode === m.id}" class="tbr-radio-pill ${R.eqLicMode === m.id ? "active" : ""}" data-tbr-eqlic="${m.id}">
                            <span class="tbr-rdot"></span>
                            <span>${esc(tr(m.en, m.ar))}</span>
                          </button>`
                        ).join("")}
                      </div>
                      ${
                        R.eqLicMode === "client_license"
                          ? `<input type="text" id="tbrEqLicRef" class="tbr-inline-input" maxlength="140" value="${esc(R.eqLicRef)}" placeholder="${esc(tr("Optional: Permit / license reference or issuing body", "اختياري: رقم الترخيص أو الجهة المانحة"))}"/>`
                          : ""
                      }
                    </div>`
                  : ""
              }

              ${
                hasDrone
                  ? `<div class="tbr-warn-box"><span>${tr("Aerial & Drone Notice: Drones require official flight permissions, insurance, and certified operator verification prior to use in Libya.", "تنبيه التصوير الجوي: تتطلب الطائرات المسيّرة تصاريح طيران رسمية وتأميناً ومشغّلاً معتمداً قبل الاستخدام.")}</span></div>`
                  : ""
              }
            </div>

            <div class="tb-picker-controls">
              <div class="dest-tabs">
                ${EQ_CATS.map(([id, en, arLbl]) => {
                  const cnt = id === "all" ? R.equipment.length : R.equipment.filter((e) => e.category === id).length;
                  return `<button type="button" class="dest-tab ${R.eqCat === id ? "active" : ""}" data-tbr-ecat="${id}">${esc(tr(en, arLbl))} (${cnt})</button>`;
                }).join("")}
              </div>
              <input type="search" id="tbrEqSearch" class="dest-search" value="${esc(R.eqSearch)}" placeholder="${esc(tr("Search FX6, RS 4 Pro, Inspire 3, Aputure…", "ابحث: FX6، RS 4 Pro، Inspire 3، إضاءة…"))}"/>
            </div>

            <div class="tbr-grid">
              ${eqList
                .map((e) => {
                  const qty = R.selectedEquipment[e.id] || 0;
                  const title = tr(e.name_en, e.name_ar || e.name_en);
                  const avail = (e.availability_status === "available" || e.availability_status === "limited") && Number(e.quantity_available) > 0;
                  const rateTxt = fmtRentalRate(e);
                  return `<div class="tbr-card ${qty > 0 ? "is-picked" : ""}">
                    <div class="tbr-veh-img">
                      <img src="${esc(getEqImg(e))}" alt="${esc(title)}" loading="lazy" width="960" height="640"/>
                      <span class="tbr-sku" dir="ltr">${esc(e.sku)}</span>
                      <span class="tbr-avail ${avail ? "ok" : "out"}">${avail ? tr(`Avail · ${e.quantity_available}`, `متوفر · ${e.quantity_available}`) : tr("Request dates", "حسب التواريخ")}</span>
                    </div>
                    <div class="tbr-card-body">
                      <h4>${esc(title)}</h4>
                      <p class="tbr-eq-spec">${esc(tr(e.specs_en, e.specs_ar || e.specs_en))}</p>
                      ${rateTxt ? `<div class="tbr-meta"><span style="background:#fdf6e3;color:#7a500c;font-weight:800">${esc(rateTxt)}</span></div>` : ""}
                      ${e.requires_permit ? `<div class="tbr-eq-flag">${tr("Permit &amp; certified operator required", "يتطلب تصريحاً ومشغّلاً معتمداً")}</div>` : ""}
                      <div class="tbr-card-foot">
                        ${
                          qty > 0
                            ? `<div class="mc-stepper mc-stepper-sm">
                                <button type="button" class="mc-step-btn" data-tbr-estep="-1" data-id="${esc(e.id)}">−</button>
                                <span class="mc-step-val">${qty}</span>
                                <button type="button" class="mc-step-btn" data-tbr-estep="1" data-id="${esc(e.id)}">+</button>
                              </div>`
                            : `<button type="button" class="tbr-add-btn" data-tbr-estep="1" data-id="${esc(e.id)}">+ ${tr("Add to trip", "أضف للرحلة")}</button>`
                        }
                      </div>
                    </div>
                  </div>`;
                })
                .join("")}
            </div>`
      }
    `;

    // Bind events inside Step 04 Rentals panel
    mount.querySelector("#tbrClearRentals")?.addEventListener("click", () => {
      R.selectedVehicles = {};
      R.selectedEquipment = {};
      renderRentalsPanel();
      renderRentalsSummary();
    });
    mount.querySelectorAll("[data-tbr-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        R.tab = b.dataset.tbrTab;
        renderRentalsPanel();
      })
    );
    mount.querySelectorAll("[data-tbr-dmode]").forEach((b) =>
      b.addEventListener("click", () => {
        R.driveMode = b.dataset.tbrDmode;
        if (R.driveMode === "self_drive" && R.licensedZones.size === 0) R.licensedZones.add("tripoli");
        renderRentalsPanel();
        renderRentalsSummary();
      })
    );
    mount.querySelectorAll("[data-tbr-zone]").forEach((b) =>
      b.addEventListener("click", () => {
        const z = b.dataset.tbrZone;
        if (R.licensedZones.has(z)) R.licensedZones.delete(z);
        else R.licensedZones.add(z);
        renderRentalsPanel();
        renderRentalsSummary();
      })
    );
    mount.querySelectorAll("[data-tbr-dlic]").forEach((b) =>
      b.addEventListener("click", () => {
        R.driveLicMode = b.dataset.tbrDlic;
        renderRentalsPanel();
        renderRentalsSummary();
      })
    );
    mount.querySelector("#tbrDriveLicRef")?.addEventListener("input", (e) => {
      R.driveLicRef = e.target.value;
    });
    mount.querySelector("#tbrSwitchDriver")?.addEventListener("click", () => {
      R.driveMode = "with_driver";
      renderRentalsPanel();
      renderRentalsSummary();
    });
    mount.querySelectorAll("[data-tbr-vcat]").forEach((b) =>
      b.addEventListener("click", () => {
        R.vehCat = b.dataset.tbrVcat;
        renderRentalsPanel();
      })
    );
    const vSearch = mount.querySelector("#tbrVehSearch");
    if (vSearch) {
      vSearch.addEventListener("input", (e) => {
        R.vehSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderRentalsPanel();
        const nx = mount.querySelector("#tbrVehSearch");
        if (nx) {
          nx.focus();
          if (typeof pos === "number") nx.setSelectionRange(pos, pos);
        }
      });
    }
    mount.querySelectorAll("[data-tbr-vstep]").forEach((b) =>
      b.addEventListener("click", () => stepRentalVehicle(b.dataset.id, Number(b.dataset.tbrVstep)))
    );

    mount.querySelectorAll("[data-tbr-eqop]").forEach((b) =>
      b.addEventListener("click", () => {
        R.eqOpMode = b.dataset.tbrEqop;
        renderRentalsPanel();
        renderRentalsSummary();
      })
    );
    mount.querySelectorAll("[data-tbr-eqlic]").forEach((b) =>
      b.addEventListener("click", () => {
        R.eqLicMode = b.dataset.tbrEqlic;
        renderRentalsPanel();
        renderRentalsSummary();
      })
    );
    mount.querySelector("#tbrEqLicRef")?.addEventListener("input", (e) => {
      R.eqLicRef = e.target.value;
    });
    mount.querySelectorAll("[data-tbr-ecat]").forEach((b) =>
      b.addEventListener("click", () => {
        R.eqCat = b.dataset.tbrEcat;
        renderRentalsPanel();
      })
    );
    const eSearch = mount.querySelector("#tbrEqSearch");
    if (eSearch) {
      eSearch.addEventListener("input", (e) => {
        R.eqSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderRentalsPanel();
        const nx = mount.querySelector("#tbrEqSearch");
        if (nx) {
          nx.focus();
          if (typeof pos === "number") nx.setSelectionRange(pos, pos);
        }
      });
    }
    mount.querySelectorAll("[data-tbr-estep]").forEach((b) =>
      b.addEventListener("click", () => stepRentalEquipment(b.dataset.id, Number(b.dataset.tbrEstep)))
    );
  }

  function renderRentalsSummary() {
    const box = byId("tbRentalsSummary");
    if (!box) return;
    const veh = rentalVehicleEntries();
    const eq = rentalEquipmentEntries();
    if (!veh.length && !eq.length) {
      box.innerHTML = "";
      return;
    }
    const R = state.rentals;
    const zLabels = SELF_DRIVE_ZONES.filter((z) => R.licensedZones.has(z.id)).map((z) => tr(z.en, z.ar));
    const eqLicObj = EQ_LIC_MODES.find((m) => m.id === R.eqLicMode);

    box.innerHTML = `
      <div class="tbr-sum-box">
        <div class="tbr-sum-head">
          <strong>${tr("Added Rentals in This Trip", "الإيجارات المضافة لهذه الرحلة")}</strong>
          <small>${veh.reduce((s, e) => s + e.qty, 0)} ${tr("veh", "مركبة")} · ${eq.reduce((s, e) => s + e.qty, 0)} ${tr("gear", "معدة")}</small>
        </div>
        ${
          veh.length
            ? `<div class="tbr-sum-group">
                <div class="tbr-sum-sub">
                  ${tr("Vehicles:", "المركبات:")} <b>${R.driveMode === "with_driver" ? tr("With SABIL Driver", "مع سائق سبيل") : tr("Self-Drive", "قيادة ذاتية")}</b>
                  ${R.driveMode === "self_drive" && zLabels.length ? ` · ${tr("Licensed:", "مرخّصة:")} ${esc(zLabels.join(", "))}` : ""}
                </div>
                ${veh
                  .map(
                    ({ item, qty }) => `<div class="tbr-sum-row">
                      <span>${esc(tr(item.name_en, item.name_ar || item.name_en))} <b>×${qty}</b></span>
                      <button type="button" class="tb-icon-btn tb-remove-btn" data-tbr-rmv="${esc(item.id)}" title="${tr("Remove", "حذف")}">×</button>
                    </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
        ${
          eq.length
            ? `<div class="tbr-sum-group">
                <div class="tbr-sum-sub">
                  ${tr("Media Gear:", "معدات الإنتاج:")} <b>${R.eqOpMode === "with_operator" ? tr("With Operator", "مع مشغّل") : tr("Without Operator", "بدون مشغّل")}</b>
                  ${R.eqOpMode === "without_operator" && eqLicObj ? ` · ${esc(tr(eqLicObj.en, eqLicObj.ar))}` : ""}
                </div>
                ${eq
                  .map(
                    ({ item, qty }) => `<div class="tbr-sum-row">
                      <span>${esc(tr(item.name_en, item.name_ar || item.name_en))} <b>×${qty}</b></span>
                      <button type="button" class="tb-icon-btn tb-remove-btn" data-tbr-rme="${esc(item.id)}" title="${tr("Remove", "حذف")}">×</button>
                    </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    `;

    box.querySelectorAll("[data-tbr-rmv]").forEach((b) =>
      b.addEventListener("click", () => {
        delete state.rentals.selectedVehicles[b.dataset.tbrRmv];
        renderRentalsPanel();
        renderRentalsSummary();
      })
    );
    box.querySelectorAll("[data-tbr-rme]").forEach((b) =>
      b.addEventListener("click", () => {
        delete state.rentals.selectedEquipment[b.dataset.tbrRme];
        renderRentalsPanel();
        renderRentalsSummary();
      })
    );
  }

  function canViewPrices() {
    return !!(window.SabilAuth?.isSignedIn?.() || state.rentals.pricesVisible);
  }

  function fmtRentalRate(item) {
    if (!canViewPrices()) return "";
    if (!item || !item.show_price || !Number(item.daily_rate_minor)) return "";
    const amt = (Number(item.daily_rate_minor) / 100).toLocaleString(isAr() ? "ar-LY" : "en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    const cur = item.currency || "LYD";
    return isAr() ? `${amt} ${cur} / يوم` : `${amt} ${cur} / day`;
  }

  async function loadLiveRentals() {
    state.rentals.loading = true;
    renderRentalsPanel();
    const prevVis = !!state.rentals.pricesVisible;
    try {
      const [vr, er] = await Promise.all([
        fetch(API + "/api/vehicles", { credentials: "include" }).then((r) => r.json()).catch(() => ({ items: [] })),
        fetch(API + "/api/equipment", { credentials: "include" }).then((r) => r.json()).catch(() => ({ items: [] })),
      ]);
      state.rentals.vehicles = Array.isArray(vr.items) ? vr.items : [];
      state.rentals.equipment = Array.isArray(er.items) ? er.items : [];
      state.rentals.pricesVisible = !!(vr.pricesVisible || er.pricesVisible);
    } catch {}
    state.rentals.loading = false;
    if (!!state.rentals.pricesVisible !== prevVis) renderSitePicker();
    renderRentalsPanel();
    renderRentalsSummary();
  }

  function formatItineraryBrief() {
    const totalDays = state.stops.reduce((sum, st) => sum + (st.days || 1), 0);
    const startDate = byId("tbStartDate")?.value || "Flexible";
    const travelers = byId("tbTravelers")?.value || "2 travelers";
    const pace = byId("tbPace")?.value || "Balanced";
    const style = byId("tbStyle")?.value || "Comfort & Boutique";
    const addons = [...document.querySelectorAll("#tbAddons input:checked")].map((cb) => cb.value);
    const extraNotes = (byId("tbNotes")?.value || "").trim();

    let dayCursor = 1;
    const stopLines = state.stops.map((st) => {
      const site = siteById(st.id);
      if (!site) return "";
      const d1 = dayCursor;
      const d2 = dayCursor + st.days - 1;
      dayCursor = d2 + 1;
      const label = d1 === d2 ? `Day ${d1}` : `Days ${d1}-${d2}`;
      const acts = (site.activities || [])
        .filter((a) => st.activities.includes(a.id))
        .map((a) => a.title_en);
      return `- ${label}: ${site.name_en} (${st.days}d)${acts.length ? " | Experiences: " + acts.join("; ") : ""}`;
    });

    const lines = [
      `CUSTOM LIBYA TOUR BRIEF (${totalDays} Days · ${state.stops.length} Sites)`,
      `Preferred arrival: ${startDate}`,
      `Travelers: ${travelers} | Pace: ${pace} | Style: ${style}`,
      "",
      "Planned Route:",
      ...(stopLines.length ? stopLines : ["- No specific sites selected yet (open to SABIL recommendation)"]),
      "",
      `Included SABIL services: ${addons.length ? addons.join(", ") : "Standard tour coordination"}`,
    ];

    const R = state.rentals;
    const veh = rentalVehicleEntries();
    if (veh.length) {
      const zLabels = SELF_DRIVE_ZONES.filter((z) => R.licensedZones.has(z.id)).map((z) => z.en);
      const licObj = DRIVER_LIC_MODES.find((m) => m.id === R.driveLicMode);
      lines.push(
        "",
        "VEHICLE RENTALS (SABIL Mobility):",
        `Driving option: ${R.driveMode === "with_driver" ? "With SABIL Driver / Chauffeur" : "Self-Drive (Client Operated)"}`
      );
      if (R.driveMode === "self_drive") {
        lines.push(
          `Permitted self-drive zones licensed (Tripoli/Leptis Magna/Sabratha only): ${zLabels.length ? zLabels.join(", ") : "None selected"}`,
          `Driving license arrangement: ${licObj ? licObj.en : R.driveLicMode}${R.driveLicMode === "client_license" && R.driveLicRef.trim() ? ` (Ref: ${R.driveLicRef.trim()})` : ""}`
        );
      }
      veh.forEach(({ item, qty }) =>
        lines.push(`- [${item.sku}] ${item.name_en} (${item.seats} seats, ${item.drivetrain}) × ${qty}`)
      );
    }

    const eq = rentalEquipmentEntries();
    if (eq.length) {
      const eqLicObj = EQ_LIC_MODES.find((m) => m.id === R.eqLicMode);
      lines.push(
        "",
        "MEDIA & EQUIPMENT RENTALS (SABIL Media):",
        `Operation mode: ${R.eqOpMode === "with_operator" ? "With SABIL Operator" : "Without Operator (Dry Hire)"}`
      );
      if (R.eqOpMode === "without_operator") {
        lines.push(
          `Equipment licensing: ${eqLicObj ? eqLicObj.en : R.eqLicMode}${R.eqLicMode === "client_license" && R.eqLicRef.trim() ? ` (Ref: ${R.eqLicRef.trim()})` : ""}`
        );
      }
      eq.forEach(({ item, qty }) =>
        lines.push(`- [${item.sku}] ${item.name_en} × ${qty}${item.requires_permit ? " [Permit Required]" : ""}`)
      );
    }

    if (extraNotes) lines.push("", `Additional notes: ${extraNotes}`);
    return lines.join("\n");
  }

  async function prefillFromAccount() {
    try {
      const r = await fetch(API + "/customer-api/me", { credentials: "include" });
      if (!r.ok) return;
      const p = await r.json();
      if (byId("tbName") && !byId("tbName").value && p.fullName) byId("tbName").value = p.fullName;
      if (byId("tbContact") && !byId("tbContact").value && p.email) byId("tbContact").value = p.email;
    } catch {}
  }

  function renderPlaceholders() {
    const s = byId("tbSiteSearch");
    if (s) s.placeholder = tr("Filter sites by name or interest…", "ابحث في المعالم بالاسم أو الاهتمام…");
    const n = byId("tbNotes");
    if (n)
      n.placeholder = tr(
        "Share your passport nationality, preferred month, or any special requests…",
        "اذكر جنسيتك أو مرونة التواريخ أو أي طلبات خاصة…"
      );
  }

  let routeMap = null;
  function syncRouteMap() {
    if (!routeMap) return;
    routeMap.update({
      routeIds: state.stops.map((st) => st.id),
      savedIds: state.stops.map((st) => st.id),
      visibleIds: SITES.map((s) => s.id),
    });
  }

  if (window.SabilLibyaMap && byId("tbRouteMap")) {
    routeMap = window.SabilLibyaMap.create({
      container: "tbRouteMap",
      mode: "route",
      onToggleSite: (id) => toggleSite(id),
    });
  }

  function renderAll() {
    renderPresets();
    renderRegionTabs();
    renderPicker();
    renderSummary();
    renderRentalsPanel();
    renderRentalsSummary();
    renderPlaceholders();
    syncRouteMap();
  }

  byId("tbClearAll")?.addEventListener("click", () => {
    state.activePreset = null;
    state.stops = [];
    persistShortlist();
    renderAll();
  });

  byId("tbSiteSearch")?.addEventListener("input", (e) => {
    state.search = e.target.value || "";
    renderPicker();
  });

  byId("tbExportPdfBtn")?.addEventListener("click", () => {
    if (!window.SabilExport) return;
    let cursor = 1;
    let unescoCount = 0;
    const stops = state.stops
      .map((st) => {
        const s = siteById(st.id);
        if (!s) return null;
        if (s.unesco) unescoCount++;
        const startD = cursor;
        const endD = cursor + st.days - 1;
        cursor = endD + 1;
        const reg = regionById(s.region);
        const picked = (s.activities || []).filter((a) => st.activities.includes(a.id));
        return {
          days: st.days,
          dayTag_en: startD === endD ? `Day ${startD}` : `Days ${startD}–${endD}`,
          dayTag_ar: startD === endD ? `اليوم ${startD}` : `الأيام ${startD}–${endD}`,
          name_en: s.name_en,
          name_ar: s.name_ar || s.name_en,
          region_en: reg.name_en,
          region_ar: reg.name_ar || reg.name_en,
          unesco: !!s.unesco,
          activities_en: picked.map((a) => a.title_en),
          activities_ar: picked.map((a) => a.title_ar || a.title_en),
        };
      })
      .filter(Boolean);

    const R = state.rentals;
    const vehs = rentalVehicleEntries().map(({ item, qty }) => ({
      sku: item.sku,
      qty,
      name_en: item.name_en,
      name_ar: item.name_ar || item.name_en,
    }));
    const eqs = rentalEquipmentEntries().map(({ item, qty }) => ({
      sku: item.sku,
      qty,
      name_en: item.name_en,
      name_ar: item.name_ar || item.name_en,
    }));
    const zonesEn = SELF_DRIVE_ZONES.filter((z) => R.licensedZones.has(z.id)).map((z) => z.en).join(", ");
    const zonesAr = SELF_DRIVE_ZONES.filter((z) => R.licensedZones.has(z.id)).map((z) => z.ar).join("، ");
    const driveSummary =
      R.driveMode === "with_driver"
        ? "With Licensed SABIL Driver (All Libya)"
        : `Self-Drive · Licensed places: ${zonesEn || "Tripoli / Leptis Magna / Sabratha only"}`;
    const driveSummary_ar =
      R.driveMode === "with_driver"
        ? "مع سائق معتمد من سبيل (جميع مناطق ليبيا)"
        : `قيادة ذاتية · الأماكن المرخّصة: ${zonesAr || "طرابلس / لبدة الكبرى / صبراتة فقط"}`;
    const eqSummary =
      R.eqOpMode === "with_operator" ? "With Certified SABIL Operator" : `Without Operator (Dry Hire · ${R.eqLicMode.replace(/_/g, " ")})`;
    const eqSummary_ar =
      R.eqOpMode === "with_operator" ? "مع مشغّل معتمد من سبيل" : "بدون مشغّل (مع خيار الترخيص)";

    const addons = [...document.querySelectorAll("#tbAddons input:checked")].map((i) => i.value);
    window.SabilExport.itinerary(
      {
        totalDays: stops.reduce((s, x) => s + x.days, 0),
        unescoCount,
        travelers: byId("tbTravelers")?.value || "2",
        tier: byId("tbTier")?.value || "Signature",
        startDate: byId("tbStartDate")?.value || "",
        stops,
        advisorNotes: buildLogisticsAdvice(),
        addons,
        vehicles: vehs,
        driveSummary,
        driveSummary_ar,
        equipment: eqs,
        eqSummary,
        eqSummary_ar,
        clientName: byId("tbName")?.value.trim() || "",
        clientContact: byId("tbContact")?.value.trim() || "",
        notes: byId("tbNotes")?.value.trim() || "",
      },
      isAr() ? "ar" : "en"
    );
  });

  byId("tbCopyBtn")?.addEventListener("click", async () => {
    const text = formatItineraryBrief();
    try {
      await navigator.clipboard.writeText(text);
      if (typeof window.toast === "function") {
        window.toast(tr("Itinerary summary copied.", "تم نسخ ملخص المسار."));
      }
    } catch {
      if (typeof window.toast === "function") {
        window.toast(tr("Could not copy automatically.", "تعذر النسخ التلقائي."));
      }
    }
  });

  const tbQuoteFormEl = byId("tbQuoteForm");
  const tbProceedGateEl = byId("tbProceedGate");
  const tbFormFieldsWrap = byId("tbFormFieldsWrap");
  let tbTsHandle = null;

  function syncTourSubmitGate() {
    const signedIn = !!window.SabilAuth?.isSignedIn?.();
    if (tbFormFieldsWrap) {
      tbFormFieldsWrap.hidden = !signedIn;
      tbFormFieldsWrap.style.display = signedIn ? "grid" : "none";
    }
    if (tbProceedGateEl) {
      if (signedIn) {
        const u = window.SabilAuth.getUser();
        tbProceedGateEl.innerHTML = `<div class="sabil-auth-gate is-signed-in"><div><strong>✓ ${tr("Signed in with My SABIL", "مسجّل الدخول بحسابي في سبيل")}</strong><small>${esc(u?.fullName || "")} · <span dir="ltr">${esc(u?.email || "")}</span></small></div></div>`;
        if (!tbTsHandle && tbFormFieldsWrap && window.SabilTurnstile) {
          tbTsHandle = window.SabilTurnstile.mount(
            "tour-builder",
            window.SabilTurnstile.ensureSlot(tbFormFieldsWrap, byId("tbSubmitBtn")),
            "tour_builder"
          );
        }
      } else {
        tbProceedGateEl.innerHTML = `
          <div class="sabil-auth-gate" style="margin-bottom:0;flex-direction:column;align-items:flex-start;gap:10px">
            <div>
              <strong>${tr("Ready to proceed with your custom tour?", "جاهز للمتابعة وإرسال مسار رحلتك؟")}</strong>
              <small>${tr("Sign up or sign in with My SABIL to continue your enquiry. Your entire route and selected rentals stay saved — you'll return right here to submit.", "أنشئ حساباً أو سجّل الدخول عبر «حسابي في سبيل» لمتابعة طلبك. سيبقى مسارك وكافة اختياراتك محفوظة، وسنعيدك مباشرةً إلى هنا لإكمال الإرسال.")}</small>
            </div>
            <div class="sabil-auth-gate-actions">
              <button type="button" class="button button-bronze" data-tb-auth="register">${tr("Sign up to proceed →", "أنشئ حساباً للمتابعة ←")}</button>
              <button type="button" class="button button-dark" data-tb-auth="login">${tr("Sign in", "تسجيل الدخول")}</button>
            </div>
          </div>`;
        tbProceedGateEl.querySelectorAll("[data-tb-auth]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (!state.stops.length) {
              if (typeof window.toast === "function") {
                window.toast(tr("Add at least one destination first, or sign in now to save your spot.", "أضف وجهة واحدة على الأقل أولاً، أو سجّل الدخول الآن للمتابعة."));
              }
            }
            window.SabilAuth?.open(btn.dataset.tbAuth, tbQuoteFormEl);
          });
        });
      }
    }
  }
  syncTourSubmitGate();
  window.addEventListener("sabil:auth-changed", syncTourSubmitGate);
  window.addEventListener("sabil:lang-changed", syncTourSubmitGate);

  tbQuoteFormEl?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const msgEl = byId("tbFormMsg");
    if (window.SabilAuth && !window.SabilAuth.requireSignIn(msgEl, tbQuoteFormEl)) return;
    if (!form.reportValidity()) return;
    if (!state.stops.length) {
      msgEl.textContent = tr(
        "Please add at least one Libyan site (or select a blueprint) before requesting a quote.",
        "يُرجى إضافة معلم واحد على الأقل أو اختيار مسار جاهز قبل إرسال الطلب."
      );
      return;
    }
    const tsToken = tbTsHandle ? tbTsHandle.getToken() : "";
    if (!tsToken) {
      msgEl.textContent = window.SabilTurnstile
        ? window.SabilTurnstile.promptMessage()
        : tr("Please complete the security check before submitting.", "يرجى إتمام التحقق الأمني قبل الإرسال.");
      return;
    }
    const btn = byId("tbSubmitBtn");
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = tr("Sending itinerary…", "جارٍ إرسال المسار…");
    msgEl.textContent = "";

    const totalDays = state.stops.reduce((sum, st) => sum + (st.days || 1), 0);
    const contact = String(byId("tbContact").value || "").trim();
    const rentalCount =
      rentalVehicleEntries().reduce((s, x) => s + x.qty, 0) +
      rentalEquipmentEntries().reduce((s, x) => s + x.qty, 0);
    const payload = {
      name: String(byId("tbName").value || "").trim(),
      division: "travel",
      service: `Build a Tour (${totalDays} Days · ${state.stops.length} Sites${rentalCount ? ` · +${rentalCount} Rentals` : ""})`,
      message: formatItineraryBrief(),
      language: isAr() ? "ar" : "en",
      "cf-turnstile-response": tsToken,
    };
    if (contact.includes("@")) payload.email = contact;
    else if (contact) payload.phone = contact;

    try {
      const r = await fetch(API + "/api/enquiries", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const out = await r.json().catch(() => ({}));
      if (r.status === 401) {
        window.SabilAuth?.open("register");
        throw new Error(out.error || tr("Please sign in or create a My SABIL account to submit your itinerary.", "يرجى تسجيل الدخول أو إنشاء حساب في سبيل لإرسال المسار."));
      }
      if (!r.ok) throw new Error(out.error || tr("Could not submit itinerary.", "تعذر إرسال المسار."));
      const ref = out.reference || out.enquiryId || "submitted";
      msgEl.textContent = tr(
        `Itinerary received! Reference: ${ref}. Our travel specialists will review your route and send a tailored quotation.`,
        `تم استلام مسارك بنجاح! الرقم المرجعي: ${ref}. سيراجع فريق السفر في سبيل خطتك ويوافيك بعرض سعر مخصص.`
      );
      if (typeof window.toast === "function") {
        window.toast(tr("Custom tour request sent to SABIL.", "تم إرسال مسار رحلتك إلى سبيل بنجاح."));
      }
      byId("tbNotes").value = "";
    } catch (err) {
      msgEl.textContent = err.message;
    } finally {
      tbTsHandle?.reset();
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  });

  const today = new Date().toISOString().slice(0, 10);
  if (byId("tbStartDate")) byId("tbStartDate").min = today;

  let lastTbSignedIn = !!window.SabilAuth?.isSignedIn?.();
  window.addEventListener("sabil:lang-changed", renderAll);
  window.addEventListener("sabil:auth-changed", () => {
    prefillFromAccount();
    const nowSignedIn = !!window.SabilAuth?.isSignedIn?.();
    if (nowSignedIn !== lastTbSignedIn) {
      lastTbSignedIn = nowSignedIn;
      renderSitePicker();
      loadLiveRentals();
    }
  });

  loadInitialStops();
  renderAll();
  loadLiveRentals();
  prefillFromAccount();
})();
