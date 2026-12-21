(() => {
  const root = document.getElementById("divisionStudio");
  if (!root) return;

  const API_BASE = window.SABIL_API_BASE || "https://sabil-api.muhamedabufaris.workers.dev";
  const divKey = root.dataset.division;
  const isAr = () => document.documentElement.lang === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const CONFIGS = {
    mobility: {
      serviceEn: "Mobility / Vehicle rental",
      kickerEn: "INTERACTIVE FLEET & TRANSPORT BUILDER",
      kickerAr: "مُصمّم طلبات الأسطول والتنقل",
      titleEn: "Configure your vehicles & transport plan.",
      titleAr: "صمّم خطة المركبات والتنقل المناسبة لرحلتك.",
      subEn: "Pick a preset or choose vehicle classes, service mode, pickup location, and trip duration — send a structured brief directly to SABIL Mobility.",
      subAr: "اختر باقة جاهزة أو حدّد فئات المركبات ونوع الخدمة وموقع الاستلام والمدة لإرسال طلب مفصل مباشرة إلى سبيل للتنقل.",
      presets: [
        {
          id: "exec-city",
          titleEn: "Executive City Chauffeur",
          titleAr: "نقل تنفيذي مع سائق",
          descEn: "Executive sedan + driver for meetings & airport transfers",
          descAr: "سيارة تنفيذية مع سائق للاجتماعات والمطار",
          items: { "exec-sedan": 1 },
          mode: "chauffeur",
          addons: ["airport-meet"],
          days: 3,
          people: 2,
        },
        {
          id: "sahara-4x4",
          titleEn: "Sahara 4x4 Overland Fleet",
          titleAr: "أسطول دفع رباعي للصحراء",
          descEn: "Two desert-equipped 4x4s with driver-guides & recovery kit",
          descAr: "مركبتا دفع رباعي مجهزتان للصحراء مع سائقين ومعدات إنقاذ",
          items: { "desert-4x4": 2 },
          mode: "expedition",
          addons: ["desert-kit", "coordinator"],
          days: 7,
          people: 6,
        },
        {
          id: "airport-vip",
          titleEn: "Airport Transfer (MJI / BEN)",
          titleAr: "توصيل المطار (معيتيقة / بنينا)",
          descEn: "Point-to-point airport meet & assist with executive SUV",
          descAr: "استقبال في المطار وتوصيل مباشر بسيارة دفع رباعي مريحة",
          items: { "city-suv": 1 },
          mode: "transfer",
          addons: ["airport-meet"],
          days: 1,
          people: 3,
        },
        {
          id: "crew-minibus",
          titleEn: "Delegation / Crew Minibus",
          titleAr: "حافلة صغيرة للوفود والفرق",
          descEn: "12–16 seat minibus + coordinator for teams & conferences",
          descAr: "حافلة 12–16 راكباً مع منسق للوفود والمؤتمرات وفرق الإنتاج",
          items: { minibus: 1 },
          mode: "chauffeur",
          addons: ["airport-meet", "coordinator"],
          days: 4,
          people: 12,
        },
      ],
      itemsLabelEn: "1. Select vehicles & quantities",
      itemsLabelAr: "1. اختر فئات المركبات والكمية",
      quantifiable: true,
      items: [
        { id: "exec-sedan", cardIdx: 1, tagEn: "EXECUTIVE", tagAr: "تنفيذي", nameEn: "Executive Sedan", nameAr: "سيارة سيدان تنفيذية", descEn: "Comfortable air-conditioned sedan for city meetings & diplomatic visits.", descAr: "سيارة مريحة ومكيفة لاجتماعات المدينة والزيارات الرسمية.", metaEn: "Up to 3 passengers", metaAr: "حتى 3 ركاب" },
        { id: "city-suv", cardIdx: 0, tagEn: "SUV / 4×4", tagAr: "دفع رباعي", nameEn: "4×4 City & Highway SUV", nameAr: "سيارة SUV للطرق السريعة", descEn: "Spacious SUV suited for intercity coastal drives, Tripoli, Nafusa & Cyrenaica.", descAr: "مثالية للتنقل بين المدن الساحلية وطرابلس وجبل نفوسة وبرقة.", metaEn: "Up to 4 passengers", metaAr: "حتى 4 ركاب" },
        { id: "desert-4x4", cardIdx: 5, tagEn: "OVERLAND", tagAr: "صحراوي", nameEn: "Expedition 4×4 (Land Cruiser)", nameAr: "دفع رباعي استكشافي (لاندكروزر)", descEn: "Desert-prepared 4×4 for Ghadames, Ubari dunes, Acacus & deep Fezzan.", descAr: "مجهزة للصحراء والرمال نحو غدامس وأوباري وأكاكوس وفزان.", metaEn: "Up to 4 passengers + gear", metaAr: "حتى 4 ركاب + أمتعة" },
        { id: "minibus", cardIdx: 3, tagEn: "GROUP", tagAr: "مجموعات", nameEn: "Group Minibus / Van", nameAr: "حافلة صغيرة للمجموعات", descEn: "12–16 passenger air-conditioned van for tours, crews & delegations.", descAr: "حافلة مكيفة تتسع لـ 12–16 راكباً للجولات وفرق العمل والوفود.", metaEn: "12–16 passengers", metaAr: "12–16 راكباً" },
        { id: "support-truck", cardIdx: 4, tagEn: "UTILITY", tagAr: "دعم ومعدات", nameEn: "Support Pickup / Gear Truck", nameAr: "مركبة دعم ونقل معدات", descEn: "Dedicated luggage, film gear or desert camp equipment transport.", descAr: "مخصصة لنقل الحقائب ومعدات التصوير أو مستلزمات التخييم.", metaEn: "Cargo & crew support", metaAr: "نقل معدات ودعم ميداني" },
        { id: "long-term", cardIdx: 4, tagEn: "CORPORATE", tagAr: "عقود شركات", nameEn: "Long-Term Fleet Contract", nameAr: "عقد أسطول طويل الأجل", descEn: "Monthly vehicle & driver allocation for companies, NGOs & field projects.", descAr: "تخصيص شهري للمركبات والسائقين للشركات والمنظمات والمشاريع.", metaEn: "Monthly / project basis", metaAr: "شهري أو حسب المشروع" },
      ],
      modeLabelEn: "2. Service mode",
      modeLabelAr: "2. نظام الخدمة",
      modes: [
        { id: "chauffeur", en: "With Licensed Driver", ar: "مع سائق مرخّص" },
        { id: "self-drive", en: "Self-Drive Rental", ar: "قيادة ذاتية" },
        { id: "transfer", en: "Airport / Point Transfer", ar: "توصيل مطار / موقع" },
        { id: "expedition", en: "Multi-Day Overland", ar: "رحلة برية متعددة الأيام" },
      ],
      defaultMode: "chauffeur",
      locationsLabelEn: "Pickup & operating corridor",
      locationsLabelAr: "موقع الاستلام ونطاق التشغيل",
      locations: [
        { id: "tripoli", en: "Tripoli / Mitiga Airport (MJI)", ar: "طرابلس / مطار معيتيقة (MJI)" },
        { id: "benghazi", en: "Benghazi / Benina Airport (BEN)", ar: "بنغازي / مطار بنينا (BEN)" },
        { id: "nafusa-ghadames", en: "Jebel Nafusa & Ghadames", ar: "جبل نفوسة وغدامس" },
        { id: "fezzan", en: "Sebha / Ubari / Acacus (Fezzan)", ar: "سبها / أوباري / أكاكوس (فزان)" },
        { id: "coast-east", en: "Leptis Magna / Sabratha Coast", ar: "ساحل لبدة وصبراتة" },
        { id: "cyrenaica", en: "Cyrene & Jebel Akhdar", ar: "قورينا والجبل الأخضر" },
      ],
      multiLocation: false,
      defaultLocations: ["tripoli"],
      daysLabelEn: "Rental / service days",
      daysLabelAr: "عدد الأيام",
      peopleLabelEn: "Passengers",
      peopleLabelAr: "عدد الركاب",
      addonsLabelEn: "3. Optional connected support",
      addonsLabelAr: "3. خدمات مساندة إضافية",
      addons: [
        { id: "airport-meet", en: "Airport meet & assist", ar: "استقبال ومساعدة في المطار" },
        { id: "desert-kit", en: "Desert recovery & sat-comms", ar: "معدات إنقاذ واتصال فضائي" },
        { id: "coordinator", en: "Bilingual trip coordinator", ar: "منسق رحلات ثنائي اللغة" },
        { id: "stay-sync", en: "Pair with SABIL Hospitality", ar: "ربط مع سبيل للضيافة" },
      ],
      advise(st) {
        const notes = [];
        if (st.locations.includes("fezzan") || st.items["desert-4x4"]) {
          notes.push(tr("Desert routes (Fezzan / Acacus / Ghadames dunes) require desert-prepared 4×4s and regional permit coordination — SABIL handles both.", "مسارات الصحراء (فزان / أكاكوس / كثبان غدامس) تتطلب مركبات 4×4 مجهزة وتصاريح إقليمية — وتتولى سبيل تنسيقها بالكامل."));
        }
        if (st.mode === "self-drive") {
          notes.push(tr("Self-drive rentals are subject to valid driving licence, ID/passport verification, insurance & security deposit confirmation.", "تخضع القيادة الذاتية للتحقق من رخصة القيادة السارية والهوية/الجواز والتأمين والوديعة."));
        }
        if (!notes.length) {
          notes.push(tr("All drivers, vehicles, routes, and schedules are confirmed individually by SABIL Mobility prior to departure.", "تُؤكَّد المركبات والسائقون والمسارات والمواعيد لكل طلب على حدة قبل موعد الخدمة."));
        }
        return notes;
      },
    },

    hospitality: {
      serviceEn: "Hospitality",
      kickerEn: "INTERACTIVE STAY & ACCOMMODATION PLANNER",
      kickerAr: "مُصمّم طلبات الإقامة والضيافة",
      titleEn: "Configure your stay in Libya.",
      titleAr: "حدّد تفاصيل إقامتك في ليبيا.",
      subEn: "Choose accommodation style, destinations, rooms, nights, and meal preferences — we will review vetted properties and send tailored options.",
      subAr: "اختر نوع الإقامة والمدن وعدد الغرف والليالي وتفضيلات الوجبات، وسنوافيك بأفضل الخيارات المناسبة.",
      presets: [
        { id: "tripoli-biz", titleEn: "Tripoli Executive Stay", titleAr: "إقامة تنفيذية في طرابلس", descEn: "5-star / business hotel + breakfast & airport transfers", descAr: "فندق أعمال 5 نجوم مع الإفطار وتوصيل المطار", items: { "exec-hotel": 1 }, mode: "bb", locations: ["tripoli"], addons: ["transfers"], days: 4, people: 2 },
        { id: "heritage-circuit", titleEn: "Ghadames & Nafusa Heritage Stays", titleAr: "ضيافة تراثية في غدامس ونفوسة", descEn: "Authentic local guesthouses & mountain lodges", descAr: "بيوت ضيافة محلية أصيلة وإقامات جبلية", items: { guesthouse: 1 }, mode: "half-board", locations: ["ghadames", "nafusa"], addons: ["transfers", "evisa"], days: 5, people: 4 },
        { id: "extended-apt", titleEn: "Long-Term Project Apartment", titleAr: "شقة مفروشة لإقامة ممتدة", descEn: "Serviced residence for 2+ week assignments & teams", descAr: "شقة مخدّمة للمهام الممتدة والفرق لعدة أسابيع", items: { apartment: 1 }, mode: "room-only", locations: ["tripoli"], addons: ["workspace", "transfers"], days: 14, people: 2 },
        { id: "group-block", titleEn: "Delegation / Group Room Block", titleAr: "حجز جماعي لوفد أو مجموعة", descEn: "Multi-room hotel block with meeting space & catering", descAr: "حجز غرف متعددة لوفد مع قاعة اجتماعات وضيافة", items: { "group-block": 6 }, mode: "full-board", locations: ["tripoli"], addons: ["workspace", "transfers"], days: 4, people: 12 },
      ],
      itemsLabelEn: "1. Select stay type & rooms/units",
      itemsLabelAr: "1. اختر نوع الإقامة وعدد الغرف / الوحدات",
      quantifiable: true,
      items: [
        { id: "exec-hotel", cardIdx: 0, tagEn: "HOTELS", tagAr: "فنادق", nameEn: "5-Star / Executive Hotel", nameAr: "فندق 5 نجوم / تنفيذي", descEn: "Premier hotels for executives, diplomats & comfort-first travelers.", descAr: "فنادق راقية للتنفيذيين والوفود والمسافرين الباحثين عن أعلى راحة.", metaEn: "Rooms", metaAr: "غرف" },
        { id: "boutique-hotel", cardIdx: 0, tagEn: "CITY HOTEL", tagAr: "فندق مدينة", nameEn: "Boutique / Mid-Range Hotel", nameAr: "فندق بوتيك / متوسط", descEn: "Well-located comfortable city stays across major Libyan hubs.", descAr: "إقامات مريحة بمواقع مميزة في أبرز المدن الليبية.", metaEn: "Rooms", metaAr: "غرف" },
        { id: "guesthouse", cardIdx: 1, tagEn: "HERITAGE", tagAr: "ضيافة محلية", nameEn: "Traditional Guesthouse / Dar", nameAr: "بيت ضيافة تراثي محلي", descEn: "Locally hosted heritage homes in Ghadames, Nafusa & coastal towns.", descAr: "بيوت تراثية مضيافة في غدامس وجبل نفوسة والمدن الساحلية.", metaEn: "Rooms", metaAr: "غرف" },
        { id: "apartment", cardIdx: 2, tagEn: "EXTENDED", tagAr: "إقامة ممتدة", nameEn: "Serviced Apartment / Villa", nameAr: "شقة مفروشة / فيلا", descEn: "Private apartments for project teams, researchers & extended stays.", descAr: "شقق خاصة ومريحة لفرق المشاريع والباحثين والإقامات الطويلة.", metaEn: "Units", metaAr: "وحدات" },
        { id: "desert-camp", cardIdx: 5, tagEn: "SAHARA", tagAr: "صحراوي", nameEn: "Desert Eco-Lodge / Curated Camp", nameAr: "نزل صحراوي / مخيم مجهز", descEn: "Comfortable desert camps and oasis lodges in Fezzan & Ubari.", descAr: "مخيمات صحراوية مجهزة ونُزل واحات في فزان وأوباري.", metaEn: "Tents / lodges", metaAr: "خيام / غرف" },
        { id: "group-block", cardIdx: 3, tagEn: "GROUPS", tagAr: "مجموعات", nameEn: "Group & Delegation Block", nameAr: "حجز جماعي للوفود", descEn: "Coordinated multi-room allocations for tours, NGOs & conferences.", descAr: "تنسيق حجز غرف متعددة للوفود والمؤتمرات والمجموعات السياحية.", metaEn: "Rooms", metaAr: "غرف" },
      ],
      modeLabelEn: "2. Meal preference",
      modeLabelAr: "2. تفضيل الوجبات",
      modes: [
        { id: "room-only", en: "Room Only", ar: "غرفة فقط" },
        { id: "bb", en: "Bed & Breakfast", ar: "مع الإفطار" },
        { id: "half-board", en: "Half Board", ar: "نصف إقامة" },
        { id: "full-board", en: "Full Board", ar: "إقامة كاملة" },
      ],
      defaultMode: "bb",
      locationsLabelEn: "Destinations (select one or more)",
      locationsLabelAr: "المدن والمناطق (يمكن اختيار أكثر من مدينة)",
      locations: [
        { id: "tripoli", en: "Tripoli", ar: "طرابلس" },
        { id: "benghazi", en: "Benghazi", ar: "بنغازي" },
        { id: "ghadames", en: "Ghadames", ar: "غدامس" },
        { id: "nafusa", en: "Jebel Nafusa", ar: "جبل نفوسة" },
        { id: "al-khums", en: "Al-Khums / Leptis Coast", ar: "الخمس / ساحل لبدة" },
        { id: "fezzan", en: "Sebha / Ubari / Ghat", ar: "سبها / أوباري / غات" },
        { id: "shahat", en: "Shahat / Jebel Akhdar", ar: "شحات / الجبل الأخضر" },
      ],
      multiLocation: true,
      defaultLocations: ["tripoli"],
      daysLabelEn: "Nights",
      daysLabelAr: "عدد الليالي",
      peopleLabelEn: "Guests",
      peopleLabelAr: "عدد الضيوف",
      addonsLabelEn: "3. Connected SABIL services",
      addonsLabelAr: "3. خدمات سبيل المترابطة",
      addons: [
        { id: "transfers", en: "Airport & city transfers (Mobility)", ar: "توصيل المطار والمدينة (التنقل)" },
        { id: "workspace", en: "Meeting room / private workspace", ar: "قاعة اجتماعات / مساحة عمل" },
        { id: "evisa", en: "Libya eVisa sponsorship", ar: "كفالة التأشيرة الإلكترونية" },
        { id: "tour", en: "Add guided cultural excursions", ar: "إضافة جولات ثقافية إرشادية" },
      ],
      advise(st) {
        const notes = [];
        if (st.locations.includes("ghadames") || st.locations.includes("fezzan") || st.locations.includes("nafusa")) {
          notes.push(tr("Guesthouse and desert lodge capacity in Ghadames, Nafusa & Fezzan is limited during Oct–Apr peak season — early confirmation is recommended.", "تكون سعة بيوت الضيافة والنزل في غدامس ونفوسة وفزان محدودة خلال موسم الذروة (أكتوبر–أبريل) — يُنصح بالحجز المبكر."));
        }
        if (st.days >= 14) {
          notes.push(tr("Extended stays (14+ nights) qualify for negotiated corporate or monthly residence rates.", "تؤهل الإقامات الممتدة (14 ليلة فأكثر) للحصول على أسعار تفضيلية للشركات أو الإقامة الشهرية."));
        }
        if (!notes.length) {
          notes.push(tr("SABIL verifies property standards, room availability, and rates individually before confirming your stay.", "تتحقق سبيل من معايير العقار وتوفر الغرف والأسعار لكل طلب قبل تأكيد الحجز."));
        }
        return notes;
      },
    },

    discovery: {
      serviceEn: "Discovery / Workshops & Experiences",
      kickerEn: "INTERACTIVE WORKSHOP & EXPERIENCE BUILDER",
      kickerAr: "مُصمّم الورش والتجارب الثقافية",
      titleEn: "Curate a hands-on Discovery programme.",
      titleAr: "صمّم برنامج ورش وتجارب تفاعلية في ليبيا.",
      subEn: "Select workshops, preferred heritage locations, audience type, and facilitator language — ideal for travelers, schools, universities, and teams.",
      subAr: "اختر الورش التفاعلية والمواقع التراثية وفئة المشاركين ولغة التيسير — للأفراد والمدارس والجامعات والفرق.",
      presets: [
        { id: "libyan-tea", titleEn: "Traditional Libyan Tea Workshop", titleAr: "ورشة الشاي الليبي التقليدي", priceEn: "$35/pp", priceAr: "35$ للشخص", descEn: "On Demand at Leptis Magna · 1 hr · 2–10 guests · tea master, snacks & souvenir", descAr: "حسب الطلب في لبدة الكبرى · ساعة واحدة · 2–10 ضيوف · خبير شاي، ضيافة وتذكار", items: { "libyan-tea": 1 }, mode: "private", locations: ["leptis"], addons: ["materials"], days: 1, people: 4 },
        { id: "heritage-day", titleEn: "Archaeology & Heritage Day", titleAr: "يوم التراث والآثار", descEn: "Guided interpretation + architectural sketching at Leptis or Sabratha", descAr: "تفسير أثري وتوثيق معماري في لبدة أو صبراتة", items: { archaeology: 1, "photo-lab": 1 }, mode: "private", locations: ["leptis"], addons: ["transport"], days: 1, people: 8 },
        { id: "craft-culinary", titleEn: "Ghadames & Nafusa Craft Immersion", titleAr: "انغماس حرفي في غدامس ونفوسة", descEn: "Pottery, weaving & traditional Libyan culinary storytelling", descAr: "الفخار والمنسوجات وتراث الطعام والحكايات المحلية", items: { pottery: 1, culinary: 1 }, mode: "private", locations: ["nafusa", "ghadames"], addons: ["transport", "materials"], days: 2, people: 6 },
        { id: "photo-film", titleEn: "Visual Storytelling Field Lab", titleAr: "مختبر التصوير وصناعة الأفلام", descEn: "On-location photography & documentary session in historic towns", descAr: "جلسة تصوير وصناعة أفلام ميدانية في المدن التاريخية", items: { "photo-lab": 1, nature: 1 }, mode: "corporate", locations: ["tripoli-medina", "nafusa"], addons: ["gear", "permits"], days: 2, people: 10 },
        { id: "academic", titleEn: "University / School Study Day", titleAr: "برنامج دراسي للجامعات والمدارس", descEn: "Structured educational talks, site permissions & bilingual facilitators", descAr: "محاضرات وجولات تعليمية منظمة بتصاريح وميسرين متخصصين", items: { academic: 1, archaeology: 1 }, mode: "academic", locations: ["tripoli-medina", "leptis"], addons: ["transport", "materials", "permits"], days: 2, people: 25 },
      ],
      itemsLabelEn: "1. Select workshops & experiences",
      itemsLabelAr: "1. اختر الورش والتجارب",
      quantifiable: false,
      items: [
        { id: "libyan-tea", cardIdx: 4, tagEn: "SIGNATURE", tagAr: "تجربة مميزة", priceEn: "$35/person", priceAr: "35$ للشخص", nameEn: "Traditional Libyan Tea Workshop (Leptis Magna)", nameAr: "ورشة الشاي الليبي التقليدي (لبدة الكبرى)", descEn: "On-demand hands-on masterclass on traditional carpets at the ruins: al-kashka high-pour, 3 ceremonial rounds, roasted peanuts & souvenir.", descAr: "ورشة عملية حسب الطلب على السجاد الليبي عند آثار لبدة: فن الكشكشة والدورات الثلاث والفول السوداني المحمّص وتذكار خاص.", metaEn: "1 hour · 2–10 guests", metaAr: "ساعة واحدة · 2–10 ضيوف" },
        { id: "archaeology", cardIdx: 0, tagEn: "HERITAGE", tagAr: "التراث", nameEn: "Archaeology & Site Interpretation", nameAr: "ورشة التوعية بالآثار والتراث", descEn: "Interactive site walks led by heritage specialists on Roman, Punic & Islamic history.", descAr: "جولات تفسيرية تفاعلية مع مختصين في التاريخ الروماني والبونيقي والإسلامي.", metaEn: "Half / full day", metaAr: "نصف يوم / يوم كامل" },
        { id: "photo-lab", cardIdx: 1, tagEn: "CREATIVE", tagAr: "إبداعي", nameEn: "Photography & Filmmaking Field Lab", nameAr: "ورشة التصوير وصناعة الأفلام", descEn: "Practical shooting sessions inside historic medinas, granaries & desert landscapes.", descAr: "جلسات تصوير تطبيقية داخل المدن القديمة والقصور والطبيعة الليبية.", metaEn: "Full day", metaAr: "يوم كامل" },
        { id: "pottery", cardIdx: 2, tagEn: "CRAFTS", tagAr: "حرف يدوية", nameEn: "Pottery, Textiles & Calligraphy", nameAr: "الفخار والمنسوجات والخط العربي", descEn: "Hands-on studio workshops with local artisans in Gharyan, Tripoli & Ghadames.", descAr: "ورش عملية مع حرفيين محليين في غريان وطرابلس وغدامس.", metaEn: "3–4 hours", metaAr: "3–4 ساعات" },
        { id: "nature", cardIdx: 3, tagEn: "NATURE", tagAr: "الطبيعة", nameEn: "Nature-Based & Eco Learning", nameAr: "التعلم في الطبيعة والبيئة", descEn: "Responsible landscape study across Jebel Akhdar, Nafusa valleys & desert oases.", descAr: "استكشاف بيئي مسؤول في الجبل الأخضر وأودية نفوسة والواحات.", metaEn: "Half / full day", metaAr: "نصف يوم / يوم كامل" },
        { id: "culinary", cardIdx: 4, tagEn: "CULTURE", tagAr: "ثقافة", nameEn: "Culinary Heritage & Storytelling", nameAr: "تراث الطعام والحكايات الشعبية", descEn: "Hosted cooking demonstrations, traditional tea rituals & local oral history.", descAr: "تجارب طبخ تقليدي وطقوس الشاي الليبي وحكايات التراث الحي.", metaEn: "Evening / half day", metaAr: "مسائي / نصف يوم" },
        { id: "academic", cardIdx: 5, tagEn: "EDUCATION", tagAr: "تعليمي", nameEn: "School & University Study Modules", nameAr: "برامج المدارس والجامعات", descEn: "Curriculum-aligned field days, guest talks & institutional learning retreats.", descAr: "أيام ميدانية ومحاضرات وبرامج مخصصة للمدارس والجامعات والمؤسسات.", metaEn: "1–3 days", metaAr: "1–3 أيام" },
      ],
      modeLabelEn: "2. Group / audience type",
      modeLabelAr: "2. فئة المشاركين",
      modes: [
        { id: "private", en: "Private / Travelers", ar: "أفراد / مسافرون" },
        { id: "academic", en: "School / University", ar: "مدرسة / جامعة" },
        { id: "corporate", en: "Corporate / NGO Team", ar: "فريق شركة / منظمة" },
        { id: "cultural", en: "Cultural / Public Group", ar: "مجموعة ثقافية / عامة" },
      ],
      defaultMode: "private",
      locationsLabelEn: "Preferred locations",
      locationsLabelAr: "المواقع المفضلة للتنفيذ",
      locations: [
        { id: "tripoli-medina", en: "Tripoli Old Medina", ar: "المدينة القديمة بطرابلس" },
        { id: "leptis", en: "Leptis Magna / Sabratha", ar: "لبدة الكبرى / صبراتة" },
        { id: "nafusa", en: "Jebel Nafusa & Qusur", ar: "جبل نفوسة والقصور" },
        { id: "ghadames", en: "Ghadames Old Town", ar: "غدامس القديمة" },
        { id: "cyrenaica", en: "Cyrene & Jebel Akhdar", ar: "قورينا والجبل الأخضر" },
        { id: "custom", en: "Client Venue / Campus", ar: "مقر العميل / الجامعة" },
      ],
      multiLocation: true,
      defaultLocations: ["tripoli-medina"],
      daysLabelEn: "Programme days",
      daysLabelAr: "أيام البرنامج",
      peopleLabelEn: "Participants",
      peopleLabelAr: "عدد المشاركين",
      addonsLabelEn: "3. Logistics & facilitation add-ons",
      addonsLabelAr: "3. تجهيزات وإضافات البرنامج",
      addons: [
        { id: "materials", en: "Workshop materials & kits included", ar: "توفير المواد وأدوات الورشة" },
        { id: "permits", en: "Archaeological / site access permits", ar: "تصاريح الدخول للمواقع الأثرية" },
        { id: "transport", en: "Group transport (SABIL Mobility)", ar: "نقل المشاركين (سبيل للتنقل)" },
        { id: "gear", en: "Camera / AV equipment (SABIL Media)", ar: "معدات تصوير وصوت (سبيل للإعلام)" },
      ],
      advise(st) {
        const notes = [];
        if (st.mode === "academic" || st.people >= 15) {
          notes.push(tr("Larger school, university, or institutional groups benefit from dedicated bilingual facilitators and pre-cleared site permits.", "تستفيد المجموعات الطلابية والمؤسسية الكبيرة من ميسرين ثنائيي اللغة وتصاريح دخول مسبقة للمواقع."));
        }
        notes.push(tr("All workshops are scheduled with vetted local practitioners and relevant site permissions.", "تُنسّق جميع الورش مع ممارسين محليين مؤهلين وبالتصاريح الرسمية اللازمة."));
        return notes;
      },
    },

    events: {
      serviceEn: "Events",
      kickerEn: "INTERACTIVE EVENT BRIEF & SCOPE PLANNER",
      kickerAr: "مُصمّم نطاق وتجهيزات الفعاليات",
      titleEn: "Scope your event in Libya.",
      titleAr: "حدّد تفاصيل وتجهيزات فعاليتك.",
      subEn: "Build your complete event brief — choose production modules, guest scale, venue setting, and cross-division support in minutes.",
      subAr: "صمّم موجز فعاليتك بالكامل — اختر وحدات الإنتاج وحجم الحضور ونوع الموقع والدعم المتكامل من قطاعات سبيل.",
      presets: [
        { id: "corp-conf", titleEn: "Corporate Conference / Forum", titleAr: "مؤتمر أو منتدى مؤسسي", descEn: "Venue, AV stage, guest registration, catering & VIP transfers", descAr: "الموقع والمسرح والصوتيات والتسجيل والضيافة ونقل كبار الشخصيات", items: { venue: 1, av: 1, protocol: 1, catering: 1, coverage: 1 }, mode: "corporate", locations: ["tripoli"], addons: ["mobility", "hospitality"], days: 2, people: 150 },
        { id: "cultural-showcase", titleEn: "Cultural / Heritage Programme", titleAr: "فعالية ثقافية أو تراثية", descEn: "Distinctive heritage setting, exhibition setup & media coverage", descAr: "موقع تراثي مميز ومعرض وتغطية إعلامية متكاملة", items: { venue: 1, av: 1, exhibition: 1, coverage: 1 }, mode: "cultural", locations: ["heritage"], addons: ["permits", "discovery"], days: 2, people: 200 },
        { id: "launch", titleEn: "Product Launch / Reception", titleAr: "إطلاق مبادرة أو حفل استقبال", descEn: "Lighting, stage design, hospitality & brand media production", descAr: "إضاءة ومسرح وضيافة وتوثيق احترافي للفعالية", items: { venue: 1, av: 1, catering: 1, coverage: 1 }, mode: "corporate", locations: ["tripoli"], addons: ["hospitality"], days: 1, people: 80 },
        { id: "private-dest", titleEn: "Private Destination Gathering", titleAr: "تجمع خاص في وجهة مميزة", descEn: "Curated coastal or desert event with full camp & catering ops", descAr: "فعالية ساحلية أو صحراوية خاصة مع ضيافة وتجهيز كامل", items: { venue: 1, catering: 1, protocol: 1 }, mode: "private", locations: ["outdoor"], addons: ["mobility", "permits"], days: 1, people: 40 },
      ],
      itemsLabelEn: "1. Select event production modules",
      itemsLabelAr: "1. اختر عناصر وتجهيزات الفعالية",
      quantifiable: false,
      items: [
        { id: "venue", cardIdx: 0, tagEn: "VENUE", tagAr: "الموقع", nameEn: "Venue Sourcing & Site Permissions", nameAr: "توفير الموقع والتصاريح", descEn: "Hotel ballrooms, cultural venues, heritage sites & outdoor spaces.", descAr: "قاعات الفنادق والمواقع الثقافية والتراثية والمساحات المفتوحة.", metaEn: "Full coordination", metaAr: "تنسيق شامل" },
        { id: "av", cardIdx: 1, tagEn: "STAGE & AV", tagAr: "المسرح والصوت", nameEn: "Stage, Sound, Screens & Lighting", nameAr: "المسرح والصوت والشاشات والإضاءة", descEn: "Conference PA, LED screens, stage backdrops & atmospheric lighting.", descAr: "أنظمة الصوت وشاشات العرض وخلفيات المسرح والإضاءة الاحترافية.", metaEn: "Technical crew", metaAr: "فريق فني" },
        { id: "protocol", cardIdx: 1, tagEn: "GUEST OPS", tagAr: "إدارة الضيوف", nameEn: "Registration, Protocol & Ushers", nameAr: "التسجيل والبروتوكول والمنظمون", descEn: "Check-in desks, bilingual hostesses, VIP escort & agenda flow.", descAr: "منصات التسجيل ومضيفون ثنائيو اللغة ومرافقة كبار الشخصيات.", metaEn: "Bilingual team", metaAr: "فريق ثنائي اللغة" },
        { id: "catering", cardIdx: 4, tagEn: "CATERING", tagAr: "الضيافة والتموين", nameEn: "Catering, Coffee Breaks & Banquets", nameAr: "الضيافة والولائم واستراحات القهوة", descEn: "Corporate menus, Libyan hospitality & seated gala dinners.", descAr: "قوائم طعام مؤسسية وضيافة ليبية أصيلة وعشاء رسمي.", metaEn: "Custom menus", metaAr: "قوائم مخصصة" },
        { id: "exhibition", cardIdx: 2, tagEn: "EXHIBITION", tagAr: "المعارض", nameEn: "Exhibition Booths, Signage & Print", nameAr: "أجنحة المعارض واللافتات والمطبوعات", descEn: "Booth fabrication, directional signage, badges & branded collateral.", descAr: "تجهيز الأجنحة واللوحات الإرشادية والبطاقات والمواد المطبوعة.", metaEn: "Design & build", metaAr: "تصميم وتنفيذ" },
        { id: "coverage", cardIdx: 3, tagEn: "MEDIA", tagAr: "التغطية الإعلامية", nameEn: "Photo, Video & Live Coverage", nameAr: "التصوير والفيديو والتغطية المباشرة", descEn: "Event recap films, executive photography & multi-camera streaming.", descAr: "أفلام توثيقية وتصوير فوتوغرافي وبث متعدد الكاميرات.", metaEn: "Powered by SABIL Media", metaAr: "عبر سبيل للإعلام" },
      ],
      modeLabelEn: "2. Event category",
      modeLabelAr: "2. نوع الفعالية",
      modes: [
        { id: "corporate", en: "Corporate / Conference", ar: "مؤتمر / شركات" },
        { id: "cultural", en: "Cultural / Public Festival", ar: "ثقافي / مهرجان" },
        { id: "institutional", en: "Institutional / NGO", ar: "مؤسسي / منظمات" },
        { id: "private", en: "Private / Destination", ar: "خاص / وجهات" },
      ],
      defaultMode: "corporate",
      locationsLabelEn: "Target city or venue setting",
      locationsLabelAr: "المدينة أو طبيعة الموقع",
      locations: [
        { id: "tripoli", en: "Tripoli", ar: "طرابلس" },
        { id: "benghazi", en: "Benghazi", ar: "بنغازي" },
        { id: "heritage", en: "Historic / Heritage Site", ar: "موقع تاريخي / تراثي" },
        { id: "outdoor", en: "Desert / Coastal Outdoor", ar: "موقع صحراوي / ساحلي" },
      ],
      multiLocation: false,
      defaultLocations: ["tripoli"],
      daysLabelEn: "Event days",
      daysLabelAr: "أيام الفعالية",
      peopleLabelEn: "Estimated guests",
      peopleLabelAr: "العدد التقديري للحضور",
      addonsLabelEn: "3. Cross-division add-ons",
      addonsLabelAr: "3. خدمات مساندة من قطاعات سبيل",
      addons: [
        { id: "mobility", en: "VIP & speaker transfers (Mobility)", ar: "نقل المتحدثين وكبار الشخصيات" },
        { id: "hospitality", en: "Delegate hotel blocks (Hospitality)", ar: "حجز فنادق للمشاركين (الضيافة)" },
        { id: "permits", en: "Municipal / heritage site permits", ar: "التصاريح الرسمية وتصاريح المواقع" },
        { id: "discovery", en: "Cultural workshops / excursions", ar: "ورش وأنشطة ثقافية مرافقة" },
      ],
      advise(st) {
        const notes = [];
        if (st.locations.includes("heritage") || st.locations.includes("outdoor")) {
          notes.push(tr("Heritage and outdoor destination events require advance site permissions, power generation, and safety coordination.", "تتطلب الفعاليات في المواقع التراثية والمفتوحة تصاريح مسبقة ومولدات طاقة وتنسيقاً للسلامة."));
        }
        if (st.people >= 150) {
          notes.push(tr("For 150+ attendees, we recommend 4–6 weeks lead time to lock venue blocks, AV production, and guest logistics.", "للفعاليات التي تضم 150 ضيفاً فأكثر، يُنصح بالتنسيق قبل 4–6 أسابيع لضمان القاعة والإنتاج الفني."));
        }
        if (!notes.length) {
          notes.push(tr("SABIL Events coordinates directly with Mobility, Hospitality, and Media so you manage one unified brief.", "ينسق قسم الفعاليات مباشرة مع التنقل والضيافة والإعلام لتدير مشروعك عبر جهة اتصال واحدة."));
        }
        return notes;
      },
    },

    outdoor: {
      serviceEn: "Outdoor",
      kickerEn: "INTERACTIVE EXPEDITION & OUTDOOR GEAR BUILDER",
      kickerAr: "مُصمّم الرحلات ومعدات الأنشطة الخارجية",
      titleEn: "Plan your desert or trail expedition.",
      titleAr: "صمّم مغامرتك الصحراوية أو الجبلية ومعداتها.",
      subEn: "Select guided activities, camping gear packages, target terrain, and group size — SABIL Outdoor coordinates safe, responsible logistics.",
      subAr: "اختر الأنشطة الإرشادية وحزم معدات التخييم والمنطقة وحجم المجموعة لترتيب تجربة خارجية آمنة ومنظمة.",
      presets: [
        { id: "ubari-camp", titleEn: "Ubari Dunes & Oasis Camp", titleAr: "تخييم كثبان وبحيرات أوباري", descEn: "Guided Sahara bivouac, tents, camp kitchen & 4x4 support", descAr: "تخييم صحراوي مرشد مع الخيام والمطبخ الميداني ودعم 4×4", items: { "desert-exp": 1, "camp-gear": 4, kitchen: 1, "support-4x4": 1 }, mode: "comfort", locations: ["ubari"], addons: ["guides", "satcom"], days: 4, people: 4 },
        { id: "acacus-deep", titleEn: "Acacus & Valley of the Planets", titleAr: "استكشاف أكاكوس ووادي الكواكب", descEn: "Deep Sahara 4x4 expedition with Tuareg guides & stargazing", descAr: "رحلة عمق الصحراء مع مرشدي الطوارق ومراقبة النجوم", items: { "desert-exp": 1, "camp-gear": 4, kitchen: 1, "support-4x4": 2, stargazing: 1 }, mode: "expedition", locations: ["acacus"], addons: ["guides", "satcom", "permits"], days: 6, people: 4 },
        { id: "nafusa-hike", titleEn: "Jebel Nafusa Escarpment Hike", titleAr: "مشي واستكشاف جبل نفوسة", descEn: "Canyon trails, hilltop granaries & mountain camp", descAr: "مسارات الأودية والقصور الجبلية والتخييم في الجبل", items: { hiking: 1, "camp-gear": 6 }, mode: "moderate", locations: ["nafusa"], addons: ["guides", "firstaid"], days: 2, people: 6 },
        { id: "gear-hire", titleEn: "Camping Equipment Hire Only", titleAr: "تأجير معدات التخييم فقط", descEn: "Tents, sleeping kits, camp lighting & outdoor essentials", descAr: "خيام وأكياس نوم وإضاءة ومستلزمات التخييم الأساسية", items: { "camp-gear": 4, "gear-hire": 1 }, mode: "moderate", locations: ["coast"], addons: ["firstaid"], days: 3, people: 4 },
      ],
      itemsLabelEn: "1. Choose outdoor activities & gear kits",
      itemsLabelAr: "1. اختر الأنشطة الخارجية وحزم المعدات",
      quantifiable: true,
      items: [
        { id: "desert-exp", cardIdx: 1, tagEn: "SAHARA", tagAr: "الصحراء", nameEn: "Guided Sahara Expedition", nameAr: "رحلة صحراوية بإشراف مرشدين", descEn: "Multi-day dune & plateau exploration led by experienced desert operators.", descAr: "استكشاف الكثبان والهضاب الصحراوية مع مشغلين ومرشدين ذوي خبرة.", metaEn: "Expedition lead", metaAr: "فريق إرشاد" },
        { id: "camp-gear", cardIdx: 0, tagEn: "CAMPING", tagAr: "تخييم", nameEn: "Individual Tent & Sleeping Kit", nameAr: "طقم خيمة ونوم فردي", descEn: "Desert-rated tent, mattress, sleeping bag & camp lantern per person.", descAr: "خيمة مقاومة للصحراء وفرشة وكيس نوم ومصباح لكل مشارك.", metaEn: "Kits / tents", metaAr: "أطقم / خيام" },
        { id: "kitchen", cardIdx: 0, tagEn: "FIELD CAMP", tagAr: "مطبخ ميداني", nameEn: "Full Camp Kitchen & Dining Setup", nameAr: "تجهيز مطبخ ومجلس تخييم متكامل", descEn: "Shade canopy, seating, cookware & freshly prepared field meals.", descAr: "مظلة وجلسات مريحة وأدوات طهي ووجبات طازجة في الموقع.", metaEn: "Camp setups", metaAr: "تجهيز مخيم" },
        { id: "hiking", cardIdx: 2, tagEn: "TRAILS", tagAr: "مشي جبلي", nameEn: "Guided Mountain / Canyon Hiking", nameAr: "المشي الجبلي واستكشاف المسارات", descEn: "Curated walking routes in Jebel Nafusa, Jebel Akhdar & Wadi al-Kuf.", descAr: "مسارات مشي مختارة في جبل نفوسة والجبل الأخضر ووادي الكوف.", metaEn: "Trail programme", metaAr: "برنامج مسارات" },
        { id: "support-4x4", cardIdx: 3, tagEn: "OVERLAND", tagAr: "دعم 4×4", nameEn: "4×4 Overland Support & Recovery", nameAr: "مركبة دعم 4×4 ومعدات إنقاذ", descEn: "Dedicated off-road support vehicle carrying water, fuel & camp gear.", descAr: "مركبة دعم مخصصة لحمل المياه والوقود ومعدات المخيم والإنقاذ.", metaEn: "Vehicles", metaAr: "مركبات" },
        { id: "stargazing", cardIdx: 4, tagEn: "EXPERIENCE", tagAr: "تجارب خاصة", nameEn: "Stargazing & Group Outdoor Programme", nameAr: "مراقبة النجوم وبرامج المجموعات", descEn: "Night-sky sessions, photography camps & institutional team retreats.", descAr: "جلسات رصد النجوم ومخيمات التصوير وبرامج الفرق والمدارس.", metaEn: "Sessions", metaAr: "جلسات" },
        { id: "gear-hire", cardIdx: 5, tagEn: "HIRE", tagAr: "تأجير", nameEn: "Custom Outdoor Equipment Rental", nameAr: "تأجير معدات خارجية مخصصة", descEn: "Request specific portable power, coolers, shelters & trail gear.", descAr: "طلب مولدات محمولة وبرادات ومظلات ومعدات مسارات حسب التوفر.", metaEn: "Packages", metaAr: "حزم" },
      ],
      modeLabelEn: "2. Comfort & adventure level",
      modeLabelAr: "2. مستوى المغامرة والراحة",
      modes: [
        { id: "comfort", en: "Comfort Camp", ar: "مخيم مريح" },
        { id: "moderate", en: "Active Trail / Desert", ar: "نشاط متوسط" },
        { id: "expedition", en: "Deep Sahara Expedition", ar: "بعثة صحراوية عميقة" },
      ],
      defaultMode: "comfort",
      locationsLabelEn: "Target terrain / region",
      locationsLabelAr: "المنطقة المستهدفة",
      locations: [
        { id: "ubari", en: "Ubari Sand Sea & Lakes", ar: "بحر رمال وبحيرات أوباري" },
        { id: "acacus", en: "Acacus & Valley of the Planets", ar: "أكاكوس ووادي الكواكب" },
        { id: "waw", en: "Waw an Namus Volcano", ar: "فوهة واو الناموس" },
        { id: "nafusa", en: "Jebel Nafusa & Ghadames", ar: "جبل نفوسة وغدامس" },
        { id: "akhdar", en: "Jebel Akhdar & Wadi al-Kuf", ar: "الجبل الأخضر ووادي الكوف" },
        { id: "coast", en: "Mediterranean Coast", ar: "الساحل المتوسطي" },
      ],
      multiLocation: true,
      defaultLocations: ["ubari"],
      daysLabelEn: "Trip / hire days",
      daysLabelAr: "عدد الأيام",
      peopleLabelEn: "Participants",
      peopleLabelAr: "عدد المشاركين",
      addonsLabelEn: "3. Safety & expedition add-ons",
      addonsLabelAr: "3. إضافات السلامة والبعثات",
      addons: [
        { id: "guides", en: "Certified local desert / trail guides", ar: "مرشدون محليون معتمدون" },
        { id: "satcom", en: "Satellite communication & GPS beacon", ar: "اتصال فضائي وجهاز تتبع GPS" },
        { id: "firstaid", en: "Expedition first-aid & safety briefing", ar: "حقيبة إسعافات وإرشادات سلامة" },
        { id: "permits", en: "Desert & protected-area permits", ar: "تصاريح الصحراء والمناطق المحمية" },
      ],
      advise(st) {
        const notes = [];
        if (st.locations.includes("acacus") || st.locations.includes("waw") || st.locations.includes("ubari")) {
          notes.push(tr("Best season for Fezzan & deep Sahara camps is October–April. SABIL arranges regional permits, fuel reserves, and satellite safety comms.", "أفضل موسم لمخيمات فزان والصحراء هو أكتوبر–أبريل. تتولى سبيل التصاريح والوقود والاتصال الفضائي."));
        }
        notes.push(tr("All outdoor operations and gear rentals are confirmed subject to weather, safety assessment, and equipment inventory.", "تُؤكد جميع الأنشطة وتأجير المعدات وفق الأحوال الجوية وتقييم السلامة وتوفر المخزون."));
        return notes;
      },
    },

    media: {
      serviceEn: "Media & Equipment",
      kickerEn: "INTERACTIVE PRODUCTION GEAR & CREW CHECKLIST",
      kickerAr: "قائمة معدات الإنتاج والتصوير التفاعلية",
      titleEn: "Build your production equipment list.",
      titleAr: "أنشئ قائمة معدات ودعم مشروعك الإنتاجي.",
      subEn: "Select camera, cinema, lighting, audio, grip, or aerial packages and set quantities — we will review availability, rates, and required permits.",
      subAr: "اختر حزم الكاميرات والسينما والإضاءة والصوت والتثبيت أو التصوير الجوي وحدد الكميات لمراجعة التوفر والتصاريح.",
      presets: [
        { id: "doc-kit", titleEn: "Documentary Field Kit", titleAr: "حزمة التصوير الوثائقي", descEn: "Cinema camera, zoom lenses, field audio & local fixer support", descAr: "كاميرا سينمائية وعدسات وصوت ميداني ودعم منسق محلي", items: { camera: 1, lenses: 1, audio: 1, grip: 1, fixer: 1 }, mode: "documentary", locations: ["tripoli"], addons: ["permits", "crew-van"], days: 5, people: 4 },
        { id: "commercial", titleEn: "Commercial / Brand Shoot", titleAr: "إنتاج تجاري وإعلاني", descEn: "Dual cinema bodies, prime lenses, lighting & grip package", descAr: "كاميرتان وعدسات برايم وإضاءة ومعدات تثبيت كاملة", items: { camera: 2, lenses: 2, lighting: 2, audio: 1, grip: 2 }, mode: "commercial", locations: ["tripoli"], addons: ["crew-van", "power"], days: 3, people: 8 },
        { id: "event-multicam", titleEn: "Event Multi-Cam Coverage", titleAr: "تغطية فعالية متعددة الكاميرات", descEn: "2 cameras, audio feed, lighting & on-site technical crew", descAr: "كاميرتان وصوت مباشر وإضاءة وفريق تقني في الموقع", items: { camera: 2, lighting: 1, audio: 1, grip: 2 }, mode: "event", locations: ["tripoli"], addons: ["operator"], days: 2, people: 4 },
        { id: "aerial-permit", titleEn: "Aerial & Drone Enquiry", titleAr: "طلب تصوير جوي / طائرة مسيّرة", descEn: "Licensed aerial operator + permissions review & ground support", descAr: "تقييم التصاريح ومشغل مؤهل ودعم ميداني للتصوير الجوي", items: { drone: 1, fixer: 1 }, mode: "documentary", locations: ["nafusa"], addons: ["permits", "operator"], days: 3, people: 3 },
      ],
      itemsLabelEn: "1. Select equipment & production packages",
      itemsLabelAr: "1. اختر فئات المعدات ودعم الإنتاج",
      quantifiable: true,
      items: [
        { id: "camera", cardIdx: 0, tagEn: "CAMERA", tagAr: "كاميرات", nameEn: "Camera / Cinema Body Package", nameAr: "حزمة كاميرا فوتوغرافية / سينمائية", descEn: "Full-frame stills or cinema camera bodies, media cards & batteries.", descAr: "كاميرات احترافية أو سينمائية مع بطاقات الذاكرة والبطاريات.", metaEn: "Bodies", metaAr: "كاميرات" },
        { id: "lenses", cardIdx: 1, tagEn: "OPTICS", tagAr: "عدسات", nameEn: "Prime & Zoom Lens Kit", nameAr: "مجموعة عدسات برايم وزوم", descEn: "Wide, standard & telephoto lenses for interviews, heritage & documentary.", descAr: "عدسات واسعة وقياسية وتيليفوتو للمقابلات والوثائقيات.", metaEn: "Kits", metaAr: "أطقم" },
        { id: "lighting", cardIdx: 2, tagEn: "LIGHTING", tagAr: "إضاءة", nameEn: "LED Lighting, Modifiers & Stands", nameAr: "إضاءة LED وملحقات تشكيل الضوء والحوامل", descEn: "Bi-color LED fixtures, softboxes, C-stands, reflectors & flags.", descAr: "إضاءة LED وسوفت بوكس وحوامل وعواكس للتصوير الداخلي والخارجي.", metaEn: "Sets", metaAr: "أطقم" },
        { id: "audio", cardIdx: 3, tagEn: "AUDIO", tagAr: "صوت", nameEn: "Field Audio, Boom & Lavaliers", nameAr: "تسجيل صوتي وميكروفونات لاسلكية", descEn: "Multi-track field recorder, wireless lavs, shotgun boom & monitoring.", descAr: "مسجل صوت ميداني وميكروفونات لاسلكية وبوم وسماعات مراقبة.", metaEn: "Sets", metaAr: "أطقم" },
        { id: "grip", cardIdx: 2, tagEn: "GRIP", tagAr: "تثبيت", nameEn: "Tripods, Gimbal & Stabilization", nameAr: "حوامل ثلاثية وغيمبال وتثبيت", descEn: "Fluid-head video tripods, motorized gimbals, sliders & rigging.", descAr: "حوامل برأس هيدروليكي ومانع اهتزاز وسلايدر للتصوير السلس.", metaEn: "Units", metaAr: "وحدات" },
        { id: "fixer", cardIdx: 4, tagEn: "SUPPORT", tagAr: "تنسيق", nameEn: "Local Fixer & Location Coordination", nameAr: "منسق إنتاج محلي واستكشاف مواقع", descEn: "On-ground logistics, location scouting, scheduling & local liaison.", descAr: "لوجستيات ميدانية واستكشاف مواقع وتنسيق محلي لفرق الإنتاج.", metaEn: "Coordinators", metaAr: "منسقون" },
        { id: "drone", cardIdx: 5, tagEn: "AERIAL", tagAr: "تصوير جوي", nameEn: "Drone / Aerial Services (Permit-Regulated)", nameAr: "خدمات الطائرات المسيّرة (خاضعة للتصاريح)", descEn: "Considered only with required official permissions, insurance & qualified operator.", descAr: "لا يُنظر فيها إلا عند استيفاء التصاريح الرسمية والتأمين والمشغل المؤهل.", metaEn: "Units", metaAr: "وحدات" },
      ],
      modeLabelEn: "2. Project type",
      modeLabelAr: "2. نوع المشروع الإنتاجي",
      modes: [
        { id: "documentary", en: "Documentary / News", ar: "وثائقي / إخباري" },
        { id: "commercial", en: "Commercial / Brand", ar: "إعلاني / تجاري" },
        { id: "corporate", en: "Corporate / Institutional", ar: "مؤسسي / منظمات" },
        { id: "event", en: "Event / Photography", ar: "فعالية / تصوير فوتوغرافي" },
      ],
      defaultMode: "documentary",
      locationsLabelEn: "Filming locations",
      locationsLabelAr: "مواقع التصوير",
      locations: [
        { id: "tripoli", en: "Tripoli & Western Coast", ar: "طرابلس والساحل الغربي" },
        { id: "leptis", en: "Leptis Magna / Sabratha", ar: "لبدة الكبرى / صبراتة" },
        { id: "nafusa", en: "Jebel Nafusa & Ghadames", ar: "جبل نفوسة وغدامس" },
        { id: "fezzan", en: "Fezzan / Sahara", ar: "فزان / الصحراء" },
        { id: "cyrenaica", en: "Benghazi / Cyrene / East", ar: "بنغازي / قورينا / الشرق" },
      ],
      multiLocation: true,
      defaultLocations: ["tripoli"],
      daysLabelEn: "Shoot days",
      daysLabelAr: "أيام التصوير",
      peopleLabelEn: "Crew size",
      peopleLabelAr: "حجم الفريق",
      addonsLabelEn: "3. Production support add-ons",
      addonsLabelAr: "3. إضافات دعم الإنتاج",
      addons: [
        { id: "permits", en: "Filming & heritage site permit support", ar: "دعم تصاريح التصوير والمواقع" },
        { id: "operator", en: "Camera / technical operator", ar: "مصور أو مشغل فني محلي" },
        { id: "crew-van", en: "Crew 4×4 / gear van (Mobility)", ar: "مركبة فريق ومعدات (التنقل)" },
        { id: "power", en: "Portable field power / batteries", ar: "طاقة محمولة ومولد ميداني" },
      ],
      resolveService(st) {
        const picked = Object.keys(st.items).filter((k) => st.items[k] > 0);
        if (picked.includes("drone") && picked.length <= 2) return "Drone-related enquiry";
        return "Media & Equipment";
      },
      advise(st) {
        const notes = [];
        if (st.items.drone > 0) {
          notes.push(tr("Aerial / drone operations in Libya require formal regulatory permissions, verified insurance, and qualified operators — SABIL reviews compliance before any confirmation.", "تخضع عمليات التصوير الجوي والطائرات المسيّرة في ليبيا للتصاريح الرسمية والتأمين والمشغلين المؤهلين قبل أي تأكيد."));
        }
        if (st.locations.includes("leptis") || st.locations.includes("fezzan")) {
          notes.push(tr("Filming at UNESCO archaeological sites or in southern Libya requires advance filming permits — share your dates early.", "يتطلب التصوير في مواقع التراث العالمي أو الجنوب الليبي تصاريح تصوير مسبقة — يُرجى إرسال المواعيد مبكراً."));
        }
        if (!notes.length) {
          notes.push(tr("Exact equipment models, quantities, deposits, and pickup/delivery terms are confirmed individually per production.", "تُؤكَّد طرازات المعدات والكميات والودائع وترتيبات التسليم لكل مشروع إنتاجي على حدة."));
        }
        return notes;
      },
    },

    business: {
      serviceEn: "Business / Institutional project",
      kickerEn: "MULTI-DIVISION INSTITUTIONAL BRIEF BUILDER",
      kickerAr: "مُصمّم المشاريع المؤسسية متعددة القطاعات",
      titleEn: "Assemble one integrated operational brief.",
      titleAr: "اجمع احتياجات مؤسستك في طلب متكامل واحد.",
      subEn: "Combine Travel, eVisa, Fleet, Hospitality, Media, Events, and Field Support under one SABIL account manager.",
      subAr: "ادمج السفر والتأشيرة والأسطول والضيافة والإعلام والفعاليات والدعم الميداني عبر جهة اتصال موحدة لدى سبيل.",
      presets: [
        { id: "delegation", titleEn: "Visiting Executive Delegation", titleAr: "وفد تنفيذي أو دبلوماسي زائر", descEn: "eVisa, airport VIP, chauffeur fleet, 5-star hotel & protocol", descAr: "التأشيرة واستقبال المطار والأسطول والفندق والبروتوكول", items: { travel: 1, mobility: 1, hospitality: 1 }, mode: "corporate", locations: ["tripoli"], addons: ["account-mgr", "evisa-batch"], days: 5, people: 8 },
        { id: "ngo-mission", titleEn: "NGO / International Field Mission", titleAr: "بعثة ميدانية لمنظمة دولية", descEn: "4x4 fleet, extended stays, regional permits & field logistics", descAr: "أسطول دفع رباعي وإقامة ممتدة وتصاريح ودعم ميداني", items: { mobility: 1, hospitality: 1, outdoor: 1, travel: 1 }, mode: "ngo", locations: ["tripoli", "fezzan"], addons: ["account-mgr", "evisa-batch", "invoicing"], days: 14, people: 10 },
        { id: "univ-research", titleEn: "University / Archaeological Mission", titleAr: "بعثة جامعية أو بحثية", descEn: "Study logistics, site permissions, transport, stays & local liaison", descAr: "تنسيق الأبحاث وتصاريح المواقع والنقل والإقامة والتنسيق المحلي", items: { travel: 1, mobility: 1, hospitality: 1, discovery: 1 }, mode: "university", locations: ["tripoli", "leptis", "cyrenaica"], addons: ["account-mgr", "invoicing"], days: 10, people: 14 },
        { id: "film-crew", titleEn: "International Media Production", titleAr: "فريق إنتاج إعلامي دولي", descEn: "Filming permits, gear, fixers, 4x4 crew vans & hotel blocks", descAr: "تصاريح التصوير والمعدات والمنسقون ومركبات الفريق والفنادق", items: { media: 1, mobility: 1, hospitality: 1, travel: 1 }, mode: "media-co", locations: ["tripoli", "nafusa", "fezzan"], addons: ["account-mgr", "evisa-batch"], days: 8, people: 12 },
      ],
      itemsLabelEn: "1. Select required SABIL divisions",
      itemsLabelAr: "1. اختر قطاعات سبيل المطلوبة للمشروع",
      quantifiable: false,
      items: [
        { id: "travel", cardIdx: 0, tagEn: "01 / TRAVEL", tagAr: "01 / السفر", nameEn: "Travel & Libya eVisa Sponsorship", nameAr: "السفر وكفالة التأشيرة الإلكترونية", descEn: "In-country itineraries, flights, airport assist & authorized eVisa sponsorship.", descAr: "مسارات داخلية وحجوزات واستقبال مطار وكفالة التأشيرة المرخصة.", metaEn: "Authorized sponsor", metaAr: "كفالة مرخصة" },
        { id: "mobility", cardIdx: 1, tagEn: "02 / MOBILITY", tagAr: "02 / التنقل", nameEn: "Fleet, 4×4s & Chauffeur Ops", nameAr: "الأسطول والدفع الرباعي والسائقون", descEn: "Executive sedans, desert 4×4s, minibuses & long-term project vehicles.", descAr: "سيارات تنفيذية ودفع رباعي وحافلات وعقود نقل طويلة الأجل.", metaEn: "Nationwide", metaAr: "على مستوى البلاد" },
        { id: "hospitality", cardIdx: 2, tagEn: "03 / HOSPITALITY", tagAr: "03 / الضيافة", nameEn: "Hotel Blocks & Extended Stays", nameAr: "الفنادق والإقامات الممتدة", descEn: "Vetted hotels, serviced residences & multi-city group room blocks.", descAr: "فنادق معتمدة وشقق مخدّمة وحجوزات جماعية في عدة مدن.", metaEn: "Short & long term", metaAr: "قصيرة وممتدة" },
        { id: "media", cardIdx: 3, tagEn: "04 / MEDIA", tagAr: "04 / الإعلام", nameEn: "Media Equipment, Fixers & Permits", nameAr: "معدات الإنتاج والمنسقون والتصاريح", descEn: "Camera/AV gear, local fixers, production vehicles & permit coordination.", descAr: "معدات تصوير وصوت ومنسقون محليون وتنسيق التصاريح.", metaEn: "Full production", metaAr: "دعم إنتاجي" },
        { id: "events", cardIdx: 4, tagEn: "05 / EVENTS", tagAr: "05 / الفعاليات", nameEn: "Conferences, Retreats & Official Events", nameAr: "المؤتمرات والملتقيات والفعاليات الرسمية", descEn: "Venues, AV stage, catering, protocol & bilingual event operations.", descAr: "القاعات والصوتيات والضيافة والبروتوكول وإدارة الفعالية.", metaEn: "Turnkey delivery", metaAr: "تنفيذ متكامل" },
        { id: "outdoor", cardIdx: 5, tagEn: "06 / OUTDOOR", tagAr: "06 / الميدان", nameEn: "Remote Field & Desert Logistics", nameAr: "الدعم الميداني والبعثات الصحراوية", descEn: "Field camps, overland support, desert safety & remote site operations.", descAr: "مخيمات ميدانية ودعم بري ولوجستيات المواقع البعيدة.", metaEn: "Remote ready", metaAr: "جاهزية ميدانية" },
        { id: "discovery", cardIdx: 5, tagEn: "07 / DISCOVERY", tagAr: "07 / الاستكشاف", nameEn: "Institutional Study & Cultural Programmes", nameAr: "برامج دراسية وثقافية للمؤسسات", descEn: "Curated heritage visits, expert talks & stakeholder cultural days.", descAr: "زيارات تراثية متخصصة ومحاضرات وبرامج ثقافية للوفود.", metaEn: "Bespoke curation", metaAr: "تصميم مخصص" },
      ],
      modeLabelEn: "2. Organisation type",
      modeLabelAr: "2. نوع الجهة أو المؤسسة",
      modes: [
        { id: "corporate", en: "Private Company", ar: "شركة خاصة" },
        { id: "ngo", en: "NGO / International Org", ar: "منظمة دولية / غير حكومية" },
        { id: "university", en: "University / Research", ar: "جامعة / مركز أبحاث" },
        { id: "media-co", en: "Media / Production", ar: "شركة إعلام وإنتاج" },
        { id: "public", en: "Public / Diplomatic", ar: "جهة حكومية / دبلوماسية" },
      ],
      defaultMode: "corporate",
      locationsLabelEn: "Operating regions",
      locationsLabelAr: "مناطق التشغيل",
      locations: [
        { id: "tripoli", en: "Tripoli & West Coast", ar: "طرابلس والساحل الغربي" },
        { id: "nafusa", en: "Jebel Nafusa & Ghadames", ar: "جبل نفوسة وغدامس" },
        { id: "fezzan", en: "Fezzan / Southern Libya", ar: "فزان / الجنوب الليبي" },
        { id: "cyrenaica", en: "Benghazi & Eastern Libya", ar: "بنغازي والشرق الليبي" },
        { id: "leptis", en: "Heritage Sites (Leptis/Cyrene)", ar: "المواقع التراثية (لبدة/قورينا)" },
      ],
      multiLocation: true,
      defaultLocations: ["tripoli"],
      daysLabelEn: "Project duration (days)",
      daysLabelAr: "مدة المشروع (أيام)",
      peopleLabelEn: "Team / delegation size",
      peopleLabelAr: "حجم الفريق / الوفد",
      addonsLabelEn: "3. Institutional coordination options",
      addonsLabelAr: "3. خيارات التنسيق المؤسسي",
      addons: [
        { id: "account-mgr", en: "Dedicated single-point project lead", ar: "مدير مشروع مخصص كنقطة اتصال واحدة" },
        { id: "evisa-batch", en: "Group Libya eVisa sponsorship batch", ar: "كفالة تأشيرات إلكترونية جماعية" },
        { id: "invoicing", en: "Consolidated corporate quotation & invoice", ar: "عرض سعر وفاتورة مؤسسية موحدة" },
        { id: "sla", en: "Ongoing / multi-month retainer discussion", ar: "مناقشة اتفاقية تشغيل طويلة الأجل" },
      ],
      advise(st) {
        const count = Object.keys(st.items).filter((k) => st.items[k] > 0).length;
        const notes = [];
        if (count >= 3) {
          notes.push(tr(`Your brief connects ${count} SABIL divisions — we will assign one dedicated coordinator and issue a unified quotation.`, `يربط طلبك ${count} قطاعات من سبيل — سنعيّن منسقاً واحداً ونصدر عرض سعر موحداً لمشروعك.`));
        } else {
          notes.push(tr("Select any combination of SABIL divisions above to consolidate logistics under one contract.", "اختر أي مجموعة من قطاعات سبيل أعلاه لتوحيد اللوجستيات ضمن عقد وتنسيق واحد."));
        }
        return notes;
      },
    },
  };

  const cfg = CONFIGS[divKey];
  if (!cfg) return;

  const state = {
    presetId: null,
    items: { [cfg.items[0].id]: 1 },
    mode: cfg.defaultMode,
    locations: [...cfg.defaultLocations],
    addons: [],
    days: 3,
    people: 4,
    startDate: "",
    orgName: "",
    notes: "",
    name: "",
    contact: "",
    submitting: false,
    submittedRef: "",
    error: "",
  };

  // Prefill from My SABIL customer profile if already signed in
  function prefillFromCustomer() {
    try {
      const u = window.SabilAuth?.getUser?.();
      if (u && u.id) {
        if (!state.name && u.fullName) state.name = u.fullName;
        if (!state.contact && u.email) state.contact = u.email;
      }
      const nameEl = document.getElementById("accountName");
      const emailEl = document.getElementById("accountEmail");
      if (!state.name && nameEl && nameEl.textContent.trim()) state.name = nameEl.textContent.trim();
      if (!state.contact && emailEl && emailEl.textContent.trim()) state.contact = emailEl.textContent.trim();
    } catch {}
  }

  function applyPreset(preset) {
    state.presetId = preset.id;
    state.items = { ...preset.items };
    if (preset.mode) state.mode = preset.mode;
    if (preset.locations) state.locations = [...preset.locations];
    if (preset.addons) state.addons = [...preset.addons];
    if (preset.days) state.days = preset.days;
    if (preset.people) state.people = preset.people;
    state.submittedRef = "";
    state.error = "";
    render();
  }

  function toggleItem(id) {
    state.presetId = null;
    if (state.items[id] > 0) delete state.items[id];
    else state.items[id] = 1;
    state.submittedRef = "";
    render();
  }

  function stepItem(id, delta) {
    state.presetId = null;
    const next = (state.items[id] || 0) + delta;
    if (next <= 0) delete state.items[id];
    else state.items[id] = Math.min(50, next);
    state.submittedRef = "";
    render();
  }

  function toggleLocation(id) {
    if (cfg.multiLocation) {
      const idx = state.locations.indexOf(id);
      if (idx >= 0) {
        if (state.locations.length > 1) state.locations.splice(idx, 1);
      } else {
        state.locations.push(id);
      }
    } else {
      state.locations = [id];
    }
    render();
  }

  function toggleAddon(id) {
    const idx = state.addons.indexOf(id);
    if (idx >= 0) state.addons.splice(idx, 1);
    else state.addons.push(id);
    render();
  }

  function selectedItemsList() {
    return cfg.items.filter((it) => state.items[it.id] > 0).map((it) => ({ ...it, qty: state.items[it.id] }));
  }

  function buildBriefText() {
    const picked = selectedItemsList();
    const modeObj = cfg.modes.find((m) => m.id === state.mode);
    const locs = cfg.locations.filter((l) => state.locations.includes(l.id));
    const adds = cfg.addons.filter((a) => state.addons.includes(a.id));

    const lines = [];
    lines.push(`[SABIL ${divKey.toUpperCase()} INTERACTIVE BRIEF]`);
    if (state.orgName.trim()) lines.push(`Organisation: ${state.orgName.trim()}`);
    lines.push(
      `Selected items: ${
        picked.length
          ? picked.map((p) => (cfg.quantifiable ? `${p.qty}x ${p.nameEn}` : p.nameEn)).join(", ")
          : "None selected (general consultation)"
      }`
    );
    if (modeObj) lines.push(`${cfg.modeLabelEn.replace(/^\d+\.\s*/, "")}: ${modeObj.en}`);
    if (locs.length) lines.push(`Locations: ${locs.map((l) => l.en).join(", ")}`);
    lines.push(`${cfg.daysLabelEn}: ${state.days} | ${cfg.peopleLabelEn}: ${state.people}`);
    if (state.startDate) lines.push(`Target start date: ${state.startDate}`);
    if (adds.length) lines.push(`Connected add-ons: ${adds.map((a) => a.en).join(", ")}`);
    if (state.notes.trim()) lines.push(`Additional notes: ${state.notes.trim()}`);
    return lines.join("\n");
  }

  async function submitBrief(e) {
    e.preventDefault();
    if (state.submitting) return;
    if (window.SabilAuth && !window.SabilAuth.requireSignIn()) return;
    const picked = selectedItemsList();
    if (!picked.length) {
      state.error = tr("Please select at least one option above before submitting.", "يرجى اختيار خدمة أو عنصر واحد على الأقل قبل الإرسال.");
      render();
      return;
    }
    if (!state.name.trim() || !state.contact.trim()) {
      state.error = tr("Please enter your name and email or phone number.", "يرجى إدخال الاسم والبريد الإلكتروني أو رقم الهاتف.");
      render();
      return;
    }
    const tsKey = `division-studio-${divKey}`;
    const tsToken = window.SabilTurnstile ? window.SabilTurnstile.get(tsKey).getToken() : "";
    if (!tsToken) {
      const msg = window.SabilTurnstile
        ? window.SabilTurnstile.promptMessage()
        : tr("Please complete the security check before submitting.", "يرجى إتمام التحقق الأمني قبل الإرسال.");
      const formEl = document.getElementById("dsSubmitForm");
      let errEl = formEl?.querySelector(".ds-error");
      if (!errEl && formEl) {
        errEl = document.createElement("div");
        errEl.className = "ds-error";
        const btnEl = formEl.querySelector('button[type="submit"]');
        if (btnEl) formEl.insertBefore(errEl, btnEl);
        else formEl.appendChild(errEl);
      }
      if (errEl) errEl.textContent = msg;
      return;
    }
    state.submitting = true;
    state.error = "";
    render();

    const serviceVal = cfg.resolveService ? cfg.resolveService(state) : cfg.serviceEn;
    const contactVal = state.contact.trim();
    const payload = {
      name: state.name.trim(),
      division: divKey,
      service: serviceVal,
      message: buildBriefText(),
      language: isAr() ? "ar" : "en",
      sourcePage: window.location.pathname,
      "cf-turnstile-response": tsToken,
    };
    if (contactVal.includes("@")) payload.email = contactVal;
    else if (contactVal) payload.phone = contactVal;

    try {
      const res = await fetch(`${API_BASE}/api/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        window.SabilAuth?.open("register");
        throw new Error(data.error || tr("Please sign in or create a My SABIL account to submit.", "يرجى تسجيل الدخول أو إنشاء حساب في سبيل لإرسال الطلب."));
      }
      if (!res.ok) throw new Error(data.error || tr("Submission failed. Please try again.", "تعذر إرسال الطلب، يرجى المحاولة مرة أخرى."));
      state.submittedRef = data.reference || data.enquiryId || "SBL-ENQ";
      state.error = "";
      const toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = tr(`Brief submitted (${state.submittedRef})`, `تم إرسال الطلب (${state.submittedRef})`);
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 3600);
      }
    } catch (err) {
      state.error = err.message || tr("Could not reach SABIL API. Please try again.", "تعذر الاتصال بالخادم، يرجى المحاولة مجدداً.");
    } finally {
      window.SabilTurnstile?.get(tsKey).reset();
      state.submitting = false;
      render();
    }
  }

  function render() {
    prefillFromCustomer();
    const picked = selectedItemsList();
    const totalUnits = picked.reduce((s, x) => s + x.qty, 0);
    const modeObj = cfg.modes.find((m) => m.id === state.mode);
    const locs = cfg.locations.filter((l) => state.locations.includes(l.id));
    const advisory = cfg.advise(state);
    const arCount = window.sabilArCount || ((n, o, t, f) => `${n} ${f}`);

    root.innerHTML = `
      <section class="ds-section" id="studio">
        <div class="section-wrap">
          <div class="ds-head">
            <div>
              <div class="section-kicker">${esc(tr(cfg.kickerEn, cfg.kickerAr))}</div>
              <h2>${esc(tr(cfg.titleEn, cfg.titleAr))}</h2>
              <p>${esc(tr(cfg.subEn, cfg.subAr))}</p>
            </div>
            <div class="ds-head-badge">
              <span>${tr("LIVE REQUEST BUILDER", "مخطّط الطلب المباشر")}</span>
              <strong>${tr(`${picked.length} selected`, arCount(picked.length, "عنصر واحد مختار", "عنصران مختاران", "عناصر مختارة", "عنصراً مختاراً"))}</strong>
            </div>
          </div>

          <div class="ds-presets">
            ${cfg.presets
              .map(
                (p) => {
                  const showP = !!window.SabilAuth?.isSignedIn?.() && (p.priceEn || p.priceAr);
                  const pLabel = showP ? ` (${tr(p.priceEn || p.priceAr, p.priceAr || p.priceEn)})` : "";
                  return `<button class="ds-preset ${state.presetId === p.id ? "active" : ""}" data-preset="${esc(p.id)}" type="button">
                  <strong>${esc(tr(p.titleEn, p.titleAr) + pLabel)}</strong>
                  <span>${esc(tr(p.descEn, p.descAr))}</span>
                </button>`;
                }
              )
              .join("")}
          </div>

          <div class="ds-layout">
            <div class="ds-config-col">
              <div class="ds-panel">
                <div class="ds-panel-title">${esc(tr(cfg.itemsLabelEn, cfg.itemsLabelAr))}</div>
                <div class="ds-items-grid">
                  ${cfg.items
                    .map((it) => {
                      const qty = state.items[it.id] || 0;
                      const active = qty > 0;
                      const showP = !!window.SabilAuth?.isSignedIn?.() && (it.priceEn || it.priceAr);
                      const pTxt = showP ? tr(it.priceEn || it.priceAr, it.priceAr || it.priceEn) : "";
                      const tagTxt = pTxt ? `${tr(it.tagEn, it.tagAr)} · ${pTxt.toUpperCase()}` : tr(it.tagEn, it.tagAr);
                      const metaTxt = pTxt ? `${tr(it.metaEn, it.metaAr)} · ${pTxt}` : tr(it.metaEn, it.metaAr);
                      return `<div class="ds-item-card ${active ? "active" : ""}">
                        <button class="ds-item-toggle" data-toggle-item="${esc(it.id)}" type="button">
                          <div class="ds-item-top">
                            <span class="ds-item-tag">${esc(tagTxt)}</span>
                            <span class="ds-check">${active ? "✓" : "+"}</span>
                          </div>
                          <h4>${esc(tr(it.nameEn, it.nameAr))}</h4>
                          <p>${esc(tr(it.descEn, it.descAr))}</p>
                          <small>${esc(metaTxt)}</small>
                        </button>
                        ${
                          cfg.quantifiable && active
                            ? `<div class="ds-qty-bar">
                                <span>${tr("Quantity", "الكمية")}</span>
                                <div class="tb-day-stepper">
                                  <button data-step="${esc(it.id)}" data-delta="-1" type="button" aria-label="Decrease">−</button>
                                  <span>${qty}</span>
                                  <button data-step="${esc(it.id)}" data-delta="1" type="button" aria-label="Increase">+</button>
                                </div>
                              </div>`
                            : ""
                        }
                      </div>`;
                    })
                    .join("")}
                </div>
              </div>

              <div class="ds-panel">
                <div class="ds-panel-title">${esc(tr(cfg.modeLabelEn, cfg.modeLabelAr))}</div>
                <div class="ds-pill-row">
                  ${cfg.modes
                    .map(
                      (m) =>
                        `<button class="dest-chip ${state.mode === m.id ? "active" : ""}" data-mode="${esc(m.id)}" type="button">${esc(
                          tr(m.en, m.ar)
                        )}</button>`
                    )
                    .join("")}
                </div>

                <div class="ds-sub-label">${esc(tr(cfg.locationsLabelEn, cfg.locationsLabelAr))}</div>
                <div class="ds-pill-row">
                  ${cfg.locations
                    .map(
                      (l) =>
                        `<button class="dest-chip ${state.locations.includes(l.id) ? "active" : ""}" data-loc="${esc(l.id)}" type="button">${esc(
                          tr(l.en, l.ar)
                        )}</button>`
                    )
                    .join("")}
                </div>

                <div class="ds-specs-grid">
                  <label>
                    <span>${esc(tr(cfg.daysLabelEn, cfg.daysLabelAr))}</span>
                    <input id="dsDays" min="1" max="365" type="number" value="${state.days}"/>
                  </label>
                  <label>
                    <span>${esc(tr(cfg.peopleLabelEn, cfg.peopleLabelAr))}</span>
                    <input id="dsPeople" min="1" max="2000" type="number" value="${state.people}"/>
                  </label>
                  <label>
                    <span>${tr("Target start date", "التاريخ المقترح للبدء")}</span>
                    <input id="dsDate" type="date" value="${esc(state.startDate)}"/>
                  </label>
                </div>
              </div>

              <div class="ds-panel">
                <div class="ds-panel-title">${esc(tr(cfg.addonsLabelEn, cfg.addonsLabelAr))}</div>
                <div class="ds-addons-grid">
                  ${cfg.addons
                    .map((a) => {
                      const on = state.addons.includes(a.id);
                      return `<button class="ds-addon-chip ${on ? "active" : ""}" data-addon="${esc(a.id)}" type="button">
                        <span>${on ? "✓" : "+"}</span> ${esc(tr(a.en, a.ar))}
                      </button>`;
                    })
                    .join("")}
                </div>
              </div>
            </div>

            <aside class="ds-summary-col">
              <div class="tb-summary-card">
                <div class="section-kicker">${tr("YOUR LIVE BRIEF", "ملخص طلبك المباشر")}</div>
                <div class="tb-metrics">
                  <div><strong>${cfg.quantifiable ? totalUnits : picked.length}</strong><span>${cfg.quantifiable ? tr("Units", "وحدات") : tr("Modules", "خدمات")}</span></div>
                  <div><strong>${state.days}</strong><span>${tr("Days", "أيام")}</span></div>
                  <div><strong>${state.people}</strong><span>${tr("People", "أشخاص")}</span></div>
                </div>

                <div class="tb-advisor">
                  ${advisory.map((n) => `<p>${esc(n)}</p>`).join("")}
                </div>

                <div class="ds-summary-list">
                  ${
                    picked.length
                      ? picked
                          .map(
                            (p) => `<div class="ds-summary-row">
                              <div>
                                <strong>${cfg.quantifiable ? `${p.qty}× ` : ""}${esc(tr(p.nameEn, p.nameAr))}</strong>
                                <small>${esc(tr(p.tagEn, p.tagAr))}</small>
                              </div>
                              <button class="tb-icon-btn tb-remove-btn" data-remove-item="${esc(p.id)}" type="button" aria-label="Remove">×</button>
                            </div>`
                          )
                          .join("")
                      : `<div class="tb-stops-empty">${tr("Tap any item on the left to start building your brief.", "اضغط على أي خدمة لإضافتها إلى ملخص طلبك.")}</div>`
                  }
                </div>

                <div class="ds-meta-summary">
                  <div><span>${tr("Option", "النمط")}:</span> <strong>${esc(modeObj ? tr(modeObj.en, modeObj.ar) : "")}</strong></div>
                  <div><span>${tr("Location", "الموقع")}:</span> <strong>${esc(locs.map((l) => tr(l.en, l.ar)).join(" · "))}</strong></div>
                </div>

                ${
                  state.submittedRef
                    ? `<div class="ds-success-box">
                        <strong>${tr("Brief received!", "تم استلام طلبك بنجاح!")}</strong>
                        <p>${tr("Reference", "الرقم المرجعي")}: <code>${esc(state.submittedRef)}</code></p>
                        <p>${tr("Our team will review availability and reply with a tailored proposal. If you entered an email, a confirmation copy is on its way.", "سيراجع فريقنا التوفر ويوافيك بعرض مخصص، وإذا أدخلت بريدك الإلكتروني فقد أرسلنا لك رسالة تأكيد.")}</p>
                        <button class="button button-small button-dark" id="dsNewBrief" type="button">${tr("Build another brief", "إرسال طلب آخر")}</button>
                      </div>`
                    : `<form class="tb-submit-box" id="dsSubmitForm">
                        <h4>${tr("Send this brief to SABIL", "أرسل هذا الطلب إلى سبيل")}</h4>
                        <div class="sabil-auth-gate-slot" id="dsAuthGate"></div>
                        <div class="ds-form-fields">
                          ${
                            divKey === "business"
                              ? `<label>${tr("Organisation / Institution", "اسم الجهة أو المؤسسة")}<input id="dsOrg" placeholder="${tr("Company, NGO, university…", "شركة، منظمة، جامعة…")}" value="${esc(state.orgName)}"/></label>`
                              : ""
                          }
                          <label>${tr("Your name *", "الاسم الكامل *")}<input id="dsName" required placeholder="${tr("Full name", "الاسم الكامل")}" value="${esc(state.name)}"/></label>
                          <label>${tr("Email or phone *", "البريد الإلكتروني أو الهاتف *")}<input id="dsContact" required placeholder="${tr("Email for confirmation or WhatsApp", "البريد الإلكتروني أو واتساب")}" value="${esc(state.contact)}"/></label>
                          <label>${tr("Notes / special requirements", "ملاحظات أو متطلبات إضافية")}<textarea id="dsNotes" rows="2" placeholder="${tr("Specific flights, brands, schedule or goals…", "تفاصيل إضافية، مواعيد، أهداف…")}">${esc(state.notes)}</textarea></label>
                        </div>
                        <div class="sabil-turnstile-slot" id="dsTurnstileSlot"></div>
                        ${state.error ? `<div class="ds-error">${esc(state.error)}</div>` : ""}
                        <button class="button button-bronze" ${state.submitting ? "disabled" : ""} type="submit">
                          ${state.submitting ? tr("Sending brief…", "جارٍ الإرسال…") : tr("Request tailored quote →", "اطلب عرض سعر مخصص ←")}
                        </button>
                      </form>`
                }
              </div>
            </aside>
          </div>
        </div>
      </section>
    `;

    // Bind events
    root.querySelectorAll("[data-preset]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = cfg.presets.find((x) => x.id === b.dataset.preset);
        if (p) applyPreset(p);
      })
    );
    root.querySelectorAll("[data-toggle-item]").forEach((b) =>
      b.addEventListener("click", () => toggleItem(b.dataset.toggleItem))
    );
    root.querySelectorAll("[data-step]").forEach((b) =>
      b.addEventListener("click", () => stepItem(b.dataset.step, Number(b.dataset.delta)))
    );
    root.querySelectorAll("[data-remove-item]").forEach((b) =>
      b.addEventListener("click", () => toggleItem(b.dataset.removeItem))
    );
    root.querySelectorAll("[data-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        state.mode = b.dataset.mode;
        render();
      })
    );
    root.querySelectorAll("[data-loc]").forEach((b) =>
      b.addEventListener("click", () => toggleLocation(b.dataset.loc))
    );
    root.querySelectorAll("[data-addon]").forEach((b) =>
      b.addEventListener("click", () => toggleAddon(b.dataset.addon))
    );

    const daysEl = document.getElementById("dsDays");
    if (daysEl) {
      daysEl.addEventListener("change", () => {
        state.days = Math.max(1, Math.min(365, parseInt(daysEl.value, 10) || 1));
        render();
      });
    }
    const peopleEl = document.getElementById("dsPeople");
    if (peopleEl) {
      peopleEl.addEventListener("change", () => {
        state.people = Math.max(1, Math.min(2000, parseInt(peopleEl.value, 10) || 1));
        render();
      });
    }
    const dateEl = document.getElementById("dsDate");
    if (dateEl) dateEl.addEventListener("change", () => (state.startDate = dateEl.value));
    const orgEl = document.getElementById("dsOrg");
    if (orgEl) orgEl.addEventListener("input", () => (state.orgName = orgEl.value));
    const nameEl = document.getElementById("dsName");
    if (nameEl) nameEl.addEventListener("input", () => (state.name = nameEl.value));
    const contactEl = document.getElementById("dsContact");
    if (contactEl) contactEl.addEventListener("input", () => (state.contact = contactEl.value));
    const notesEl = document.getElementById("dsNotes");
    if (notesEl) notesEl.addEventListener("input", () => (state.notes = notesEl.value));

    const form = document.getElementById("dsSubmitForm");
    if (form) form.addEventListener("submit", submitBrief);

    const dsAuthSlot = document.getElementById("dsAuthGate");
    if (dsAuthSlot && window.SabilAuth) window.SabilAuth.renderGate(dsAuthSlot);

    const dsTsSlot = document.getElementById("dsTurnstileSlot");
    if (dsTsSlot && window.SabilTurnstile && !state.submitting) {
      window.SabilTurnstile.mount(`division-studio-${divKey}`, dsTsSlot, "division_enquiry", { delayMs: 250 });
    }

    const newBtn = document.getElementById("dsNewBrief");
    if (newBtn) {
      newBtn.addEventListener("click", () => {
        state.submittedRef = "";
        render();
      });
    }
  }

  // Make the existing 6 overview cards on the page clickable so tapping one selects its module & scrolls to the studio!
  function bindOverviewCards() {
    const cards = document.querySelectorAll(".mobility-grid article, .hospitality-grid article, .media-grid article, .detail-grid article");
    cards.forEach((card, idx) => {
      const match = cfg.items.find((it) => it.cardIdx === idx) || cfg.items[idx % cfg.items.length];
      if (!match) return;
      card.classList.add("ds-overview-clickable");
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      const activate = () => {
        if (!state.items[match.id]) state.items[match.id] = 1;
        state.submittedRef = "";
        render();
        document.getElementById("studio")?.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      card.addEventListener("click", activate);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
    document.querySelectorAll("[data-ds-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = cfg.presets.find((x) => x.id === btn.dataset.dsPreset);
        if (p) {
          state.submittedRef = "";
          applyPreset(p);
          document.getElementById("studio")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function syncSignedInPagePrices() {
    const signedIn = !!window.SabilAuth?.isSignedIn?.();
    const ar = isAr();
    document.querySelectorAll("[data-signed-in-only]").forEach((el) => {
      el.hidden = !signedIn;
    });
    document.querySelectorAll("[data-signed-in-en]").forEach((el) => {
      if (signedIn) {
        el.textContent = ar ? (el.dataset.signedInAr || el.dataset.signedInEn) : el.dataset.signedInEn;
      } else {
        el.textContent = ar ? (el.dataset.ar || el.dataset.en || "") : (el.dataset.en || "");
      }
    });
  }

  let lastDsSignedIn = !!window.SabilAuth?.isSignedIn?.();
  window.addEventListener("sabil:auth-changed", () => {
    prefillFromCustomer();
    syncSignedInPagePrices();
    const nowSignedIn = !!window.SabilAuth?.isSignedIn?.();
    if (nowSignedIn !== lastDsSignedIn) {
      lastDsSignedIn = nowSignedIn;
      render();
      return;
    }
    const nEl = document.getElementById("dsName");
    const cEl = document.getElementById("dsContact");
    if (nEl && !nEl.value && state.name) nEl.value = state.name;
    if (cEl && !cEl.value && state.contact) cEl.value = state.contact;
  });
  window.addEventListener("sabil:lang-changed", () => {
    syncSignedInPagePrices();
    render();
  });
  bindOverviewCards();
  syncSignedInPagePrices();
  render();
})();
