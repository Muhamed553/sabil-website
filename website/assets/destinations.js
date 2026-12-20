(() => {
  const REGIONS = window.SABIL_LIBYA_REGIONS || [];
  const SITES = window.SABIL_LIBYA_SITES || [];
  const SHORTLIST_KEY = "sabil_tour_sites";

  const byId = (id) => document.getElementById(id);
  const isAr = () => document.documentElement.lang === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const TAGS = [
    { id: "all", en: "All themes", ar: "جميع الفئات" },
    { id: "unesco", en: "UNESCO Heritage (5)", ar: "التراث العالمي لليونسكو (5)" },
    { id: "classical", en: "Roman & Greek Ruins", ar: "آثار رومانية وإغريقية" },
    { id: "sahara", en: "Sahara & Oases", ar: "الصحراء والواحات" },
    { id: "mountain", en: "Mountains & Villages", ar: "الجبال والقرى" },
    { id: "coastal", en: "Mediterranean Coast", ar: "الساحل المتوسطي" },
    { id: "rock-art", en: "Prehistoric Rock Art", ar: "الفنون الصخرية" },
  ];

  const state = {
    region: "all",
    tag: "all",
    query: "",
    openSiteId: null,
    shortlist: loadShortlist(),
  };

  function loadShortlist() {
    try {
      const raw = JSON.parse(localStorage.getItem(SHORTLIST_KEY) || "[]");
      return Array.isArray(raw) ? raw.filter((id) => SITES.some((s) => s.id === id)) : [];
    } catch {
      return [];
    }
  }
  function saveShortlist() {
    try {
      localStorage.setItem(SHORTLIST_KEY, JSON.stringify(state.shortlist));
    } catch {}
  }
  function toggleShortlist(id) {
    const idx = state.shortlist.indexOf(id);
    if (idx >= 0) state.shortlist.splice(idx, 1);
    else state.shortlist.push(id);
    saveShortlist();
    renderShortlistTray();
    renderGrid();
    syncMap();
    if (state.openSiteId === id) renderModal(id);
  }

  function regionById(id) {
    return REGIONS.find((r) => r.id === id) || { name_en: id, name_ar: id };
  }

  function matchesTag(site, tag) {
    if (tag === "all") return true;
    if (tag === "unesco") return !!site.unesco;
    if (tag === "classical") return site.tags.includes("roman") || site.tags.includes("greek");
    if (tag === "sahara") return site.tags.includes("sahara") || site.tags.includes("oasis");
    return site.tags.includes(tag);
  }

  function filteredSites() {
    const q = state.query.trim().toLowerCase();
    return SITES.filter((site) => {
      if (state.region !== "all" && site.region !== state.region) return false;
      if (!matchesTag(site, state.tag)) return false;
      if (!q) return true;
      const blob = `${site.name_en} ${site.name_ar} ${site.subtitle_en} ${site.subtitle_ar} ${site.summary_en} ${site.summary_ar} ${site.tags.join(" ")}`.toLowerCase();
      return blob.includes(q);
    });
  }

  function renderRegionCards() {
    const el = byId("destRegionsGrid");
    if (!el) return;
    el.innerHTML = REGIONS.map((r, i) => {
      const count = SITES.filter((s) => s.region === r.id).length;
      const active = state.region === r.id;
      return `<button class="dest-region-card ${active ? "active" : ""}" data-pick-region="${esc(r.id)}" type="button">
        <div class="dest-region-top"><span>0${i + 1}</span><b>${count} ${tr("sites", "معالم")}</b></div>
        <h3>${esc(tr(r.name_en, r.name_ar))}</h3>
        <p>${esc(tr(r.summary_en, r.summary_ar))}</p>
        <small>${esc(tr(r.gateway_en, r.gateway_ar))}</small>
      </button>`;
    }).join("");
    el.querySelectorAll("[data-pick-region]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const next = btn.dataset.pickRegion;
        state.region = state.region === next ? "all" : next;
        renderAll();
        byId("sites-catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
      })
    );
  }

  function renderTabs() {
    const el = byId("destRegionTabs");
    if (!el) return;
    const allBtn = `<button class="dest-tab ${state.region === "all" ? "active" : ""}" data-tab="all" type="button">${tr(
      `All Libya (${SITES.length})`,
      `كل ليبيا (${SITES.length})`
    )}</button>`;
    const regBtns = REGIONS.map((r) => {
      const cnt = SITES.filter((s) => s.region === r.id).length;
      return `<button class="dest-tab ${state.region === r.id ? "active" : ""}" data-tab="${esc(r.id)}" type="button">${esc(
        tr(r.name_en, r.name_ar)
      )} (${cnt})</button>`;
    }).join("");
    el.innerHTML = allBtn + regBtns;
    el.querySelectorAll("[data-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        state.region = b.dataset.tab;
        renderAll();
      })
    );
  }

  function renderChips() {
    const el = byId("destTagChips");
    if (!el) return;
    el.innerHTML = TAGS.map(
      (tg) =>
        `<button class="dest-chip ${state.tag === tg.id ? "active" : ""}" data-tag="${esc(tg.id)}" type="button">${esc(
          tr(tg.en, tg.ar)
        )}</button>`
    ).join("");
    el.querySelectorAll("[data-tag]").forEach((b) =>
      b.addEventListener("click", () => {
        state.tag = b.dataset.tag;
        renderAll();
      })
    );
  }

  function cardMediaHtml(site) {
    const reg = regionById(site.region);
    const unescoBadge = site.unesco
      ? `<span class="site-badge site-badge-unesco">${tr("UNESCO", "اليونسكو")}</span>`
      : "";
    const regBadge = `<span class="site-badge">${esc(tr(reg.name_en, reg.name_ar))}</span>`;
    if (site.image) {
      return `<div class="site-media">
        <img alt="${esc(tr(site.name_en, site.name_ar))}" loading="lazy" src="${esc(site.image)}"/>
        <div class="site-badges">${regBadge}${unescoBadge}</div>
        <span class="site-coords" dir="ltr">${esc(site.coords)}</span>
      </div>`;
    }
    return `<div class="site-media site-media-plate theme-${esc(site.theme || "coast")}">
      <div class="site-badges">${regBadge}${unescoBadge}</div>
      <div class="site-plate-center">
        <span class="site-plate-mark">SABIL · LIBYA</span>
        <strong>${esc(tr(site.name_en, site.name_ar))}</strong>
      </div>
      <span class="site-coords" dir="ltr">${esc(site.coords)}</span>
    </div>`;
  }

  function renderGrid() {
    const grid = byId("destGrid");
    const countEl = byId("destResultCount");
    if (!grid) return;
    const list = filteredSites();
    if (countEl) {
      countEl.textContent = tr(
        `Showing ${list.length} of ${SITES.length} Libyan destinations`,
        `عرض ${list.length} من أصل ${SITES.length} وجهة في ليبيا`
      );
    }
    if (!list.length) {
      grid.innerHTML = `<div class="dest-empty">${tr(
        "No destinations match your current filters. Try clearing search or selecting All Libya.",
        "لا توجد وجهات تطابق البحث الحالي. جرّب مسح البحث أو اختيار كل ليبيا."
      )}</div>`;
      return;
    }

    grid.innerHTML = list
      .map((site) => {
        const saved = state.shortlist.includes(site.id);
        const arCount = window.sabilArCount || ((n, o, t, f, m) => `${n} ${f}`);
        const daysLabel = isAr()
          ? arCount(site.recommended_days, "يوم واحد", "يومان", "أيام", "يوماً")
          : site.recommended_days === 1
          ? "1 day"
          : `${site.recommended_days} days`;
        const actCount = (site.activities || []).length;
        const actLabel = isAr()
          ? arCount(actCount, "تجربة واحدة", "تجربتان", "تجارب", "تجربة")
          : `${actCount} ${actCount === 1 ? "experience" : "experiences"}`;
        return `<article class="site-card ${saved ? "is-saved" : ""}">
          ${cardMediaHtml(site)}
          <div class="site-card-body">
            <div class="site-card-sub">${esc(tr(site.subtitle_en, site.subtitle_ar))}</div>
            <h3>${esc(tr(site.name_en, site.name_ar))}</h3>
            <p>${esc(tr(site.summary_en, site.summary_ar))}</p>
            <div class="site-meta-row">
              <span>${esc(daysLabel)}</span>
              <span>${esc(actLabel)}</span>
              <span>${esc(tr(site.best_season_en, site.best_season_ar))}</span>
            </div>
            <div class="site-card-actions">
              <button class="card-link" data-open-site="${esc(site.id)}" type="button">${tr("Explore site", "استكشف المعلم")} <span>${
          isAr() ? "↖" : "↗"
        }</span></button>
              <button class="site-save-btn ${saved ? "saved" : ""}" data-save-site="${esc(site.id)}" type="button">${
          saved ? tr("✓ In tour list", "✓ في قائمتك") : tr("+ Save for tour", "+ أضف لرحلتي")
        }</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-open-site]").forEach((btn) =>
      btn.addEventListener("click", () => openModal(btn.dataset.openSite))
    );
    grid.querySelectorAll("[data-save-site]").forEach((btn) =>
      btn.addEventListener("click", () => toggleShortlist(btn.dataset.saveSite))
    );
  }

  function renderShortlistTray() {
    const tray = byId("shortlistTray");
    if (!tray) return;
    if (!state.shortlist.length) {
      tray.classList.add("hidden");
      return;
    }
    const picked = state.shortlist.map((id) => SITES.find((s) => s.id === id)).filter(Boolean);
    const estDays = picked.reduce((sum, s) => sum + (s.recommended_days || 1), 0);
    const names = picked.map((s) => tr(s.name_en, s.name_ar)).join(" · ");
    const arCount = window.sabilArCount || ((n, o, t, f, m) => `${n} ${f}`);
    byId("shortlistTitle").textContent = tr(
      `${picked.length} ${picked.length === 1 ? "site" : "sites"} shortlisted (~${estDays} days)`,
      `${arCount(picked.length, "معلم واحد مختار", "معلمان مختاران", "معالم مختارة", "معلماً مختاراً")} لرحلتك (قرابة ${arCount(
        estDays,
        "يوم واحد",
        "يومين",
        "أيام",
        "يوماً"
      )})`
    );
    byId("shortlistSub").textContent = names;
    const reqLink = byId("shortlistRequest");
    if (reqLink) {
      reqLink.href = "build-tour.html";
    }
    tray.classList.remove("hidden");
  }

  function renderModal(siteId) {
    const site = SITES.find((s) => s.id === siteId);
    const body = byId("siteModalBody");
    if (!site || !body) return;
    const reg = regionById(site.region);
    const saved = state.shortlist.includes(site.id);
    const gallery = (site.gallery && site.gallery.length ? site.gallery : site.image ? [site.image] : []);
    const heroHtml = gallery.length
      ? `<div class="site-modal-hero">
          <img id="siteModalMainImg" alt="${esc(tr(site.name_en, site.name_ar))}" src="${esc(gallery[0])}"/>
          ${
            gallery.length > 1
              ? `<div class="site-modal-thumbs">${gallery
                  .map(
                    (src, idx) =>
                      `<button class="site-thumb ${idx === 0 ? "active" : ""}" data-thumb="${esc(src)}" type="button"><img alt="" src="${esc(src)}"/></button>`
                  )
                  .join("")}</div>`
              : ""
          }
        </div>`
      : `<div class="site-modal-plate theme-${esc(site.theme || "coast")}">
          <span class="site-plate-mark">SABIL · ${esc(tr(reg.name_en, reg.name_ar))}</span>
          <h3>${esc(tr(site.name_en, site.name_ar))}</h3>
          <small>${esc(site.coords)}</small>
        </div>`;

    const highlights = tr(site.highlights_en, site.highlights_ar) || [];
    const acts = site.activities || [];
    body.innerHTML = `
      ${heroHtml}
      <div class="site-modal-content">
        <div class="site-modal-head">
          <div>
            <div class="section-kicker">${esc(tr(reg.name_en, reg.name_ar))}${site.unesco ? " · " + tr("UNESCO WORLD HERITAGE", "التراث العالمي لليونسكو") : ""}</div>
            <h2>${esc(tr(site.name_en, site.name_ar))}</h2>
            <p class="site-modal-sub">${esc(tr(site.subtitle_en, site.subtitle_ar))}</p>
          </div>
          <button class="button button-small ${saved ? "button-bronze" : "button-dark"}" id="modalSaveBtn" type="button">${
      saved ? tr("✓ Saved to tour list", "✓ محفوظ في قائمة رحلتك") : tr("+ Add to tour list", "+ أضف إلى رحلتي")
    }</button>
        </div>
        <p class="site-modal-summary">${esc(tr(site.summary_en, site.summary_ar))}</p>
        <div class="site-facts-grid">
          <div><span>${tr("Recommended stay", "المدة المقترحة")}</span><strong>${
      isAr()
        ? (window.sabilArCount || ((n, o, t, f) => `${n} ${f}`))(site.recommended_days, "يوم واحد", "يومان", "أيام", "يوماً")
        : `${site.recommended_days} ${site.recommended_days === 1 ? "day" : "days"}`
    }</strong></div>
          <div><span>${tr("Best season", "أفضل موسم")}</span><strong>${esc(tr(site.best_season_en, site.best_season_ar))}</strong></div>
          <div><span>${tr("Gateway / access", "بوابة الوصول")}</span><strong>${esc(tr(site.gateway_en, site.gateway_ar))}</strong></div>
          <div><span>${tr("Coordinates", "الإحداثيات")}</span><strong dir="ltr">${esc(site.coords)}</strong></div>
        </div>
        <div class="site-modal-cols">
          <div>
            <h4>${tr("Key highlights", "أبرز المعالم")}</h4>
            <ul class="check-list">${highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
          </div>
          <div>
            <h4>${tr("Signature experiences", "التجارب والأنشطة")}</h4>
            <div class="site-acts-list">${acts
              .map(
                (a) =>
                  `<div class="site-act-item"><strong>${esc(tr(a.title_en, a.title_ar))}</strong><small>${esc(a.duration)}</small></div>`
              )
              .join("")}</div>
          </div>
        </div>
        <div class="site-modal-note">${esc(tr(site.access_en, site.access_ar))} · ${tr(
      "All SABIL journeys include licensed sponsorship, local guides, transport, and permit coordination.",
      "تشمل جميع رحلات سبيل الكفالة السياحية المرخصة والمرشدين المحليين والتنقل وتنسيق التصاريح."
    )}</div>
        <div class="site-modal-footer">
          <button class="button button-bronze" id="modalOpenBuilder" type="button">${tr("Build a tour with this site →", "صمّم رحلة تشمل هذا المعلم ←")}</button>
          <a class="text-link" href="evisa.html">${tr("Check Libya eVisa requirements →", "راجع متطلبات التأشيرة الإلكترونية ←")}</a>
        </div>
      </div>`;

    byId("modalSaveBtn")?.addEventListener("click", () => toggleShortlist(site.id));
    byId("modalOpenBuilder")?.addEventListener("click", () => {
      if (!state.shortlist.includes(site.id)) {
        state.shortlist.push(site.id);
        saveShortlist();
      }
      location.href = "build-tour.html";
    });
    body.querySelectorAll("[data-thumb]").forEach((tBtn) =>
      tBtn.addEventListener("click", () => {
        const img = byId("siteModalMainImg");
        if (img) img.src = tBtn.dataset.thumb;
        body.querySelectorAll("[data-thumb]").forEach((x) => x.classList.remove("active"));
        tBtn.classList.add("active");
      })
    );
  }

  function openModal(siteId) {
    const overlay = byId("siteModalOverlay");
    if (!overlay) return;
    state.openSiteId = siteId;
    renderModal(siteId);
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (location.hash !== "#" + siteId) history.replaceState(null, "", "#" + siteId);
  }

  function closeModal() {
    const overlay = byId("siteModalOverlay");
    if (!overlay) return;
    state.openSiteId = null;
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (location.hash) history.replaceState(null, "", location.pathname);
  }

  function renderSearchPlaceholder() {
    const inp = byId("destSearch");
    if (inp) {
      inp.placeholder = tr(
        "Search sites (e.g. Ghadames, Leptis, Acacus, Cyrene)…",
        "ابحث في المعالم (مثل غدامس، لبدة، أكاكوس، قورينا)…"
      );
    }
  }

  let atlasMap = null;
  function syncMap() {
    if (!atlasMap) return;
    atlasMap.update({
      visibleIds: filteredSites().map((s) => s.id),
      savedIds: state.shortlist,
      region: state.region,
    });
  }

  function renderAll() {
    renderRegionCards();
    renderTabs();
    renderChips();
    renderSearchPlaceholder();
    renderGrid();
    renderShortlistTray();
    syncMap();
    if (state.openSiteId) renderModal(state.openSiteId);
  }

  if (window.SabilLibyaMap && byId("destLibyaMap")) {
    atlasMap = window.SabilLibyaMap.create({
      container: "destLibyaMap",
      mode: "atlas",
      onOpenSite: (id) => openModal(id),
      onToggleSite: (id) => toggleShortlist(id),
    });
  }

  byId("destSearch")?.addEventListener("input", (e) => {
    state.query = e.target.value || "";
    renderGrid();
    syncMap();
  });
  byId("shortlistClear")?.addEventListener("click", () => {
    state.shortlist = [];
    saveShortlist();
    renderShortlistTray();
    renderGrid();
    syncMap();
  });
  byId("siteModalClose")?.addEventListener("click", closeModal);
  byId("siteModalOverlay")?.addEventListener("click", (e) => {
    if (e.target === byId("siteModalOverlay")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.openSiteId) closeModal();
  });
  window.addEventListener("sabil:lang-changed", renderAll);

  renderAll();

  const hashId = location.hash.replace("#", "");
  if (hashId && SITES.some((s) => s.id === hashId)) openModal(hashId);
})();
