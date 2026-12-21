/* SABIL Libya Sites & Destinations Catalog (shared by Destinations directory & Tour Builder) */
window.SABIL_LIBYA_REGIONS = [
  {
    id: "tripolitania",
    name_en: "Tripolitania & West Coast",
    name_ar: "طرابلس والساحل الغربي",
    summary_en: "Tripoli's Ottoman medina and two monumental UNESCO Roman coastal cities within easy reach of Mitiga Airport.",
    summary_ar: "مدينة طرابلس القديمة ومدينتان رومانيتان مدرجتان على قائمة اليونسكو على ساحل المتوسط قرب مطار معيتيقة.",
    gateway_en: "Tripoli (MJI)",
    gateway_ar: "طرابلس (MJI)",
  },
  {
    id: "nafusa",
    name_en: "Jebel Nafusa & Western Desert",
    name_ar: "جبل نفوسة والصحراء الغربية",
    summary_en: "Amazigh hilltop granaries, dramatic canyon villages, and the UNESCO whitewashed oasis of Ghadames.",
    summary_ar: "قصور تخزين أمازيغية حصينة وقرى جبلية عريقة وواحة غدامس القديمة المدرجة في اليونسكو.",
    gateway_en: "Tripoli (MJI) overland",
    gateway_ar: "براً من طرابلس (MJI)",
  },
  {
    id: "fezzan",
    name_en: "Fezzan & The Libyan Sahara",
    name_ar: "فزان والصحراء الليبية",
    summary_en: "Golden Ubari sand-sea lakes, UNESCO Acacus prehistoric rock art, Tuareg heritage in Ghat, and the volcanic caldera of Waw an Namus.",
    summary_ar: "بحيرات بحر رمال أوباري، فنون صخرية في جبال أكاكوس، تراث الطوارق في غات، وفوهة واو الناموس البركانية.",
    gateway_en: "Sebha / Ghat (flight or 4x4)",
    gateway_ar: "سبها / غات (طيران داخلي أو دفع رباعي)",
  },
  {
    id: "cyrenaica",
    name_en: "Cyrenaica & Eastern Libya",
    name_ar: "برقة وشرق ليبيا",
    summary_en: "Hellenic temples in the cool Green Mountain hills, sunken coastal harbors, Byzantine mosaics, and eastern Mediterranean history.",
    summary_ar: "معابد إغريقية في مرتفعات الجبل الأخضر، موانئ أثرية غارقة، فسيفساء بيزنطية، وتاريخ شرق المتوسط.",
    gateway_en: "Benghazi (BEN)",
    gateway_ar: "بنغازي (BEN)",
  },
];

