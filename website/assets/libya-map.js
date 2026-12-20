(() => {
  const REGIONS = window.SABIL_LIBYA_REGIONS || [];
  const SITES = window.SABIL_LIBYA_SITES || [];

  const isAr = () => document.documentElement.lang === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Accurate geographic perimeter of Libya [lon, lat] clockwise from Ras Ajdir
  const LIBYA_POLY = [
    [11.56, 33.17], [11.82, 33.08], [12.08, 32.94], [12.48, 32.83], [12.73, 32.81],
    [13.19, 32.92], [13.40, 32.90], [13.71, 32.79], [14.29, 32.68], [14.57, 32.51],
    [15.20, 32.39], [15.32, 31.95], [15.72, 31.38], [16.59, 31.22], [18.08, 30.80],
    [18.57, 30.50], [19.20, 30.26], [19.57, 30.42], [20.12, 30.95], [20.02, 31.66],
    [20.05, 32.14], [20.57, 32.54], [20.95, 32.73], [21.64, 32.94], [21.97, 32.92],
    [22.18, 32.92], [22.64, 32.78], [23.16, 32.61], [23.12, 32.38], [23.35, 32.20],
    [23.98, 32.11], [25.10, 31.76], [25.15, 31.66], [24.70, 31.18], [24.98, 30.35],
    [25.00, 29.85], [25.00, 22.00], [25.00, 20.00], [24.00, 20.00], [24.00, 19.50],
    [21.00, 21.12], [18.00, 22.35], [15.00, 23.00], [14.15, 22.65], [13.60, 23.08],
    [12.75, 23.28], [11.99, 23.52], [11.55, 24.05], [10.75, 24.55], [10.02, 24.65],
    [9.92, 25.00], [9.40, 26.15], [9.70, 26.85], [9.85, 27.60], [9.68, 28.45],
    [9.55, 29.35], [9.39, 30.23], [9.98, 30.80], [10.35, 31.42], [10.72, 32.04],
    [11.15, 32.42], [11.42, 32.75],
  ];

  // Geographic projection to SVG canvas 760 x 660
  const BOUNDS = { minLon: 8.2, maxLon: 26.2, minLat: 18.7, maxLat: 34.4, w: 760, h: 660 };
  function project(lon, lat) {
    const x = ((lon - BOUNDS.minLon) / (BOUNDS.maxLon - BOUNDS.minLon)) * BOUNDS.w;
    const y = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * BOUNDS.h;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  }

  function parseCoords(str) {
    const m = String(str || "").match(/([\d.]+)°\s*([NS]),\s*([\d.]+)°\s*([EW])/);
    if (!m) return null;
    return {
      lat: parseFloat(m[1]) * (m[2] === "S" ? -1 : 1),
      lon: parseFloat(m[3]) * (m[4] === "W" ? -1 : 1),
    };
  }

  function haversineKm(a, b) {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad(b.lon - a.lon);
    const s =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(s)));
  }

  const REGION_COLORS = {
    tripolitania: "#142b35",
    nafusa: "#8d6f3d",
    fezzan: "#b8893c",
    cyrenaica: "#265a52",
  };

  // Zoom presets [x, y, w, h] in SVG space
  const VIEWS = {
    all: { vb: [0, 0, 760, 660], scale: 1, en: "All Libya", ar: "كل ليبيا" },
    west: { vb: [22, 18, 305, 240], scale: 0.44, en: "West & Nafusa", ar: "الغرب ونفوسة" },
    fezzan: { vb: [30, 215, 455, 315], scale: 0.62, en: "Fezzan Sahara", ar: "فزان والصحراء" },
    east: { vb: [445, 22, 295, 220], scale: 0.42, en: "Cyrenaica East", ar: "برقة والشرق" },
  };

  // Short labels & smart anchor offsets so full-Libya map stays clutter-free
  const LABEL_CFG = {
    tripoli: { full: true, shortEn: "Tripoli", shortAr: "طرابلس", dx: 0, dy: -13, anchor: "middle" },
    "leptis-magna": { full: true, shortEn: "Leptis Magna", shortAr: "لبدة الكبرى", dx: 11, dy: 4, anchor: "start" },
    sabratha: { full: false, shortEn: "Sabratha", shortAr: "صبراتة", dx: -10, dy: -8, anchor: "end" },
    "jebel-nafusa": { full: true, shortEn: "Jebel Nafusa", shortAr: "جبل نفوسة", dx: -10, dy: 4, anchor: "end" },
    ghadames: { full: true, shortEn: "Ghadames", shortAr: "غدامس", dx: 11, dy: 4, anchor: "start" },
    gaberoun: { full: true, shortEn: "Ubari / Gaberoun", shortAr: "قبرعون / أوباري", dx: -11, dy: -8, anchor: "end" },
    "um-el-ma": { full: false, shortEn: "Um el Ma", shortAr: "أم الماء", dx: -10, dy: -4, anchor: "end" },
    germa: { full: false, shortEn: "Germa", shortAr: "جرمة", dx: -10, dy: 12, anchor: "end" },
    sebha: { full: true, shortEn: "Sebha", shortAr: "سبها", dx: 11, dy: 4, anchor: "start" },
    waddan: { full: true, shortEn: "Waddan", shortAr: "ودان", dx: 11, dy: 4, anchor: "start" },
    "wadi-mathendous": { full: false, shortEn: "Wadi Mathendous", shortAr: "وادي متخندوش", dx: 11, dy: 6, anchor: "start" },
    "valley-of-the-planets": { full: true, shortEn: "Valley of the Planets", shortAr: "وادي الكواكب", dx: 11, dy: -4, anchor: "start" },
    ghat: { full: false, shortEn: "Ghat", shortAr: "غات", dx: -10, dy: -6, anchor: "end" },
    acacus: { full: true, shortEn: "Acacus", shortAr: "أكاكوس", dx: 11, dy: 12, anchor: "start" },
    "waw-an-namus": { full: true, shortEn: "Waw an Namus", shortAr: "واو الناموس", dx: 11, dy: 4, anchor: "start" },
    benghazi: { full: true, shortEn: "Benghazi", shortAr: "بنغازي", dx: -11, dy: 5, anchor: "end" },
    ptolemais: { full: false, shortEn: "Ptolemais", shortAr: "بطولمايس", dx: -10, dy: -7, anchor: "end" },
    "qasr-libya": { full: false, shortEn: "Qasr Libya", shortAr: "قصر ليبيا", dx: -10, dy: 11, anchor: "end" },
    "jebel-akhdar": { full: false, shortEn: "Jebel Akhdar", shortAr: "الجبل الأخضر", dx: 0, dy: 15, anchor: "middle" },
    cyrene: { full: true, shortEn: "Cyrene", shortAr: "قورينا", dx: 11, dy: 6, anchor: "start" },
    apollonia: { full: false, shortEn: "Apollonia", shortAr: "أبولونيا", dx: 10, dy: -9, anchor: "start" },
    tobruk: { full: true, shortEn: "Tobruk", shortAr: "طبرق", dx: 0, dy: -12, anchor: "middle" },
  };

  const LIBYA_PATH =
    "M " +
    LIBYA_POLY.map(([lon, lat]) => project(lon, lat).join(",")).join(" L ") +
    " Z";

  // Precompute site coordinates
  const SITE_POINTS = SITES.map((site) => {
    const geo = parseCoords(site.coords);
    const pt = geo ? project(geo.lon, geo.lat) : [380, 330];
    return { site, geo, x: pt[0], y: pt[1] };
  });

  function regionById(id) {
    return REGIONS.find((r) => r.id === id) || { name_en: id, name_ar: id };
  }

  function createLibyaMap(opts) {
    const container = typeof opts.container === "string" ? document.getElementById(opts.container) : opts.container;
    if (!container) return null;

    const mode = opts.mode || "atlas"; // "atlas" | "route"
    const internal = {
      view: "all",
      selectedId: mode === "atlas" ? "leptis-magna" : null,
      visibleIds: SITES.map((s) => s.id),
      savedIds: [],
      routeIds: [],
      activeRegion: "all",
    };

    function curvedArc(p1, p2, isFlight) {
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy) || 1;
      const bend = isFlight ? Math.min(54, dist * 0.22) : Math.min(20, dist * 0.14);
      // Curve gently northward / outward
      const nx = -dy / dist;
      const ny = dx / dist;
      const cx = (mx + nx * bend * (ny < 0 ? 1 : -1)).toFixed(1);
      const cy = (my + ny * bend * (ny < 0 ? 1 : -1)).toFixed(1);
      return `M ${p1.x},${p1.y} Q ${cx},${cy} ${p2.x},${p2.y}`;
    }

    function computeRouteStats() {
      const pts = internal.routeIds.map((id) => SITE_POINTS.find((p) => p.site.id === id)).filter(Boolean);
      let totalKm = 0;
      let flights = 0;
      const legs = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const km = a.geo && b.geo ? haversineKm(a.geo, b.geo) : 0;
        const isFlight = km >= 450;
        if (isFlight) flights++;
        totalKm += km;
        legs.push({ a, b, km, isFlight });
      }
      return { pts, totalKm, flights, legs };
    }

    function renderSideCard() {
      const targetId =
        internal.selectedId ||
        (mode === "route" && internal.routeIds.length ? internal.routeIds[internal.routeIds.length - 1] : "leptis-magna");
      const entry = SITE_POINTS.find((p) => p.site.id === targetId) || SITE_POINTS[0];
      if (!entry) return "";
      const s = entry.site;
      const reg = regionById(s.region);
      const isSaved = internal.savedIds.includes(s.id);
      const stopIdx = internal.routeIds.indexOf(s.id);
      const inRoute = stopIdx >= 0;

      const mediaHtml = s.image
        ? `<div class="lmap-card-media"><img alt="${esc(tr(s.name_en, s.name_ar))}" src="${esc(s.image)}"/>${
            s.unesco ? `<span class="site-badge site-badge-unesco">${tr("UNESCO", "اليونسكو")}</span>` : ""
          }</div>`
        : `<div class="lmap-card-media lmap-card-plate theme-${esc(s.theme || "coast")}"><span>SABIL · LIBYA</span><strong>${esc(
            tr(s.name_en, s.name_ar)
          )}</strong>${s.unesco ? `<em class="site-badge site-badge-unesco">${tr("UNESCO", "اليونسكو")}</em>` : ""}</div>`;

      return `<div class="lmap-card">
        ${mediaHtml}
        <div class="lmap-card-body">
          <div class="lmap-card-kicker">${esc(tr(reg.name_en, reg.name_ar))}</div>
          <h4>${esc(tr(s.name_en, s.name_ar))}</h4>
          <p class="lmap-card-sub">${esc(tr(s.subtitle_en, s.subtitle_ar))}</p>
          <p class="lmap-card-desc">${esc(tr(s.summary_en, s.summary_ar))}</p>
          <div class="lmap-card-meta">
            <span>${
              isAr()
                ? (window.sabilArCount || ((n, o, t, f) => `${n} ${f}`))(s.recommended_days, "يوم واحد", "يومان", "أيام", "يوماً")
                : `${s.recommended_days} ${s.recommended_days === 1 ? "day" : "days"}`
            }</span>
            <span>${esc(tr(s.best_season_en, s.best_season_ar))}</span>
            <span dir="ltr">${esc(s.coords)}</span>
          </div>
          <div class="lmap-card-actions">
            ${
              mode === "route"
                ? `<button class="button button-small ${inRoute ? "button-dark" : "button-bronze"}" data-map-toggle="${esc(s.id)}" type="button">${
                    inRoute
                      ? tr(`✓ Stop #${stopIdx + 1} — Remove`, `✓ المحطة #${stopIdx + 1} — إزالة`)
                      : tr("+ Add to my route", "+ أضف إلى مساري")
                  }</button>`
                : `<button class="button button-small button-dark" data-map-open="${esc(s.id)}" type="button">${tr(
                    "Explore full guide →",
                    "استكشف الدليل الكامل ←"
                  )}</button>
                   <button class="site-save-btn ${isSaved ? "saved" : ""}" data-map-toggle="${esc(s.id)}" type="button">${
                    isSaved ? tr("✓ In tour list", "✓ في قائمتك") : tr("+ Save for tour", "+ أضف لرحلتي")
                  }</button>`
            }
          </div>
        </div>
      </div>`;
    }

    function render() {
      const viewObj = VIEWS[internal.view] || VIEWS.all;
      const [vx, vy, vw, vh] = viewObj.vb;
      const sc = viewObj.scale;
      const isZoomed = internal.view !== "all";
      const visibleSet = new Set(internal.visibleIds);
      const savedSet = new Set(internal.savedIds);
      const routeStats = computeRouteStats();

      // Subtle graticule lines
      const graticules = [];
      for (const lon of [10, 15, 20, 25]) {
        const [x1, y1] = project(lon, 34.4);
        const [, y2] = project(lon, 18.7);
        graticules.push(`<line class="lmap-grid" x1="${x1}" y1="${y1}" x2="${x1}" y2="${y2}"/>`);
      }
      for (const lat of [20, 24, 28, 32]) {
        const [x1, y1] = project(8.2, lat);
        const [x2] = project(26.2, lat);
        graticules.push(`<line class="lmap-grid" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y1}"/>`);
      }

      // Geographic reference labels
      const seaPt = project(17.2, 33.4);
      const sidraPt = project(17.7, 31.65);
      const regLabels = [
        { pt: project(13.8, 31.35), en: "TRIPOLITANIA", ar: "إقليم طرابلس" },
        { pt: project(14.5, 24.4), en: "FEZZAN · LIBYAN SAHARA", ar: "فزان · الصحراء الليبية" },
        { pt: project(22.2, 28.6), en: "CYRENAICA · GREAT SAND SEA", ar: "برقة · بحر الرمال العظيم" },
      ];
      const neighbors = [
        { pt: project(9.5, 32.8), en: "TUNISIA", ar: "تونس" },
        { pt: project(8.8, 27.6), en: "ALGERIA", ar: "الجزائر" },
        { pt: project(12.2, 21.4), en: "NIGER", ar: "النيجر" },
        { pt: project(19.0, 20.1), en: "CHAD", ar: "تشاد" },
        { pt: project(25.6, 20.8), en: "SUDAN", ar: "السودان" },
        { pt: project(25.65, 27.4), en: "EGYPT", ar: "مصر" },
      ];

      // Route arcs (for Build a Tour mode)
      const routePathsHtml =
        mode === "route"
          ? routeStats.legs
              .map((leg) => {
                const d = curvedArc(leg.a, leg.b, leg.isFlight);
                const sw = (leg.isFlight ? 2.4 : 3.0) * sc;
                const dash = leg.isFlight ? `${6 * sc},${5 * sc}` : "none";
                return `<path class="lmap-route-line ${leg.isFlight ? "is-flight" : ""}" d="${d}" stroke-width="${sw.toFixed(
                  2
                )}" stroke-dasharray="${dash}"/>`;
              })
              .join("")
          : "";

      // Pins (sort so selected / route pins render on top)
      const ordered = [...SITE_POINTS].sort((a, b) => {
        const aTop = (a.site.id === internal.selectedId ? 3 : 0) + (internal.routeIds.includes(a.site.id) ? 2 : 0) + (savedSet.has(a.site.id) ? 1 : 0);
        const bTop = (b.site.id === internal.selectedId ? 3 : 0) + (internal.routeIds.includes(b.site.id) ? 2 : 0) + (savedSet.has(b.site.id) ? 1 : 0);
        return aTop - bTop;
      });

      const pinsHtml = ordered
        .map(({ site, x, y }) => {
          const isVis = visibleSet.has(site.id);
          const isSel = site.id === internal.selectedId;
          const stopIdx = internal.routeIds.indexOf(site.id);
          const inRoute = stopIdx >= 0;
          const isSaved = savedSet.has(site.id);
          const col = REGION_COLORS[site.region] || "#142b35";
          const lbl = LABEL_CFG[site.id] || { full: false, shortEn: site.name_en, shortAr: site.name_ar, dx: 10, dy: 4, anchor: "start" };
          const showLabel = isZoomed || lbl.full || isSel || inRoute || (isSaved && mode === "atlas");
          const r = (inRoute ? 9.5 : isSel ? 8.5 : site.unesco ? 6.8 : 5.4) * sc;
          const ringR = (r + 3.2 * sc).toFixed(1);
          const fontSize = (isSel || inRoute ? 11 : 9.8) * sc;
          const lx = (x + lbl.dx * sc).toFixed(1);
          const ly = (y + lbl.dy * sc).toFixed(1);

          return `<g class="lmap-pin ${isVis ? "" : "is-dim"} ${isSel ? "is-selected" : ""} ${inRoute ? "is-route" : ""} ${
            isSaved ? "is-saved" : ""
          }" data-pin-id="${esc(site.id)}" role="button" tabindex="0" aria-label="${esc(tr(site.name_en, site.name_ar))}">
            <circle class="lmap-hit" cx="${x}" cy="${y}" r="${(15 * sc).toFixed(1)}"/>
            ${site.unesco && !inRoute ? `<circle class="lmap-unesco-ring" cx="${x}" cy="${y}" r="${ringR}" stroke-width="${(1.7 * sc).toFixed(2)}"/>` : ""}
            ${isSel ? `<circle class="lmap-pulse" cx="${x}" cy="${y}" r="${(r + 5.5 * sc).toFixed(1)}" stroke-width="${(1.5 * sc).toFixed(2)}"/>` : ""}
            <circle class="lmap-dot" cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${inRoute ? "#142b35" : col}" stroke="${
            inRoute || isSaved ? "#e6d5ab" : "#ffffff"
          }" stroke-width="${((inRoute ? 2.4 : 1.8) * sc).toFixed(2)}"/>
            ${
              inRoute
                ? `<text class="lmap-stop-num" x="${x}" y="${(y + 3.4 * sc).toFixed(1)}" font-size="${(9.2 * sc).toFixed(1)}">${
                    stopIdx + 1
                  }</text>`
                : ""
            }
            ${
              showLabel
                ? `<text class="lmap-pin-label ${isSel || inRoute ? "is-strong" : ""}" x="${lx}" y="${ly}" text-anchor="${
                    lbl.anchor
                  }" font-size="${fontSize.toFixed(1)}">${esc(tr(lbl.shortEn, lbl.shortAr))}</text>`
                : ""
            }
          </g>`;
        })
        .join("");

      const arCount = window.sabilArCount || ((n, o, t, f) => `${n} ${f}`);
      const routeStatusBar =
        mode === "route"
          ? `<div class="lmap-route-bar">
              <span>${tr(
                `${routeStats.pts.length} stop${routeStats.pts.length === 1 ? "" : "s"} plotted · ~${routeStats.totalKm.toLocaleString()} km total${
                  routeStats.flights ? ` · ${routeStats.flights} domestic flight leg${routeStats.flights > 1 ? "s" : ""}` : " · Overland circuit"
                }`,
                `${arCount(routeStats.pts.length, "محطة واحدة", "محطتان", "محطات", "محطة")} على الخريطة · قرابة ${routeStats.totalKm.toLocaleString()} كم${
                  routeStats.flights
                    ? ` · ${arCount(routeStats.flights, "رحلة طيران داخلي واحدة", "رحلتا طيران داخلي", "رحلات طيران داخلي", "رحلة طيران داخلي")}`
                    : " · مسار بري"
                }`
              )}</span>
              <span class="lmap-route-tip">${tr("Click any pin to add or remove a stop", "اضغط على أي معلم لإضافته أو إزالته من مسارك")}</span>
            </div>`
          : "";

      container.innerHTML = `
        <div class="lmap-shell lmap-mode-${mode}">
          <div class="lmap-toolbar">
            <div class="lmap-toolbar-title">
              <span class="section-kicker">${
                mode === "route"
                  ? tr("LIVE INTERACTIVE ROUTE MAP", "خريطة مسار رحلتك المباشرة")
                  : tr("INTERACTIVE LIBYA ATLAS · 22 SITES", "خريطة ليبيا التفاعلية · 22 معلماً")
              }</span>
              <h3>${
                mode === "route"
                  ? tr("Visualize your Libya route across regions", "شاهد مسار رحلتك عبر مناطق ليبيا")
                  : tr("Explore every Libyan site on the map", "استكشف جميع معالم ليبيا على الخريطة")
              }</h3>
            </div>
            <div class="lmap-zoom-tabs" role="group" aria-label="${tr("Map zoom region", "تكبير المنطقة")}">
              ${Object.entries(VIEWS)
                .map(
                  ([key, v]) =>
                    `<button class="lmap-zoom-btn ${internal.view === key ? "active" : ""}" data-map-view="${key}" type="button">${esc(
                      tr(v.en, v.ar)
                    )}</button>`
                )
                .join("")}
            </div>
          </div>

          ${routeStatusBar}

          <div class="lmap-body">
            <div class="lmap-canvas-wrap">
              <svg class="lmap-svg" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${tr(
        "Interactive map of Libya destinations",
        "خريطة تفاعلية لوجهات ليبيا"
      )}">
                <defs>
                  <linearGradient id="lmapSeaGrad-${mode}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#142b35"/>
                    <stop offset="48%" stop-color="#1b3a47"/>
                    <stop offset="100%" stop-color="#dfe6e2"/>
                  </linearGradient>
                  <linearGradient id="lmapLandGrad-${mode}" x1="0" y1="0" x2="0.4" y2="1">
                    <stop offset="0%" stop-color="#f7f6f0"/>
                    <stop offset="55%" stop-color="#f0ece0"/>
                    <stop offset="100%" stop-color="#e8dec8"/>
                  </linearGradient>
                </defs>

                <!-- Backdrop & Mediterranean Sea -->
                <rect x="0" y="0" width="760" height="660" fill="#e6ebe8"/>
                <rect x="0" y="0" width="760" height="220" fill="url(#lmapSeaGrad-${mode})" opacity="0.22"/>
                <path d="M 0,0 L 760,0 L 760,185 L 700,195 L 610,130 L 495,180 L 440,190 L 340,155 L 250,120 L 145,105 L 0,115 Z" fill="#183845" opacity="0.14"/>

                <!-- Cartographic grid -->
                <g class="lmap-graticules">${graticules.join("")}</g>

                <!-- Neighboring country labels -->
                <g class="lmap-neighbors">
                  ${neighbors
                    .map(
                      (n) =>
                        `<text x="${n.pt[0]}" y="${n.pt[1]}" font-size="${(9.5 * sc).toFixed(1)}">${esc(tr(n.en, n.ar))}</text>`
                    )
                    .join("")}
                </g>

                <!-- Libya Landmass -->
                <path class="lmap-land" d="${LIBYA_PATH}" fill="url(#lmapLandGrad-${mode})" stroke="#142b35" stroke-width="${(1.8 * sc).toFixed(
        2
      )}" stroke-linejoin="round"/>

                <!-- Sea & Regional Watermarks -->
                <text class="lmap-sea-label" x="${seaPt[0]}" y="${seaPt[1]}" font-size="${(10.5 * sc).toFixed(1)}">${tr(
        "MEDITERRANEAN SEA",
        "البحر الأبيض المتوسط"
      )}</text>
                <text class="lmap-sea-sub" x="${sidraPt[0]}" y="${sidraPt[1]}" font-size="${(8.5 * sc).toFixed(1)}">${tr(
        "Gulf of Sidra",
        "خليج سرت"
      )}</text>

                ${regLabels
                  .map(
                    (rl) =>
                      `<text class="lmap-region-watermark" x="${rl.pt[0]}" y="${rl.pt[1]}" font-size="${(10.2 * sc).toFixed(1)}">${esc(
                        tr(rl.en, rl.ar)
                      )}</text>`
                  )
                  .join("")}

                <!-- Live Route Arcs -->
                <g class="lmap-routes">${routePathsHtml}</g>

                <!-- 22 Site Pins -->
                <g class="lmap-pins">${pinsHtml}</g>
              </svg>

              <div class="lmap-legend">
                <span><i style="background:${REGION_COLORS.tripolitania}"></i>${tr("Tripolitania", "طرابلس والساحل")}</span>
                <span><i style="background:${REGION_COLORS.nafusa}"></i>${tr("Nafusa & Ghadames", "نفوسة وغدامس")}</span>
                <span><i style="background:${REGION_COLORS.fezzan}"></i>${tr("Fezzan Sahara", "فزان والصحراء")}</span>
                <span><i style="background:${REGION_COLORS.cyrenaica}"></i>${tr("Cyrenaica East", "برقة والشرق")}</span>
                <span><i class="lmap-legend-unesco"></i>${tr("UNESCO Site (5)", "تراث عالمي (5)")}</span>
                ${
                  mode === "route"
                    ? `<span><i class="lmap-legend-flight"></i>${tr("Domestic flight leg", "طيران داخلي")}</span>`
                    : ""
                }
              </div>
            </div>

            <div class="lmap-side">
              ${renderSideCard()}
            </div>
          </div>
        </div>
      `;

      // Bind zoom buttons
      container.querySelectorAll("[data-map-view]").forEach((btn) =>
        btn.addEventListener("click", () => {
          internal.view = btn.dataset.mapView;
          render();
        })
      );

      // Bind pin clicks & keyboard
      container.querySelectorAll("[data-pin-id]").forEach((pin) => {
        const selectPin = () => {
          const id = pin.dataset.pinId;
          internal.selectedId = id;
          if (mode === "route" && typeof opts.onToggleSite === "function") {
            opts.onToggleSite(id);
          } else {
            render();
          }
        };
        pin.addEventListener("click", selectPin);
        pin.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectPin();
          }
        });
      });

      // Bind preview card actions
      container.querySelectorAll("[data-map-open]").forEach((btn) =>
        btn.addEventListener("click", () => {
          if (typeof opts.onOpenSite === "function") opts.onOpenSite(btn.dataset.mapOpen);
        })
      );
      container.querySelectorAll("[data-map-toggle]").forEach((btn) =>
        btn.addEventListener("click", () => {
          if (typeof opts.onToggleSite === "function") opts.onToggleSite(btn.dataset.mapToggle);
        })
      );
    }

    function update(next = {}) {
      if (Array.isArray(next.visibleIds)) internal.visibleIds = next.visibleIds;
      if (Array.isArray(next.savedIds)) internal.savedIds = next.savedIds;
      if (Array.isArray(next.routeIds)) internal.routeIds = next.routeIds;
      if (next.selectedId !== undefined) internal.selectedId = next.selectedId;
      if (next.region !== undefined && next.region !== internal.activeRegion) {
        internal.activeRegion = next.region;
        // Auto-focus map zoom when user explicitly filters a region on Destinations
        if (next.region === "tripolitania" || next.region === "nafusa") internal.view = "west";
        else if (next.region === "fezzan") internal.view = "fezzan";
        else if (next.region === "cyrenaica") internal.view = "east";
        else internal.view = "all";
      }
      render();
    }

    render();
    return { update, render };
  }

  window.SabilLibyaMap = { create: createLibyaMap };
})();
