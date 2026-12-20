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

  const state = {
    activePreset: null,
    regionFilter: "all",
    search: "",
    stops: [], // [{ id, days, activities: [actId, ...] }]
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
        const actsHtml =
          picked && site.activities && site.activities.length
            ? `<div class="tb-pick-acts">
                <div class="tb-pick-acts-label">${tr("Select experiences at this stop:", "اختر التجارب في هذا المعلم:")}</div>
                ${site.activities
                  .map((a) => {
                    const checked = stop.activities.includes(a.id);
                    return `<label class="tb-act-check"><input type="checkbox" data-act-site="${esc(site.id)}" data-act-id="${esc(
                      a.id
                    )}" ${checked ? "checked" : ""}/><span>${esc(tr(a.title_en, a.title_ar))} <small>(${esc(
                      a.duration
                    )})</small></span></label>`;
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

  byId("tbQuoteForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const msgEl = byId("tbFormMsg");
    if (!state.stops.length) {
      msgEl.textContent = tr(
        "Please add at least one Libyan site (or select a blueprint) before requesting a quote.",
        "يُرجى إضافة معلم واحد على الأقل أو اختيار مسار جاهز قبل إرسال الطلب."
      );
      return;
    }
    const btn = byId("tbSubmitBtn");
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = tr("Sending itinerary…", "جارٍ إرسال المسار…");
    msgEl.textContent = "";

    const totalDays = state.stops.reduce((sum, st) => sum + (st.days || 1), 0);
    const contact = String(byId("tbContact").value || "").trim();
    const payload = {
      name: String(byId("tbName").value || "").trim(),
      division: "travel",
      service: `Build a Tour (${totalDays} Days · ${state.stops.length} Sites)`,
      message: formatItineraryBrief(),
      language: isAr() ? "ar" : "en",
    };
    if (contact.includes("@")) payload.email = contact;
    else payload.phone = contact;

    try {
      const r = await fetch(API + "/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const out = await r.json().catch(() => ({}));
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
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  });

  const today = new Date().toISOString().slice(0, 10);
  if (byId("tbStartDate")) byId("tbStartDate").min = today;

  window.addEventListener("sabil:lang-changed", renderAll);
  window.addEventListener("sabil:auth-changed", prefillFromAccount);

  loadInitialStops();
  renderAll();
  prefillFromAccount();
})();