window.SABIL_LIBYA_SITES = [
  /* ===== 1. TRIPOLITANIA & WEST COAST ===== */
  {
    id: "tripoli",
    region: "tripolitania",
    unesco: false,
    name_en: "Tripoli",
    name_ar: "طرابلس",
    subtitle_en: "Capital & Historic Medina",
    subtitle_ar: "العاصمة والمدينة القديمة",
    coords: "32.887° N, 13.191° E",
    recommended_days: 2,
    best_season_en: "Year-round (best Oct–May)",
    best_season_ar: "طوال العام (الأفضل أكتوبر–مايو)",
    gateway_en: "Mitiga International Airport (MJI)",
    gateway_ar: "مطار معيتيقة الدولي (MJI)",
    access_en: "Core western circuit · Year-round",
    access_ar: "المسار الغربي الأساسي · متاح طوال العام",
    tags: ["coastal", "culture", "roman"],
    theme: "coast",
    image: "",
    gallery: [],
    summary_en: "Libya's Mediterranean capital blends Ottoman and Karamanli heritage inside the walled Old Medina with lively coastal promenades, artisan souks, and fresh seafood markets.",
    summary_ar: "عاصمة ليبيا المتوسطية حيث يمتزج التراث العثماني والقرمانلي داخل أسوار المدينة القديمة مع الكورنيش الحيوي والأسواق الحرفية ومطاعم المأكولات البحرية.",
    highlights_en: [
      "Walled Old Medina alleys, traditional copper & textile souks, and Ottoman mosques",
      "Arch of Marcus Aurelius (2nd century CE) & Red Castle (Assaraya al-Hamra)",
      "Martyrs' Square, Tripoli Corniche sunset strolls, and the bustling Fish Market"
    ],
    highlights_ar: [
      "أزقة المدينة القديمة المسوّرة وأسواق النحاس والمنسوجات والمساجد العثمانية",
      "قوس ماركوس أوريليوس الروماني والسرايا الحمراء التاريخية",
      "ميدان الشهداء وكورنيش طرابلس وسوق السمك التقليدي"
    ],
    activities: [
      { id: "tripoli-medina", duration: "Half day", title_en: "Guided Old Medina & Arch of Marcus Aurelius Walk", title_ar: "جولة إرشادية في المدينة القديمة وقوس ماركوس أوريليوس" },
      { id: "tripoli-seafood", duration: "Evening", title_en: "Corniche Stroll & Tripoli Fish Market Dinner", title_ar: "نزهة الكورنيش وعشاء بحري في سوق السمك" },
      { id: "tripoli-crafts", duration: "2–3 hours", title_en: "Artisan Workshops, Karamanli House & Traditional Tea", title_ar: "زيارة الورش الحرفية وحوش القرمانلي والشاي الليبي" }
    ]
  },
  {
    id: "leptis-magna",
    region: "tripolitania",
    unesco: true,
    name_en: "Leptis Magna",
    name_ar: "لبدة الكبرى",
    subtitle_en: "The Monumental Roman City of Africa",
    subtitle_ar: "أعظم المدن الرومانية في أفريقيا",
    coords: "32.639° N, 14.291° E",
    recommended_days: 1,
    best_season_en: "Oct–May",
    best_season_ar: "أكتوبر–مايو",
    gateway_en: "2 hrs east of Tripoli (MJI)",
    gateway_ar: "ساعتان شرق طرابلس (MJI)",
    access_en: "Core western circuit · Easy day trip from Tripoli",
    access_ar: "المسار الغربي الأساسي · رحلة يومية ميسّرة من طرابلس",
    tags: ["unesco", "roman", "coastal"],
    theme: "classical",
    image: "assets/media/leptis-macellum-sunset.webp",
    gallery: [
      "assets/media/leptis-macellum-sunset.webp",
      "assets/media/leptis-theatre.webp",
      "assets/media/leptis-severus-aerial.webp",
      "assets/media/leptis-arch-trajan.webp",
      "assets/media/leptis-severus-twilight.webp",
      "assets/media/leptis-harbor.webp",
      "assets/media/leptis-tea-workshop.webp?v=2",
      "assets/media/hero-heritage.webp"
    ],
    summary_en: "Widely regarded as the best-preserved Roman city in the Mediterranean, expanded under native-born Emperor Septimius Severus into a breathtaking marble metropolis overlooking the sea.",
    summary_ar: "تُعدّ من أكمل المدن الرومانية المحفوظة على حوض المتوسط، ازدهرت في عهد الإمبراطور الليبي سبتيموس سيفيروس بميادينها وأقواسها ومسارحها المطلة على البحر.",
    highlights_en: [
      "Arch of Septimius Severus, Severan Forum & monumental Basilica",
      "Hadrianic Baths, colonnaded streets, and Roman market stalls",
      "Seaside Roman Theatre and vast seaside Amphitheatre & Circus"
    ],
    highlights_ar: [
      "قوس سبتيموس سيفيروس والساحة السيفيرية والبازيليكا الضخمة",
      "حمامات هادريان والشوارع المعمدة والسوق الروماني القديم",
      "المسرح الروماني والمدرّج الدائري المطل على البحر المتوسط"
    ],
    activities: [
      { id: "leptis-full", duration: "Full day", title_en: "Full-Day Archaeological Tour of Leptis Magna", title_ar: "جولة أثرية ليوم كامل في لبدة الكبرى" },
      { id: "leptis-tea", duration: "1 hour", price_en: "$35 / person", price_ar: "35$ للشخص", title_en: "Signature Experience: Traditional Libyan Tea Workshop (2–10 guests · snacks & souvenir)", title_ar: "تجربة مميزة: ورشة الشاي الليبي التقليدي (2–10 ضيوف · شاملة الضيافة والتذكار)" },
      { id: "leptis-villa", duration: "2 hours", title_en: "Villa Silin Coastal Mosaics Extension", title_ar: "زيارة فيلا سيلين والفسيفساء الساحلية" }
    ]
  },
  {
    id: "sabratha",
    region: "tripolitania",
    unesco: true,
    name_en: "Sabratha",
    name_ar: "صبراتة",
    subtitle_en: "Coastal Roman Theatre & Punic Port",
    subtitle_ar: "المسرح الروماني الساحلي والميناء البونيقي",
    coords: "32.805° N, 12.485° E",
    recommended_days: 1,
    best_season_en: "Oct–May",
    best_season_ar: "أكتوبر–مايو",
    gateway_en: "1.5 hrs west of Tripoli (MJI)",
    gateway_ar: "ساعة ونصف غرب طرابلس (MJI)",
    access_en: "Core western circuit · Easy day trip from Tripoli",
    access_ar: "المسار الغربي الأساسي · رحلة يومية من طرابلس",
    tags: ["unesco", "roman", "coastal"],
    theme: "classical",
    image: "",
    gallery: [],
    summary_en: "Set right beside turquoise Mediterranean waves, Sabratha is famed for its iconic three-storey sandstone Roman Theatre, Punic mausoleum, and richly patterned Christian basilica mosaics.",
    summary_ar: "تتربع على ضفاف المتوسط بمشهد ساحر يجمع المسرح الروماني الشهير ذي الطوابق الثلاثة، والضريح البونيقي، وفسيفساء الكنائس البيزنطية.",
    highlights_en: [
      "Iconic 3-tier Roman Theatre facing the Mediterranean Sea",
      "Mausoleum of Bes, Temple of Isis, and Antonine Temple",
      "Byzantine Basilica of Justinian mosaics and coastal ruins"
    ],
    highlights_ar: [
      "المسرح الروماني المهيب ذو الطوابق الثلاثة المواجه للبحر",
      "ضريح بيس ومعبد إيزيس ومعبد أنطونيوس",
      "فسيفساء كنيسة جستنيان البيزنطية والآثار الساحلية"
    ],
    activities: [
      { id: "sabratha-ruins", duration: "Half to full day", title_en: "Guided Sabratha Theatre, Temples & Mosaics Visit", title_ar: "جولة إرشادية في مسرح ومعابد وفسيفساء صبراتة" }
    ]
  },

  /* ===== 2. JEBEL NAFUSA & WESTERN DESERT ===== */
  {
    id: "jebel-nafusa",
    region: "nafusa",
    unesco: false,
    name_en: "Jebel Nafusa (Qasr al-Hajj, Kabaw, Nalut & Gharyan)",
    name_ar: "جبل نفوسة (قصر الحاج، كاباو، نالوت، غريان)",
    subtitle_en: "Amazigh Granaries, Mountain Villages & Caves",
    subtitle_ar: "القصور الأمازيغية الحصينة وقرى الجبل",
    coords: "31.950° N, 11.330° E",
    recommended_days: 2,
    best_season_en: "Oct–May",
    best_season_ar: "أكتوبر–مايو",
    gateway_en: "2–4 hrs southwest of Tripoli",
    gateway_ar: "2 إلى 4 ساعات جنوب غرب طرابلس",
    access_en: "Core western circuit · Scenic drive en route to Ghadames",
    access_ar: "المسار الغربي الأساسي · طريق جبلي خلاب نحو غدامس",
    tags: ["mountain", "culture"],
    theme: "mountain",
    image: "assets/media/qasr-al-hajj-aerial.webp",
    gallery: [
      "assets/media/qasr-al-hajj-aerial.webp",
      "assets/media/qasr-kabaw-arches.webp",
      "assets/media/nafusa-canyon-aerial.webp",
      "assets/media/nafusa-valley-village.webp",
      "assets/media/qasr-sunrise-citadel.webp"
    ],
    summary_en: "Rising dramatically above the coastal plain, the Nafusa escarpment preserves centuries-old fortified Amazigh granaries (qasrs), sunken troglodyte houses in Gharyan, pottery workshops, and olive-draped valleys.",
    summary_ar: "يمتد جبل نفوسة فوق السهل الساحلي محتضناً قصور التخزين الأمازيغية التاريخية في قصر الحاج وكاباو ونالوت، وبيوت الحفر التقليدية وورش الفخار في غريان.",
    highlights_en: [
      "Qasr al-Hajj — circular 12th-century granary with 114 vaulted chambers",
      "Qasr Kabaw & Qasr Nalut — multi-storey cliffside fortified stone granaries",
      "Gharyan traditional underground troglodyte homes & handmade pottery",
      "Panoramic canyon views, stone villages, and Amazigh hospitality"
    ],
    highlights_ar: [
      "قصر الحاج — قصر تخزين دائري تاريخي يضم 114 غرفة مقببة",
      "قصر كاباو وقصر نالوت — قصور حجرية حصينة متعددة الطوابق على قمم الجبال",
      "بيوت الحفر التقليدية وورش الفخار الأصيلة في غريان",
      "إطلالات الأودية والقرى الحجرية وكرم الضيافة الأمازيغية"
    ],
    activities: [
      { id: "nafusa-qasrs", duration: "Full day", title_en: "Fortified Granaries Route: Qasr al-Hajj, Kabaw & Nalut", title_ar: "مسار القصور التاريخية: قصر الحاج وكاباو ونالوت" },
      { id: "nafusa-gharyan", duration: "Half day", title_en: "Gharyan Troglodyte Dwellings & Artisan Pottery", title_ar: "بيوت الحفر التقليدية وورش الفخار في غريان" },
      { id: "nafusa-hike", duration: "Half day", title_en: "Nafusa Escarpment Scenic Hike & Village Lunch", title_ar: "مسار مشي جبلي في أودية نفوسة وغداء تقليدي" }
    ]
  },
  {
    id: "ghadames",
    region: "nafusa",
    unesco: true,
    name_en: "Ghadames",
    name_ar: "غدامس",
    subtitle_en: "The Pearl of the Desert",
    subtitle_ar: "لؤلؤة الصحراء — المدينة القديمة",
    coords: "30.133° N, 9.500° E",
    recommended_days: 2,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "Overland via Jebel Nafusa (approx. 7 hrs from Tripoli)",
    gateway_ar: "براً عبر جبل نفوسة (نحو 7 ساعات من طرابلس)",
    access_en: "Core western circuit · Ideal 2–3 day desert extension",
    access_ar: "المسار الغربي الأساسي · امتداد صحراوي مثالي ليومين أو ثلاثة",
    tags: ["unesco", "oasis", "sahara", "culture"],
    theme: "desert",
    image: "assets/media/ghadames-mosque-aerial.webp",
    gallery: [
      "assets/media/ghadames-mosque-aerial.webp",
      "assets/media/ghadames-aerial-honeycomb.webp",
      "assets/media/ghadames-ain-alfaras.webp",
      "assets/media/ghadames-interior.webp",
      "assets/media/ghadames-painted-door.webp",
      "assets/media/ghadames-heritage-crafts.webp",
      "assets/media/ghadames-rooftops.webp"
    ],
    summary_en: "A UNESCO-listed mud-brick masterpiece at the meeting point of Libya, Tunisia, and Algeria — famous for its shaded labyrinthine walkways, rooftop terraces, crimson-and-white hand-painted interiors, and surrounding sand dunes.",
    summary_ar: "تحفة معمارية طينية مدرجة على قائمة التراث العالمي لليونسكو، تشتهر بأزقتها المسقوفة الباردة وأسطحها المتصلة وغرفها المزخرفة يدوياً وواحة نخيلها وكثبانها المحيطة.",
    highlights_en: [
      "UNESCO Old Town covered alleys engineered for natural desert cooling",
      "Traditional hand-painted Ghadames house interiors & interconnected rooftops",
      "Ras al-Ghul fortress ruins, palm oasis springs, and sunset dunes nearby"
    ],
    highlights_ar: [
      "أزقة المدينة القديمة المسقوفة المصممة للتبريد الطبيعي في الصحراء",
      "البيوت الغدامسية التقليدية المزخرفة يدوياً وممرات الأسطح المترابطة",
      "آثار قلعة رأس الغول وعين الفرس وغروب الشمس فوق الكثبان المجاورة"
    ],
    activities: [
      { id: "ghadames-oldtown", duration: "Full day", title_en: "UNESCO Old Town Walking Tour & Traditional House Visit", title_ar: "جولة في مدينة غدامس القديمة وزيارة بيت تقليدي مزخرف" },
      { id: "ghadames-dunes", duration: "Afternoon / Sunset", title_en: "Tri-Border Sand Dunes Sunset & Desert Tea", title_ar: "غروب الشمس فوق كثبان المثلث الحدودي مع الشاي الصحراوي" },
      { id: "ghadames-festival", duration: "Seasonal (Oct)", title_en: "Ghadames International Heritage Festival Experience", title_ar: "حضور فعاليات مهرجان غدامس السياحي الدولي (موسمي)" }
    ]
  },

  /* ===== 3. FEZZAN & THE LIBYAN SAHARA ===== */
  {
    id: "gaberoun",
    region: "fezzan",
    unesco: false,
    name_en: "Gaberoun Oasis",
    name_ar: "بحيرة وواحة قبرعون",
    subtitle_en: "Iconic Emerald Lake in the Ubari Sand Sea",
    subtitle_ar: "البحيرة الأيقونية في بحر رمال أوباري",
    coords: "26.803° N, 13.535° E",
    recommended_days: 2,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "Sebha / Ubari 4x4 Sahara logistics",
    gateway_ar: "عبر سبها / أوباري بسيارات الدفع الرباعي",
    access_en: "Fezzan Sahara expedition · 4x4 & desert camp required",
    access_ar: "رحلة استكشافية في فزان · تتطلب دفعاً رباعياً ومخيماً صحراوياً",
    tags: ["sahara", "oasis"],
    theme: "desert",
    image: "assets/media/oasis-ubari-golden.webp",
    gallery: [
      "assets/media/oasis-ubari-golden.webp",
      "assets/media/oasis-ubari-4x4.webp"
    ],
    summary_en: "Cradled by towering golden dunes and date palms in the Idehan Ubari Sand Sea, Gaberoun is one of the Sahara's most surreal sights — a salt lake framed by historic lakeside ruins and endless sand waves.",
    summary_ar: "تحيط بها كثبان ذهبية شاهقة وأشجار النخيل في قلب بحر رمال أوباري، وتُعد قبرعون من أكثر مشاهد الصحراء الكبرى سحراً ببحيراتها المالحة وأطلال قريتها القديمة.",
    highlights_en: [
      "Towering golden sand dunes plunging directly into a palm-fringed salt lake",
      "Buoyant lake swim, dune ridge sunset climbs, and sandboarding",
      "Overnight desert camping under pristine dark-sky Sahara stars"
    ],
    highlights_ar: [
      "كثبان رملية ذهبية شاهقة تنحدر مباشرة نحو البحيرة المالحة والنخيل",
      "السباحة في المياه المالحة وتسلق الكثبان عند الغروب والتزلج على الرمال",
      "التخييم الصحراوي ومراقبة النجوم في سماء صافية خالية من التلوث الضوئي"
    ],
    activities: [
      { id: "gaberoun-4x4", duration: "Full day", title_en: "4x4 Dune Crossing to Gaberoun Lake & Oasis Camp", title_ar: "عبور الكثبان بالدفع الرباعي إلى بحيرة قبرعون والتخييم" },
      { id: "gaberoun-stars", duration: "Evening", title_en: "Sahara Sunset Dune Climb & Stargazing Dinner", title_ar: "غروب الكثبان وعشاء صحراوي تحت النجوم" }
    ]
  },
  {
    id: "um-el-ma",
    region: "fezzan",
    unesco: false,
    name_en: "Um el Ma Lake",
    name_ar: "بحيرة أم الماء",
    subtitle_en: "Mother of Water — Hidden Ubari Oasis",
    subtitle_ar: "أم الماء — جوهرة بحر رمال أوباري",
    coords: "26.709° N, 13.332° E",
    recommended_days: 1,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "Paired with Gaberoun & Germa (Ubari 4x4)",
    gateway_ar: "تُزار ضمن مسار قبرعون وجرمة (دفع رباعي)",
    access_en: "Fezzan Sahara expedition · Paired with Ubari circuit",
    access_ar: "رحلة فزان الصحراوية · ضمن مسار بحيرات أوباري",
    tags: ["sahara", "oasis"],
    theme: "desert",
    image: "assets/media/oasis-ubari-sunset.webp",
    gallery: [
      "assets/media/oasis-ubari-sunset.webp",
      "assets/media/oasis-ubari-4x4.webp"
    ],
    summary_en: "Meaning 'Mother of Water', Um el Ma is a tranquil, elongated oasis lake wrapped in dense date palms and mirrored by steep amber dunes — prized by photographers at golden hour.",
    summary_ar: "واحة هادئة ممتدة تحفّها أشجار النخيل الكثيفة وتنعكس على مياهها الكثبان العنبرية الشاهقة، وتُعدّ من أجمل مواقع التصوير في الصحراء الليبية وقت الغروب.",
    highlights_en: [
      "Mirror-still oasis water framed by dense palms and dramatic dune walls",
      "Quiet golden-hour reflection photography and desert tea",
      "Combined effortlessly with Mandara and Gaberoun lakes in one Ubari circuit"
    ],
    highlights_ar: [
      "مياه هادئة كالمرآة تحيط بها أشجار النخيل والكثبان الشاهقة",
      "مقصد مثالي للتصوير الفوتوغرافي عند الشروق والغروب",
      "تندمج بسلاسة مع بحيرتي قبرعون والمندرة في مسار أوباري"
    ],
    activities: [
      { id: "umelma-circuit", duration: "Half to full day", title_en: "Ubari Lakes Circuit: Um el Ma, Mandara & Golden Dunes", title_ar: "جولة بحيرات أوباري: أم الماء والمندرة والكثبان الذهبية" }
    ]
  },
  {
    id: "acacus",
    region: "fezzan",
    unesco: true,
    name_en: "Acacus Mountains (Tadrart Acacus)",
    name_ar: "جبال أكاكوس (تادرارت أكاكوس)",
    subtitle_en: "UNESCO Prehistoric Rock Art & Sandstone Arches",
    subtitle_ar: "الفنون الصخرية العتيقة والأقواس الحجرية (يونسكو)",
    coords: "24.833° N, 10.333° E",
    recommended_days: 4,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "Staged from Ghat (domestic flight / 4x4)",
    gateway_ar: "الانطلاق من غات (رحلة داخلية أو دفع رباعي)",
    access_en: "Dedicated Sahara expedition · 3–5 days recommended",
    access_ar: "رحلة صحراوية متخصصة · يُنصح بمدة 3 إلى 5 أيام",
    tags: ["unesco", "sahara", "rock-art", "mountain"],
    theme: "desert",
    image: "",
    gallery: [],
    summary_en: "A staggering open-air desert cathedral of sculpted sandstone spires, natural arches like Afazedjar, sweeping red dunes, and thousands of prehistoric rock paintings and carvings dating back over 10,000 years.",
    summary_ar: "متحف طبيعي مفتوح يضم أبراجاً صخرية شاهقة وأقواساً طبيعية مذهلة مثل قوس أفزجار وآلاف النقوش والرسوم الصخرية التي تعود لأكثر من عشرة آلاف عام.",
    highlights_en: [
      "UNESCO World Heritage prehistoric rock paintings (giraffes, cattle, chariots & desert life)",
      "Iconic natural sandstone arches: Afazedjar Arch & Tin Khlega",
      "Wadi Tashwinat canyons, towering red dunes, and Tuareg-guided expedition camps"
    ],
    highlights_ar: [
      "رسوم ونقوش صخرية تعود لعصور ما قبل التاريخ مدرجة في اليونسكو",
      "أقواس صخرية طبيعية شهيرة مثل قوس أفزجار وتن خليقة",
      "وادي تشوينات والكثبان الحمراء ومخيمات بقيادة مرشدين من الطوارق"
    ],
    activities: [
      { id: "acacus-expedition", duration: "3–4 days", title_en: "Multi-Day 4x4 Acacus Rock Art & Natural Arches Expedition", title_ar: "رحلة دفع رباعي متعددة الأيام في أكاكوس والفنون الصخرية" },
      { id: "acacus-camp", duration: "Overnight", title_en: "Wilderness Desert Camp in Wadi Tashwinat", title_ar: "تخييم صحراوي في قلب وادي تشوينات" }
    ]
  },
  {
    id: "ghat",
    region: "fezzan",
    unesco: false,
    name_en: "Ghat",
    name_ar: "غات",
    subtitle_en: "Tuareg Heritage Town & Acacus Gateway",
    subtitle_ar: "عاصمة الطوارق وبوابة جبال أكاكوس",
    coords: "24.964° N, 10.179° E",
    recommended_days: 1,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "Ghat Airport (GHT) or overland from Sebha",
    gateway_ar: "مطار غات (GHT) أو براً من سبها",
    access_en: "Southwest Sahara · Staging town for Acacus expeditions",
    access_ar: "الجنوب الغربي · نقطة انطلاق رحلات أكاكوس",
    tags: ["sahara", "culture", "oasis"],
    theme: "desert",
    image: "",
    gallery: [],
    summary_en: "Set at the foot of the Tassili and Acacus massifs near the Algerian border, Ghat is a storied Tuareg caravan town with an atmospheric mud-brick medina, hilltop citadel, and vibrant cultural festival.",
    summary_ar: "تقع عند سفوح أكاكوس في أقصى الجنوب الغربي، وهي مدينة قوافل طوارقية عريقة بمدينتها الطينية القديمة وقلعتها المطلة ومهرجانها الثقافي الشهير.",
    highlights_en: [
      "Atmospheric mud-brick Old Town and panoramic Koukemen hilltop fortress",
      "Tuareg music, tea ceremonies, handicrafts, and warm local hospitality",
      "Annual Ghat Tourist Festival (late December) & Acacus expedition base"
    ],
    highlights_ar: [
      "المدينة القديمة الطينية وقلعة كوكمن المطلة على الواحة",
      "موسيقى الطوارق والحرف التقليدية وكرم الضيافة الصحراوية",
      "مهرجان غات السياحي السنوي (نهاية ديسمبر) ومحطة الانطلاق لأكاكوس"
    ],
    activities: [
      { id: "ghat-medina", duration: "Half day", title_en: "Ghat Old Town, Fortress Viewpoint & Tuareg Crafts", title_ar: "جولة في مدينة غات القديمة والقلعة وسوق الحرف" },
      { id: "ghat-festival", duration: "Seasonal (Dec)", title_en: "Ghat Annual Cultural & Desert Festival", title_ar: "حضور مهرجان غات السياحي الثقافي (موسمي)" }
    ]
  },
  {
    id: "germa",
    region: "fezzan",
    unesco: false,
    name_en: "Germa (Ancient Garama)",
    name_ar: "جرمة القديمة",
    subtitle_en: "Capital of the Ancient Garamantes Kingdom",
    subtitle_ar: "عاصمة مملكة الجرمنت الصحراوية",
    coords: "26.533° N, 13.066° E",
    recommended_days: 1,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "Wadi al-Hayat (near Ubari & Sebha)",
    gateway_ar: "وادي الحياة (قرب أوباري وسبها)",
    access_en: "Fezzan circuit · Ideal stop with Ubari lakes",
    access_ar: "مسار فزان · محطة مثالية مع بحيرات أوباري",
    tags: ["sahara", "culture", "roman"],
    theme: "desert",
    image: "",
    gallery: [],
    summary_en: "Once the thriving desert capital of the Garamantes civilization — masters of underground foggara irrigation and trans-Saharan trade — Germa combines ancient stone and mud-brick ruins with a fascinating museum.",
    summary_ar: "العاصمة التاريخية لمملكة الجرمنت التي ابتكرت قنوات الفقارة المائية وتجارة القوافل عبر الصحراء، وتضم أطلال المدينة القديمة ومتحف جرمة الأثري.",
    highlights_en: [
      "Old Germa archaeological site & royal tombs of the Garamantes",
      "Germa Archaeological Museum showcasing desert artifacts & Roman trade links",
      "Natural base connecting Ubari Sand Sea lakes and Wadi Mathendous"
    ],
    highlights_ar: [
      "الموقع الأثري لجرمة القديمة ومقابر ملوك الجرمنت",
      "متحف جرمة الأثري ومقتنيات حضارة الصحراء والتجارة القديمة",
      "محطة ربط طبيعية بين بحيرات أوباري ووادي متخندوش"
    ],
    activities: [
      { id: "germa-heritage", duration: "Half day", title_en: "Ancient Garama Ruins, Royal Tombs & Museum Tour", title_ar: "جولة في آثار جرمة القديمة ومقابر الجرمنت والمتحف" }
    ]
  },
  {
    id: "wadi-mathendous",
    region: "fezzan",
    unesco: false,
    name_en: "Wadi Mathendous",
    name_ar: "وادي متخندوش",
    subtitle_en: "Prehistoric Engraved Rock Art Canyon",
    subtitle_ar: "وادي النقوش الصخرية العتيقة في مساك",
    coords: "25.768° N, 12.160° E",
    recommended_days: 1,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "4x4 expedition between Germa & Acacus",
    gateway_ar: "رحلة دفع رباعي بين جرمة وأكاكوس",
    access_en: "Fezzan desert expedition · 4x4 overland",
    access_ar: "رحلة استكشافية في فزان · دفع رباعي",
    tags: ["sahara", "rock-art"],
    theme: "desert",
    image: "",
    gallery: [],
    summary_en: "Carved into the rocky Messak Sattafet plateau, Wadi Mathendous is famed for monumental Neolithic stone engravings of elephants, crocodiles, giraffes, and the celebrated Fighting Cats panel from the Green Sahara era.",
    summary_ar: "يمتد على هضبة مساك سطفت الصخرية ويشتهر بنقوشه الحجرية الضخمة للفيلة والتماسيح والزراف ولوحة القطط المتصارعة من حقبة الصحراء الخضراء.",
    highlights_en: [
      "Life-size Neolithic petroglyphs depicting a lush, river-fed Green Sahara",
      "Iconic 'Fighting Cats' (Meerkat/Guenon) and crocodile engravings",
      "Seamless overland highlight linking Germa/Ubari with Ghat/Acacus"
    ],
    highlights_ar: [
      "نقوش صخرية بالحجم الطبيعي توثق حقبة الصحراء الخضراء والأنهار القديمة",
      "لوحة القطط المتصارعة ونقوش التماسيح والفيلة الشهيرة",
      "محطة استثنائية تربط بين جرمة وأوباري وبين غات وأكاكوس"
    ],
    activities: [
      { id: "mathendous-art", duration: "Half day", title_en: "Guided Messak Plateau & Wadi Mathendous Petroglyphs", title_ar: "جولة إرشادية لنقوش هضبة مساك ووادي متخندوش" }
    ]
  },
  {
    id: "valley-of-the-planets",
    region: "fezzan",
    unesco: false,
    name_en: "Valley of the Planets (Wan Tikofi)",
    name_ar: "وادي الكواكب (وان تكوفي)",
    subtitle_en: "Otherworldly Giant Spherical Rock Formations",
    subtitle_ar: "تشكيلات صخرية كروية عملاقة في قلب الصحراء",
    coords: "25.646° N, 10.522° E",
    recommended_days: 1,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "Southwest Fezzan — near Al Awaynat & Ghat (4x4)",
    gateway_ar: "جنوب غرب فزان — قرب العوينات وغات (دفع رباعي)",
    access_en: "Fezzan Sahara expedition · Seamless stop between Ubari & Ghat/Acacus",
    access_ar: "رحلة فزان الصحراوية · محطة مذهلة بين أوباري وغات وأكاكوس",
    tags: ["sahara", "mountain"],
    theme: "desert",
    image: "",
    gallery: [],
    summary_en: "Known in Tuareg as Wan Tikofi, this surreal 30 km desert corridor near Al Awaynat and Ghat is scattered with giant smooth spherical and disc-like sandstone concretions resembling planets resting on the Sahara floor.",
    summary_ar: "يُعرف بلغة الطوارق باسم «وان تكوفي»، وهو وادٍ صحراوي مذهل يمتد نحو 30 كم قرب العوينات وغات، تتناثر على أرضه الصخرية تشكيلات حجرية كروية وقرصية عملاقة تحاكي الكواكب في مشهد يشبه الفضاء.",
    highlights_en: [
      "Hundreds of massive spherical and disc-shaped geological concretions across 30 km",
      "Surreal cosmic desert landscape prized by geologists and photographers",
      "Natural 4x4 overland highlight connecting Ubari Lakes with Ghat and Acacus Mountains"
    ],
    highlights_ar: [
      "مئات الصخور الكروية والقرصية العملاقة الممتدة على مسافة 30 كيلومتراً",
      "مشهد جيولوجي فريد يستهوي المستكشفين والمصورين حول العالم",
      "محطة برية مثالية بالدفع الرباعي تربط بحيرات أوباري بغات وجبال أكاكوس"
    ],
    activities: [
      { id: "planets-explore", duration: "Half to full day", title_en: "4x4 Exploration & Photography Walk in Wan Tikofi", title_ar: "جولة دفع رباعي وتصوير في وادي الكواكب (وان تكوفي)" },
      { id: "planets-camp", duration: "Overnight", title_en: "Sunset & Stargazing Desert Camp at Valley of the Planets", title_ar: "غروب الشمس وتخييم تحت النجوم في وادي الكواكب" }
    ]
  },
  {
    id: "waw-an-namus",
    region: "fezzan",
    unesco: false,
    name_en: "Waw an Namus",
    name_ar: "واو الناموس",
    subtitle_en: "Volcanic Black Caldera & Oasis Lakes",
    subtitle_ar: "الفوهة البركانية السوداء والبحيرات الملونة",
    coords: "24.916° N, 17.765° E",
    recommended_days: 3,
    best_season_en: "Nov–Mar",
    best_season_ar: "نوفمبر–مارس",
    gateway_en: "Deep Sahara 4x4 expedition from Sebha / Jufra",
    gateway_ar: "رحلة دفع رباعي عميقة من سبها أو الجفرة",
    access_en: "Specialist deep-Sahara expedition · Longer itineraries (10+ days)",
    access_ar: "رحلة استكشافية متخصصة في أعماق الصحراء · للرحلات الطويلة",
    tags: ["sahara", "oasis"],
    theme: "volcanic",
    image: "",
    gallery: [],
    summary_en: "One of Earth's most otherworldly geological wonders: a dark basalt volcanic cone rising inside a wide ash caldera, encircled by vibrant turquoise, red, and emerald mineral lakes deep in the central Libyan Sahara.",
    summary_ar: "من أندر الظواهر الجيولوجية على وجه الأرض: مخروط بركاني أسود وسط فوهة رمادية واسعة تحيط به بحيرات معدنية ملونة بالأزرق والأخضر والأحمر في قلب الصحراء.",
    highlights_en: [
      "Stark contrast of black volcanic ash fields against vivid colored oasis lakes",
      "Crater rim hikes with surreal 360° views into the central volcanic cone",
      "True expedition solitude in one of North Africa's remotest landscapes"
    ],
    highlights_ar: [
      "تباين بصري مذهل بين الرماد البركاني الأسود والبحيرات الملونة",
      "المشي على حافة الفوهة بإطلالة بانورامية على المخروط البركاني",
      "تجربة استكشافية نادرة في واحدة من أبعد بقاع شمال أفريقيا"
    ],
    activities: [
      { id: "waw-expedition", duration: "2–3 days", title_en: "Deep-Sahara 4x4 Expedition & Caldera Rim Camp", title_ar: "رحلة استكشافية بالدفع الرباعي وتخييم عند فوهة واو الناموس" }
    ]
  },
  {
    id: "sebha",
    region: "fezzan",
    unesco: false,
    name_en: "Sebha",
    name_ar: "سبها",
    subtitle_en: "Logistical Capital & Gateway to Fezzan",
    subtitle_ar: "عاصمة فزان وبوابة الصحراء الكبرى",
    coords: "27.037° N, 14.428° E",
    recommended_days: 1,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "Sebha Airport (SEB) — regional southern hub",
    gateway_ar: "مطار سبها (SEB) — محور الجنوب الليبي",
    access_en: "Fezzan transit hub · Staging point for Ubari, Germa & Waw an Namus",
    access_ar: "محور لوجستي لفزان · نقطة انطلاق لأوباري وجرمة وواو الناموس",
    tags: ["sahara", "culture"],
    theme: "desert",
    image: "",
    gallery: [],
    summary_en: "The historic crossroads and logistical hub of southern Libya, connecting northern flights with 4x4 Sahara expeditions toward Ubari, Germa, Ghat, and Waw an Namus.",
    summary_ar: "مفترق الطرق التاريخي والمركز اللوجستي للجنوب الليبي، حيث تلتقي الرحلات الجوية بقوافل الدفع الرباعي نحو أوباري وجرمة وغات وواو الناموس.",
    highlights_en: [
      "Fort Elena (Qasr Sebha) overlooking the oasis city",
      "Primary flight & 4x4 staging hub for all Fezzan desert circuits",
      "Southern Libyan markets, desert hospitality, and expedition provisioning"
    ],
    highlights_ar: [
      "قلعة سبها التاريخية المطلة على المدينة والواحة",
      "نقطة الانطلاق الرئيسية لرحلات الدفع الرباعي في فزان",
      "الأسواق الجنوبية وتجهيز القوافل الاستكشافية"
    ],
    activities: [
      { id: "sebha-staging", duration: "Half day", title_en: "Sebha Arrival, Citadel View & 4x4 Expedition Briefing", title_ar: "الوصول إلى سبها وإطلالة القلعة وتجهيز رحلة الدفع الرباعي" }
    ]
  },
  {
    id: "waddan",
    region: "fezzan",
    unesco: false,
    name_en: "Waddan (Jufra Oasis)",
    name_ar: "ودّان (واحة الجفرة)",
    subtitle_en: "Historic Saharan Caravan Crossroads",
    subtitle_ar: "واحة القوافل التاريخية في الجفرة",
    coords: "29.161° N, 16.139° E",
    recommended_days: 1,
    best_season_en: "Oct–Apr",
    best_season_ar: "أكتوبر–أبريل",
    gateway_en: "Central Libya overland between Tripoli & Sebha",
    gateway_ar: "وسط ليبيا براً بين طرابلس وسبها",
    access_en: "Central–southern overland corridor",
    access_ar: "الممر البري بين الساحل وفزان",
    tags: ["oasis", "culture", "sahara"],
    theme: "desert",
    image: "",
    gallery: [],
    summary_en: "One of Libya's oldest oasis settlements in the Jufra basin, known for lush date-palm gardens, old earthen quarters, historic mosques, and a welcoming desert stopover linking the coast with Fezzan.",
    summary_ar: "من أقدم واحات الجفرة في وسط ليبيا، تشتهر ببساتين النخيل والمدينة القديمة الطينية وتاريخ قوافل الصحراء، وتُعد محطة مميزة بين الساحل وفزان.",
    highlights_en: [
      "Historic mud-brick old quarter and traditional palm-garden oasis life",
      "Rich Jufra date heritage and warm central-Libyan hospitality",
      "Scenic overland bridge between Mediterranean coast and deep Fezzan"
    ],
    highlights_ar: [
      "الأحياء الطينية القديمة وبساتين النخيل العريقة",
      "تراث التمور في الجفرة وضيافة أهل الواحة",
      "محطة برية رائعة تربط الساحل بعمق فزان"
    ],
    activities: [
      { id: "waddan-oasis", duration: "Half day", title_en: "Waddan Old Quarter & Jufra Palm Gardens Visit", title_ar: "زيارة المدينة القديمة وبساتين النخيل في ودّان" }
    ]
  },

  /* ===== 4. CYRENAICA & EASTERN LIBYA ===== */
  {
    id: "benghazi",
    region: "cyrenaica",
    unesco: false,
    name_en: "Benghazi",
    name_ar: "بنغازي",
    subtitle_en: "Cultural Hub & Gateway to Cyrenaica",
    subtitle_ar: "المركز الثقافي وبوابة إقليم برقة",
    coords: "32.119° N, 20.086° E",
    recommended_days: 1,
    best_season_en: "Year-round (best Mar–Nov)",
    best_season_ar: "طوال العام (الأفضل مارس–نوفمبر)",
    gateway_en: "Benina International Airport (BEN)",
    gateway_ar: "مطار بنينا الدولي (BEN)",
    access_en: "Eastern Cyrenaica circuit · Subject to route permissions",
    access_ar: "مسار الشرق وبرقة · حسب التصاريح وترتيبات المسار",
    tags: ["coastal", "culture"],
    theme: "east",
    image: "",
    gallery: [],
    summary_en: "Libya's second-largest city and eastern Mediterranean gateway, offering historic Italian-Ottoman coastal landmarks, literary and café culture, and direct access to Cyrene, Apollonia, and the Green Mountain.",
    summary_ar: "ثاني كبرى مدن ليبيا وبوابة شرق البلاد، تجمع بين المعالم المتوسطية التاريخية والحياة الثقافية والمقاهي الساحلية، وتُعد نقطة الانطلاق نحو قورينا والجبل الأخضر.",
    highlights_en: [
      "Direct eastern international entry via Benina International Airport (BEN)",
      "Historic city center landmarks, coastal corniche, and vibrant local culture",
      "Strategic base for Cyrenaica's ancient Greek Pentapolis & Jebel Akhdar"
    ],
    highlights_ar: [
      "بوابة الدخول الشرقية عبر مطار بنينا الدولي (BEN)",
      "المعالم التاريخية والكورنيش والحياة الثقافية في المدينة",
      "قاعدة الانطلاق المثالية نحو المدن الإغريقية والجبل الأخضر"
    ],
    activities: [
      { id: "benghazi-tour", duration: "Half day", title_en: "Benghazi Historic Center & Coastal Corniche Orientation", title_ar: "جولة تعريفية في وسط بنغازي التاريخي والكورنيش" }
    ]
  },
  {
    id: "cyrene",
    region: "cyrenaica",
    unesco: true,
    name_en: "Shahat (Ancient Cyrene)",
    name_ar: "شحات (قورينا الأثرية)",
    subtitle_en: "UNESCO Hellenic Metropolis in the Green Hills",
    subtitle_ar: "حاضرة الإغريق في الجبل الأخضر (يونسكو)",
    coords: "32.825° N, 21.858° E",
    recommended_days: 2,
    best_season_en: "Mar–Nov",
    best_season_ar: "مارس–نوفمبر",
    gateway_en: "Approx. 2.5 hrs east of Benghazi (BEN)",
    gateway_ar: "نحو ساعتين ونصف شرق بنغازي (BEN)",
    access_en: "Eastern Cyrenaica circuit · Pair with Apollonia & Jebel Akhdar",
    access_ar: "مسار برقة والشرق · تُجمع مع أبولونيا والجبل الأخضر",
    tags: ["unesco", "greek", "mountain"],
    theme: "east",
    image: "",
    gallery: [],
    summary_en: "Founded by Greek settlers in 631 BCE on a dramatic terraced plateau above the Mediterranean, Cyrene was one of antiquity's premier centers of philosophy, medicine, and temple architecture.",
    summary_ar: "أسسها الإغريق عام 631 ق.م على هضبة خضراء شاهقة تطل على المتوسط، وكانت من أعظم مراكز الفلسفة والطب والعمارة الكلاسيكية في العالم القديم.",
    highlights_en: [
      "Colossal Doric Temple of Zeus — larger than the Parthenon in footprint",
      "Sanctuary of Apollo, Greek Theatre overlooking the sea, and Agora",
      "Sprawling rock-cut Necropolis set amid green cypress-dotted hills"
    ],
    highlights_ar: [
      "معبد زيوس الدوري الضخم الذي يفوق البارثينون مساحةً",
      "حرم أبولو والمسرح الإغريقي المطل على البحر والساحة العامة (الأغورا)",
      "المقابر الصخرية الممتدة وسط تلال الجبل الأخضر"
    ],
    activities: [
      { id: "cyrene-full", duration: "Full day", title_en: "Full-Day Cyrene Sanctuary of Apollo, Agora & Temple of Zeus", title_ar: "جولة يوم كامل في قورينا وحرم أبولو ومعبد زيوس" },
      { id: "cyrene-necropolis", duration: "2 hours", title_en: "Cyrene Monumental Necropolis & Spring of Apollo", title_ar: "زيارة المقابر الأثرية ونبع أبولو في شحات" }
    ]
  },
  {
    id: "apollonia",
    region: "cyrenaica",
    unesco: false,
    name_en: "Susa (Ancient Apollonia)",
    name_ar: "سوسة (أبولونيا الأثرية)",
    subtitle_en: "Sunken Ancient Harbor & Seaside Ruins",
    subtitle_ar: "الميناء الأثري الغارق وآثار الساحل",
    coords: "32.898° N, 21.963° E",
    recommended_days: 1,
    best_season_en: "Mar–Nov",
    best_season_ar: "مارس–نوفمبر",
    gateway_en: "20 mins downhill from Shahat / Cyrene",
    gateway_ar: "20 دقيقة نزولاً من شحات وقورينا",
    access_en: "Eastern Cyrenaica circuit · Always paired with Cyrene",
    access_ar: "مسار برقة والشرق · ترتبط دائماً بزيارة قورينا",
    tags: ["greek", "roman", "coastal"],
    theme: "coast",
    image: "",
    gallery: [],
    summary_en: "Once the bustling Mediterranean port serving Cyrene, Susa (Apollonia) offers crystal-clear turquoise coves with partially submerged harbor walls, three Byzantine basilicas, and a seaside Greek theatre.",
    summary_ar: "الميناء البحري التاريخي لمدينة قورينا، حيث تلتقي المياه الفيروزية الصافية ببقايا الميناء الغارق والكنائس البيزنطية والمسرح الساحلي.",
    highlights_en: [
      "Partially submerged ancient harbor ruins visible beneath turquoise water",
      "East, Central & West Byzantine basilicas with marble columns",
      "Cliffside coastal theatre & dramatic descent from Jebel Akhdar"
    ],
    highlights_ar: [
      "أطلال الميناء القديم الغارقة جزئياً تحت المياه الفيروزية الصافية",
      "الكنائس البيزنطية الثلاث بأعمدتها الرخامية المطلة على البحر",
      "المسرح الساحلي والطريق الجبلي الخلاب النازل من شحات"
    ],
    activities: [
      { id: "apollonia-coast", duration: "Half day", title_en: "Apollonia Seaside Ruins, Basilicas & Sunken Harbor Walk", title_ar: "جولة في آثار أبولونيا والكنائس البيزنطية والميناء الغارق" }
    ]
  },
  {
    id: "ptolemais",
    region: "cyrenaica",
    unesco: false,
    name_en: "Ptolemais (Tolmeita)",
    name_ar: "بطولمايس (طلميثة)",
    subtitle_en: "Pentapolis Coastal Ruins & Vaulted Cisterns",
    subtitle_ar: "آثار المدن الخمس الساحلية والصهاريج المقببة",
    coords: "32.707° N, 20.952° E",
    recommended_days: 1,
    best_season_en: "Mar–Nov",
    best_season_ar: "مارس–نوفمبر",
    gateway_en: "1.5 hrs northeast of Benghazi (BEN)",
    gateway_ar: "ساعة ونصف شمال شرق بنغازي (BEN)",
    access_en: "Eastern Cyrenaica circuit · Along the Benghazi–Shahat route",
    access_ar: "مسار برقة والشرق · على الطريق بين بنغازي وشحات",
    tags: ["greek", "roman", "coastal"],
    theme: "east",
    image: "",
    gallery: [],
    summary_en: "One of Cyrenaica's five ancient Greek Pentapolis cities, Tolmeita features vast uncrowded ruins including the Villa of the Columns, monumental subterranean cisterns, and a coastal museum.",
    summary_ar: "إحدى المدن الإغريقية الخمس (البنتابوليس)، تزخر بآثار ممتدة هادئة تضم قصر الأعمدة والصهاريج الرومانية المقببة ومتحف طلميثة الأثري.",
    highlights_en: [
      "Palazzo delle Colonne (Villa of the Columns) & monumental Street of Monuments",
      "Massive underground Roman vaulted water cisterns",
      "Tolmeita Archaeological Museum & peaceful seaside setting"
    ],
    highlights_ar: [
      "قصر الأعمدة وشارع المعالم الأثرية الممتد نحو البحر",
      "الصهاريج الرومانية الضخمة المقببة تحت الأرض",
      "متحف طلميثة الأثري وأجواؤها الساحلية الهادئة"
    ],
    activities: [
      { id: "ptolemais-ruins", duration: "Half day", title_en: "Guided Ptolemais Pentapolis Ruins & Museum Tour", title_ar: "جولة إرشادية في آثار بطولمايس ومتحف طلميثة" }
    ]
  },
  {
    id: "jebel-akhdar",
    region: "cyrenaica",
    unesco: false,
    name_en: "Jebel Akhdar (Green Mountain)",
    name_ar: "الجبل الأخضر",
    subtitle_en: "Forested Mediterranean Highlands & Valleys",
    subtitle_ar: "المرتفعات الخضراء والغابات والأودية المتوسطية",
    coords: "32.760° N, 21.620° E",
    recommended_days: 1,
    best_season_en: "Year-round (cool in summer, lush in spring)",
    best_season_ar: "طوال العام (معتدل صيفاً ومزهر ربيعاً)",
    gateway_en: "East of Benghazi (BEN) around Al Bayda & Shahat",
    gateway_ar: "شرق بنغازي (BEN) حول البيضاء وشحات",
    access_en: "Eastern Cyrenaica circuit · Scenic highland corridor",
    access_ar: "مسار برقة والشرق · ممر جبلي طبيعي خلاب",
    tags: ["mountain", "coastal"],
    theme: "east",
    image: "",
    gallery: [],
    summary_en: "Defying every desert stereotype of Libya, the Green Mountain rises above the northeast coast with juniper and cypress woodlands, dramatic limestone gorges like Wadi al-Kuf, and crisp highland air.",
    summary_ar: "يبدّد كل صورة نمطية عن ليبيا بقممه المكسوّة بغابات العرعر والسرو، وأوديته العميقة مثل وادي الكوف وهوائه الجبلي العليل المطل على المتوسط.",
    highlights_en: [
      "Wadi al-Kuf gorge, forested ridges, and Mediterranean highland drives",
      "Wildflower meadows in spring, mountain honey & rural hospitality",
      "Natural green backdrop connecting Cyrene, Apollonia, and Qasr Libya"
    ],
    highlights_ar: [
      "وادي الكوف والغابات الكثيفة والطرق الجبلية البانورامية",
      "الطبيعة المزهرة ربيعاً وعسل الجبل الأخضر والضيافة الريفية",
      "الخلفية الطبيعية التي تربط قورينا وأبولونيا وقصر ليبيا"
    ],
    activities: [
      { id: "akhdar-drive", duration: "Half day", title_en: "Jebel Akhdar Scenic Valleys, Wadi al-Kuf & Coastal Viewpoints", title_ar: "جولة أودية الجبل الأخضر ووادي الكوف والمطلات الساحلية" }
    ]
  },
  {
    id: "qasr-libya",
    region: "cyrenaica",
    unesco: false,
    name_en: "Qasr Libya",
    name_ar: "قصر ليبيا",
    subtitle_en: "Byzantine Mosaic Masterpieces of Theodorias",
    subtitle_ar: "كنز الفسيفساء البيزنطية في الجبل الأخضر",
    coords: "32.636° N, 21.404° E",
    recommended_days: 1,
    best_season_en: "Mar–Nov",
    best_season_ar: "مارس–نوفمبر",
    gateway_en: "In Jebel Akhdar between Benghazi & Shahat",
    gateway_ar: "في الجبل الأخضر بين بنغازي وشحات",
    access_en: "Eastern Cyrenaica circuit · Ideal en-route cultural stop",
    access_ar: "مسار برقة والشرق · محطة ثقافية مميزة على الطريق",
    tags: ["greek", "culture", "mountain"],
    theme: "east",
    image: "",
    gallery: [],
    summary_en: "Perched in the green hills of Cyrenaica, Qasr Libya preserves 50 extraordinary 6th-century Byzantine floor mosaics — including one of the only ancient depictions of the Lighthouse of Alexandria.",
    summary_ar: "يقع في مرتفعات الجبل الأخضر ويضم متحفاً فريداً لخمسين لوحة فسيفساء بيزنطية من القرن السادس الميلادي، بينها إحدى أندر الرسوم القديمة لمنارة الإسكندرية.",
    highlights_en: [
      "50 luminous 6th-century Byzantine mosaic panels from the East Church",
      "Rare ancient mosaic rendering of the Pharos Lighthouse of Alexandria",
      "Quiet highland museum paired easily with Tolmeita and Cyrene"
    ],
    highlights_ar: [
      "50 لوحة فسيفساء بيزنطية متقنة من الكنيسة الشرقية",
      "رسم فسيفسائي نادر لمنارة الإسكندرية القديمة ورموز العالم القديم",
      "محطة ثقافية هادئة تتكامل مع طلميثة وقورينا"
    ],
    activities: [
      { id: "qasrlibya-mosaics", duration: "2–3 hours", title_en: "Qasr Libya Byzantine Mosaic Museum & Theodorias Ruins", title_ar: "زيارة متحف فسيفساء قصر ليبيا وآثار ثيودورياس" }
    ]
  },
  {
    id: "tobruk",
    region: "cyrenaica",
    unesco: false,
    name_en: "Tobruk",
    name_ar: "طبرق",
    subtitle_en: "Historic Eastern Harbor & WWII Heritage",
    subtitle_ar: "الميناء الشرقي العريق وتاريخ الحرب العالمية الثانية",
    coords: "32.083° N, 23.976° E",
    recommended_days: 1,
    best_season_en: "Mar–Nov",
    best_season_ar: "مارس–نوفمبر",
    gateway_en: "Far-eastern Mediterranean coast (via Benghazi / eastern route)",
    gateway_ar: "أقصى الساحل الشرقي (عبر بنغازي / المسار الشرقي)",
    access_en: "Extended eastern Cyrenaica circuit",
    access_ar: "المسار الشرقي الممتد",
    tags: ["coastal", "culture"],
    theme: "east",
    image: "",
    gallery: [],
    summary_en: "Built around a deep natural Mediterranean harbor near the Egyptian border, Tobruk holds profound 20th-century history from the 1941 Siege of Tobruk alongside dramatic eastern coastal coves.",
    summary_ar: "مدينة ميناء طبيعي عميق على أقصى الساحل الشرقي لليبيا، تشتهر بتاريخها البارز في الحرب العالمية الثانية ومعالمها التذكارية وخلجانها الهادئة.",
    highlights_en: [
      "Commonwealth War Cemetery & German/Italian WWII memorial sites",
      "Historic deep-water natural harbor & Mediterranean coastal cliffs",
      "Meaningful historical extension for extended eastern Libya itineraries"
    ],
    highlights_ar: [
      "المقابر والمعالم التذكارية التاريخية لمعركة طبرق",
      "الميناء الطبيعي العميق والخلجان المتوسطية الشرقية",
      "امتداد تاريخي مميز لبرامج استكشاف شرق ليبيا"
    ],
    activities: [
      { id: "tobruk-history", duration: "Half to full day", title_en: "Tobruk WWII Heritage Memorials & Harbor Tour", title_ar: "جولة تاريخية في معالم طبرق ومينائها العريق" }
    ]
  }
];
