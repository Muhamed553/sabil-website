(() => {
  const WAYPOINTS = [
    { id: "tripoli", en: "Tripoli (City Center)", ar: "طرابلس (وسط المدينة)", lat: 32.8872, lng: 13.1913, region: "Tripolitania" },
    { id: "mji-airport", en: "Mitiga International Airport (MJI)", ar: "مطار معيتيقة الدولي (MJI)", lat: 32.8941, lng: 13.2760, region: "Tripolitania" },
    { id: "leptis-magna", en: "Leptis Magna (Al-Khums)", ar: "لبدة الكبرى (الخمس)", lat: 32.6391, lng: 14.2906, region: "Tripolitania" },
    { id: "sabratha", en: "Sabratha Archaeological Site", ar: "صبراتة الأثرية", lat: 32.8054, lng: 12.4852, region: "Tripolitania" },
    { id: "zuwarah", en: "Zuwarah / Ras Ajdir Corridor", ar: "زوارة / محور رأس جدير", lat: 32.9312, lng: 12.0820, region: "Tripolitania" },
    { id: "zliten", en: "Zliten", ar: "زليتن", lat: 32.4674, lng: 14.5687, region: "Tripolitania" },
    { id: "gharyan", en: "Gharyan (Jebel Nafusa)", ar: "غريان (جبل نفوسة)", lat: 32.1722, lng: 13.0203, region: "Jebel Nafusa" },
    { id: "yafran", en: "Yafran (Jebel Nafusa)", ar: "يفرن (جبل نفوسة)", lat: 32.0633, lng: 12.5286, region: "Jebel Nafusa" },
    { id: "nalut", en: "Nalut & Qasr Nalut", ar: "نالوت وقصر نالوت", lat: 31.8685, lng: 10.9812, region: "Jebel Nafusa" },
    { id: "ghadames", en: "Ghadames Old Town (UNESCO)", ar: "غدامس القديمة (يونسكو)", lat: 30.1337, lng: 9.5007, region: "Ghadames" },
    { id: "sirte", en: "Sirte", ar: "سرت", lat: 31.2089, lng: 16.5887, region: "Coastal" },
    { id: "sebha", en: "Sebha (Fezzan Hub)", ar: "سبها (بوابة فزان)", lat: 27.0377, lng: 14.4283, region: "Fezzan" },
    { id: "germa", en: "Germa (Garamantian Capital)", ar: "جرمة", lat: 26.5419, lng: 13.0669, region: "Fezzan" },
    { id: "ubari-gaberoun", en: "Ubari Lakes & Gaberoun", ar: "بحيرات أوباري وقبرعون", lat: 26.8031, lng: 13.5353, region: "Fezzan" },
    { id: "valley-planets", en: "Wan Kaza / Valley of the Planets", ar: "وادي الكواكب (وان كازا)", lat: 25.4900, lng: 11.4200, region: "Fezzan" },
    { id: "ghat", en: "Ghat Old City", ar: "غات القديمة", lat: 24.9633, lng: 10.1800, region: "Fezzan" },
    { id: "acacus", en: "Tadrart Acacus Mountains (UNESCO)", ar: "جبال أكاكوس (يونسكو)", lat: 25.1500, lng: 10.5000, region: "Fezzan" },
    { id: "benghazi", en: "Benghazi", ar: "بنغازي", lat: 32.1194, lng: 20.0868, region: "Cyrenaica" },
    { id: "ben-airport", en: "Benina International Airport (BEN)", ar: "مطار بنينا الدولي (BEN)", lat: 32.0968, lng: 20.2695, region: "Cyrenaica" },
    { id: "ptolemais", en: "Ptolemais (Tolmeita)", ar: "بطولمايس (طلميثة)", lat: 32.7108, lng: 20.9469, region: "Cyrenaica" },
    { id: "jebel-akhdar", en: "Al Bayda & Jebel Akhdar", ar: "البيضاء والجبل الأخضر", lat: 32.7627, lng: 21.7551, region: "Cyrenaica" },
    { id: "cyrene", en: "Cyrene (Shahat · UNESCO)", ar: "قورينا (شحات · يونسكو)", lat: 32.8256, lng: 21.8556, region: "Cyrenaica" },
    { id: "apollonia", en: "Apollonia (Susah)", ar: "أبولونيا (سوسة)", lat: 32.9006, lng: 21.9692, region: "Cyrenaica" },
    { id: "tobruk", en: "Tobruk", ar: "طبرق", lat: 32.0836, lng: 23.9764, region: "Cyrenaica" },
  ];

  function haversineKm(lat1, lng1, lat2, lng2) {
    const a1 = Number(lat1), o1 = Number(lng1), a2 = Number(lat2), o2 = Number(lng2);
    if (![a1, o1, a2, o2].every(Number.isFinite)) return null;
    const R = 6371;
    const dLat = ((a2 - a1) * Math.PI) / 180;
    const dLng = ((o2 - o1) * Math.PI) / 180;
    const s =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((a1 * Math.PI) / 180) * Math.cos((a2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }

  function roadEstimate(straightKm, speedKmh) {
    if (straightKm === null || straightKm === undefined) return null;
    const roadKm = straightKm < 1 ? straightKm : straightKm * 1.16;
    const spd = Number(speedKmh) >= 20 ? Number(speedKmh) : 78;
    const mins = Math.max(1, Math.round((roadKm / spd) * 60));
    return { straightKm, roadKm, mins };
  }

  function fmtEta(mins, ar) {
    if (mins == null) return "";
    if (mins < 60) return ar ? `~${mins} د` : `~${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return ar ? `~${h} س ${m ? m + " د" : ""}`.trim() : `~${h}h ${m ? m + "m" : ""}`.trim();
  }

  function findById(id) {
    return WAYPOINTS.find((w) => w.id === id) || null;
  }

  function findByCoordsOrName(name, lat, lng) {
    if (name) {
      const low = String(name).toLowerCase();
      const byName = WAYPOINTS.find((w) => w.en.toLowerCase() === low || w.ar === name || low.includes(w.id.replace(/-/g, " ")));
      if (byName) return byName;
    }
    if (lat != null && lng != null) {
      return WAYPOINTS.find((w) => Math.abs(w.lat - Number(lat)) < 0.02 && Math.abs(w.lng - Number(lng)) < 0.02) || null;
    }
    return null;
  }

  function optionsHtml(ar, blankLabel) {
    const head = blankLabel ? `<option value="">${blankLabel}</option>` : "";
    return (
      head +
      WAYPOINTS.map((w) => `<option value="${w.id}">${ar ? w.ar : w.en}</option>`).join("")
    );
  }

  window.SABIL_WAYPOINTS = WAYPOINTS;
  window.sabilHaversineKm = haversineKm;
  window.sabilRoadEstimate = roadEstimate;
  window.sabilFmtEta = fmtEta;
  window.sabilWaypointById = findById;
  window.sabilWaypointMatch = findByCoordsOrName;
  window.sabilWaypointOptionsHtml = optionsHtml;
})();
