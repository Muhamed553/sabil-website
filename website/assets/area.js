(() => {
  const SHORTLIST_KEY = "sabil_tour_sites";
  const SITES = window.SABIL_LIBYA_SITES || [];

  const byId = (id) => document.getElementById(id);
  const isAr = () => document.documentElement.lang === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const COLLECTIONS = [
    {
      id: "mediterranean-coast",
      group: "mosaic",
      heroImage: "assets/media/leptis-harbor.webp",
      kicker_en: "SABIL TRAVEL · AREA GUIDE",
      kicker_ar: "سبيل للسفر · دليل المناطق",
      title_en: "Mediterranean Coast",
      title_ar: "الساحل المتوسطي الليبي",
      subtitle_en: "1,770 km of uncrowded turquoise shoreline, sunken Greek harbors, and Roman maritime cities.",
      subtitle_ar: "1,770 كيلومتراً من السواحل الفيروزية الهادئة والموانئ الإغريقية الغارقة والمدن الرومانية البحرية.",
      season_en: "Apr – Nov (coastal); Oct – May (ruins)",
      season_ar: "أبريل – نوفمبر (الساحل)؛ أكتوبر – مايو (الآثار)",
      gateway_en: "Tripoli (MJI) & Benghazi (BEN)",
      gateway_ar: "طرابلس (MJI) وبنغازي (BEN)",
      areas: [
        {
          name_en: "Apollonia (Susa) & Sunken Harbor",
          name_ar: "أبولونيا (سوسة) والميناء الغارق",
          location_en: "Eastern Coast · Cyrenaica",
          location_ar: "الساحل الشرقي · برقة",
          coords: "32.898° N, 21.963° E",
          image: "",
          theme: "coast",
          siteId: "apollonia",
          summary_en: "Once the thriving Mediterranean port of ancient Cyrene, Apollonia sits where Byzantine basilicas, sea walls, and submerged docks meet crystalline coves.",
          summary_ar: "كانت ميناء قورينا الإغريقية على المتوسط، وتجمع اليوم بين البازيليكات البيزنطية والأسوار الساحلية والأرصفة الغارقة في مياه شديدة الصفاء.",
          highlights_en: ["Submerged ancient harbor piers", "East & Central Byzantine basilicas", "Seaside Hellenistic theatre", "Turquoise coastal swimming coves"],
          highlights_ar: ["أرصفة الميناء القديم الغارقة", "البازيليكا الشرقية والوسطى البيزنطية", "المسرح الهلنستي المطل على البحر", "خلجان ساحلية بمياه فيروزية صافية"],
        },
        {
          name_en: "Leptis Magna Waterfront & Ancient Roman Harbor",
          name_ar: "واجهة لبدة الكبرى والميناء الروماني الغارق",
          location_en: "Al-Khums Coast · Tripolitania",
          location_ar: "ساحل الخمس · طرابلس الكبرى",
          coords: "32.639° N, 14.290° E",
          image: "assets/media/leptis-harbor.webp",
          theme: "classical",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "The eastern sector of UNESCO-listed Leptis Magna opens directly onto the Mediterranean, pairing the monumental Severan harbor basin with a cliffside amphitheatre and circus.",
          summary_ar: "يمتد القطاع الشرقي من لبدة الكبرى المدرجة في اليونسكو مباشرة نحو المتوسط، حيث يلتقي حوض الميناء السيفيري بالمدرج الدائري ومضمار السباق المطل على البحر.",
          highlights_en: ["Severan harbor quays & lighthouse base", "Coastal Roman amphitheatre", "450-meter seaside circus", "Golden-hour dunes meeting the ruins"],
          highlights_ar: ["أرصفة الميناء السيفيري وقاعدة المنارة", "المدرج الروماني المطل على البحر", "مضمار السباق الساحلي بطول 450 متراً", "التقاء الكثبان الذهبية بالآثار"],
        },
        {
          name_en: "Sabratha Seafront Theatre",
          name_ar: "مسرح صبراتة المطل على البحر",
          location_en: "Western Coast · Tripolitania",
          location_ar: "الساحل الغربي · طرابلس",
          coords: "32.805° N, 12.485° E",
          image: "",
          theme: "coast",
          siteId: "sabratha",
          unesco: true,
          summary_en: "Standing beside crashing Mediterranean waves, Sabratha's three-story marble-columned theatre frames one of North Africa's most dramatic coastal vistas.",
          summary_ar: "ينتصب مسرح صبراتة ذو الطوابق الثلاثة من الأعمدة الرخامية على حافة أمواج المتوسط مباشرة، في أحد أروع المشاهد الأثرية الساحلية بشمال أفريقيا.",
          highlights_en: ["Three-tier coastal theatre backdrop", "Punic Mausoleum of Bes", "Seafront baths & mosaics", "UNESCO maritime trading quarter"],
          highlights_ar: ["واجهة المسرح الساحلي ذات الطوابق الثلاثة", "ضريح بيس البونيقي", "الحمامات الساحلية والفسيفساء", "الحي التجاري البحري التراثي"],
        },
        {
          name_en: "Ras al-Hilal & Green Mountain Coves",
          name_ar: "رأس الهلال وخلجان الجبل الأخضر",
          location_en: "Cyrenaica Coast",
          location_ar: "ساحل برقة",
          coords: "32.875° N, 22.178° E",
          image: "",
          theme: "east",
          siteId: "jebel-akhdar",
          summary_en: "Where forested limestone slopes plunge straight into emerald bays between Susa and Derna, offering coastal pine valleys, waterfalls, and panoramic cliff drives.",
          summary_ar: "حيث تنحدر سفوح الجبل الأخضر المكسوة بالغابات مباشرة نحو الخلجان الزمردية بين سوسة ودرنة، عبر طرق جبلية ساحلية وشلالات طبيعية.",
          highlights_en: ["Forested cliffs meeting clear bays", "Ras al-Hilal waterfall valley", "Scenic coastal highway drives", "Lathrun & coastal Byzantine churches"],
          highlights_ar: ["منحدرات خضراء تعانق الخلجان الصافية", "وادي شلال رأس الهلال", "الطريق الساحلي البانورامي", "كنائس الأثرون الساحلية البيزنطية"],
        },
        {
          name_en: "Ptolemais (Tolmeita) Maritime Ruins",
          name_ar: "بطولمايس (طلميثة) الأثرية الساحلية",
          location_en: "Eastern Coast · Cyrenaica",
          location_ar: "الساحل الشرقي · برقة",
          coords: "32.707° N, 20.952° E",
          image: "",
          theme: "classical",
          siteId: "ptolemais",
          summary_en: "A vast Hellenistic-Roman harbor city stretching from the Green Mountain foothills to the waves, famed for its vaulted cisterns and Villa of the Four Seasons.",
          summary_ar: "مدينة ساحلية هلنستية رومانية شاسعة تمتد من سفوح الجبل الأخضر حتى الشاطئ، وتشتهر بصهاريجها المقبية وفيلا الفصول الأربعة.",
          highlights_en: ["Vaulted Roman public cisterns", "Villa of the Four Seasons", "Colonnaded street & triumphal arch", "Quiet coastal museum & beach"],
          highlights_ar: ["الصهاريج الرومانية المقبية", "فيلا الفصول الأربعة", "الشارع ذو الأعمدة وقوس النصر", "المتحف الساحلي والشاطئ الهادئ"],
        },
        {
          name_en: "Tripoli Waterfront & Red Castle",
          name_ar: "واجهة طرابلس البحرية والسرايا الحمراء",
          location_en: "Tripoli · Capital Coast",
          location_ar: "طرابلس · ساحل العاصمة",
          coords: "32.895° N, 13.180° E",
          image: "",
          theme: "coast",
          siteId: "tripoli",
          summary_en: "The historic maritime heart of the capital where the Red Castle (Assaraya Alhamra) and the 2nd-century Arch of Marcus Aurelius overlook Tripoli harbor.",
          summary_ar: "القلب البحري التاريخي للعاصمة حيث تطل قلعة السرايا الحمراء وقوس ماركوس أوريليوس الروماني على ميناء طرابلس والمدينة القديمة.",
          highlights_en: ["Red Castle overlooking the harbor", "Arch of Marcus Aurelius", "Old Medina sea gates & cafés", "Mediterranean evening corniche"],
          highlights_ar: ["قلعة السرايا الحمراء المطلة على الميناء", "قوس ماركوس أوريليوس", "أبواب المدينة القديمة ومقاهيها", "كورنيش طرابلس المسائي"],
        },
      ],
    },
    {
      id: "ghadames",
      group: "mosaic",
      heroImage: "assets/media/ghadames-mosque-aerial.webp",
      kicker_en: "SABIL TRAVEL · AREA GUIDE",
      kicker_ar: "سبيل للسفر · دليل المناطق",
      title_en: "Ghadames Old Town",
      title_ar: "غدامس القديمة",
      subtitle_en: "Inside the UNESCO 'Pearl of the Desert' — covered lanes, rooftop walkways, painted interiors, palm gardens, and the surrounding erg.",
      subtitle_ar: "في قلب لؤلؤة الصحراء المدرجة باليونسكو — الأزقة المسقوفة وممرات الأسطح والبيوت المزخرفة وبساتين النخيل وكثبان العرق الكبير.",
      season_en: "Oct – Apr",
      season_ar: "أكتوبر – أبريل",
      gateway_en: "Tripoli (MJI) · Overland via Nafusa or charter",
      gateway_ar: "طرابلس (MJI) · براً عبر نفوسة أو طيران خاص",
      areas: [
        {
          name_en: "The Seven Historic Quarters & Covered Alleyways",
          name_ar: "الأحياء السبعة والأزقة المسقوفة",
          location_en: "Old Town Core · UNESCO",
          location_ar: "قلب المدينة القديمة · اليونسكو",
          coords: "30.132° N, 9.497° E",
          image: "assets/media/ghadames-aerial-honeycomb.webp",
          theme: "desert",
          siteId: "ghadames",
          unesco: true,
          summary_en: "A labyrinth of cool, naturally air-conditioned mudbrick and lime-plastered passages linking seven clan neighborhoods, designed for centuries of desert climate resilience.",
          summary_ar: "متاهة من الممرات الطينية الجيرية المسقوفة والباردة طبيعياً، تربط الأحياء السبعة التاريخية وتُعد نموذجاً فريداً للعمارة الصحراوية المستدامة.",
          highlights_en: ["Cool shaded ground-level lanes", "Interconnected rooftop terraces", "Mulberry Square (Tuta) gathering space", "Traditional lime-whitewashed facades"],
          highlights_ar: ["الأزقة الأرضية المظللة والباردة", "ممرات الأسطح المترابطة", "ساحة التوتة التاريخية", "الواجهات الجيرية البيضاء التقليدية"],
        },
        {
          name_en: "Traditional Decorated Ghadames Houses",
          name_ar: "البيوت الغدامسية التقليدية المزخرفة",
          location_en: "Old Town Heritage Houses",
          location_ar: "البيوت التراثية بالمدينة القديمة",
          coords: "30.133° N, 9.498° E",
          image: "assets/media/ghadames-interior.webp",
          theme: "desert",
          siteId: "ghadames",
          unesco: true,
          summary_en: "Step inside multi-level residences famous for crimson geometric wall motifs, recessed brass mirrors, woven palm baskets, and skylight-lit central halls.",
          summary_ar: "اكتشف البيوت متعددة الطوابق الشهيرة بزخارفها الهندسية القرمزية ومراياها النحاسية وسلال السعف المنسوجة وقاعاتها الوسطى المضاءة طبيعياً.",
          highlights_en: ["Hand-painted red & white geometric art", "Skylight-cooled living halls", "Rooftop kitchens & private terraces", "Hosted mint tea & Ghadames hospitality"],
          highlights_ar: ["الزخارف الهندسية الحمراء والبيضاء", "القاعات الوسطى ذات التهوية الطبيعية", "مطابخ الأسطح والشرفات الخاصة", "ضيافة الشاي والمطبخ الغدامسي"],
        },
        {
          name_en: "Arched Doorways, Painted Chambers & Oasis Crafts",
          name_ar: "البوابات المقوّسة والغرف المزخرفة والحرف الغدامسية",
          location_en: "Old Town Artisan & Heritage Quarters",
          location_ar: "أحياء الحرف والبيوت التراثية بغدامس",
          coords: "30.133° N, 9.497° E",
          image: "assets/media/ghadames-painted-door.webp",
          theme: "desert",
          siteId: "ghadames",
          unesco: true,
          summary_en: "Whitewashed arched thresholds opening onto vibrant hand-painted wooden doors, palm-trunk ceilings, brass lanterns, woven palm platters, and traditional Ghadames leatherwork and textiles.",
          summary_ar: "أعتاب جيرية مقوّسة تقود إلى أبواب خشبية ملوّنة يدوياً وأسقف من جذوع النخيل، محاطة بالفوانيس النحاسية وأطباق السعف المنسوجة والمنسوجات والجلود الغدامسية الأصيلة.",
          highlights_en: ["Vibrant hand-painted geometric timber doors", "Palm-trunk & whitewashed lime-plaster arches", "Handwoven palm platters & clay vessels", "Authentic Tuareg & Ghadames heritage crafts"],
          highlights_ar: ["أبواب خشبية مزخرفة بألوان هندسية زاهية", "عقود جيرية بيضاء وأسقف من جذوع النخيل", "أطباق سعف منسوجة يدوياً وأوانٍ فخارية", "حرف غدامسية وتارقية تقليدية أصيلة"],
        },
        {
          name_en: "Ain al-Faras (Mare's Spring) & Palm Oasis",
          name_ar: "عين الفرس وبساتين واحة النخيل",
          location_en: "Oasis Edge · Ghadames",
          location_ar: "أطراف الواحة · غدامس",
          coords: "30.131° N, 9.495° E",
          image: "assets/media/ghadames-ain-alfaras.webp",
          theme: "desert",
          siteId: "ghadames",
          summary_en: "The legendary ancient spring and ingenious water-distribution channels (foggara/gadus) that nourished tens of thousands of date palms and shaded orchard plots.",
          summary_ar: "العين التاريخية الأسطورية وقنوات توزيع المياه التقليدية ونظام القادوس التي روت عشرات الآلاف من أشجار النخيل وبساتين الواحة.",
          highlights_en: ["Historic Mare's Spring basin", "Ancient water-clock (Gadus) canals", "Shaded date-palm orchard paths", "Atiq Mosque & heritage water gates"],
          highlights_ar: ["حوض عين الفرس التاريخي", "قنوات الري ونظام القادوس التراثي", "مسارات بساتين النخيل الظليلة", "الجامع العتيق وبوابات المياه"],
        },
        {
          name_en: "Ras al-Ghul Roman Fort & Old Museum",
          name_ar: "قلعة رأس الغول ومتحف غدامس",
          location_en: "Ghadames Outskirts",
          location_ar: "مشارف غدامس",
          coords: "30.129° N, 9.488° E",
          image: "",
          theme: "classical",
          siteId: "ghadames",
          summary_en: "Ruins of ancient Cydamus — the Roman frontier outpost guarding trans-Saharan caravan routes — paired with Ghadames' museum of Tuareg and oasis craft.",
          summary_ar: "بقايا «سيداموس» الرومانية التي حرست طرق القوافل العابرة للصحراء، إلى جانب متحف غدامس للتراث الصحراوي والحرف التقليدية.",
          highlights_en: ["Roman Cydamus frontier masonry", "Pre-Islamic stone funerary towers (Al-Asnam)", "Ethnographic & caravan artifacts", "Panoramic oasis outlook"],
          highlights_ar: ["آثار حصن سيداموس الروماني", "الأبراج الجنائزية القديمة (الأصنام)", "مقتنيات القوافل والحرف التراثية", "إطلالة بانورامية على الواحة"],
        },
        {
          name_en: "Great Eastern Erg Dunes (Tri-Border Sands)",
          name_ar: "كثبان العرق الشرقي الكبير",
          location_en: "15 km West of Ghadames",
          location_ar: "15 كم غرب غدامس",
          coords: "30.155° N, 9.410° E",
          image: "assets/media/sahara-erg-dunes.webp",
          theme: "desert",
          siteId: "ghadames",
          summary_en: "Sculpted golden sand dunes rolling right up to the Tunisian and Algerian tri-border edge — ideal for late-afternoon 4x4 excursions, sunset tea, and desert stargazing.",
          summary_ar: "كثبان رملية ذهبية ممتدة قرب المثلث الحدودي، مثالية لرحلات الدفع الرباعي وقت الغروب وتناول الشاي على الرمال ومراقبة النجوم.",
          highlights_en: ["4x4 dune ridge drive at sunset", "Tuareg desert tea & firelight dinner", "Tri-border Sahara horizon", "Zero light-pollution stargazing"],
          highlights_ar: ["جولة دفع رباعي فوق الكثبان عند الغروب", "شاي صحراوي وعشاء على نار الحطب", "أفق الصحراء عند المثلث الحدودي", "مراقبة النجوم في سماء صافية"],
        },
      ],
    },
    {
      id: "nafusa-mountains",
      group: "mosaic",
      heroImage: "assets/media/nafusa-valley-village.webp",
      kicker_en: "SABIL TRAVEL · AREA GUIDE",
      kicker_ar: "سبيل للسفر · دليل المناطق",
      title_en: "Nafusa Mountains",
      title_ar: "جبل نفوسة",
      subtitle_en: "Dramatic limestone escarpments, hilltop Amazigh stone villages, ancient olive presses, and troglodyte heritage stretching southwest from Tripoli.",
      subtitle_ar: "جروف جيرية شاهقة وقرى أمازيغية حجرية على قمم الجبال ومعاصر زيتون تاريخية وبيوت محفورة تمتد جنوب غرب طرابلس.",
      season_en: "Oct – May",
      season_ar: "أكتوبر – مايو",
      gateway_en: "Tripoli (MJI) · 1.5 to 3.5 hrs overland",
      gateway_ar: "طرابلس (MJI) · 1.5 إلى 3.5 ساعة براً",
      areas: [
        {
          name_en: "Kabaw & Cliffside Escarpment Villages",
          name_ar: "كاباو وقرى الجرف الجبلي",
          location_en: "Western Nafusa Escarpment",
          location_ar: "الجرف الغربي لجبل نفوسة",
          coords: "31.842° N, 11.335° E",
          image: "assets/media/nafusa-canyon-aerial.webp",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "Perched dramatically on a rocky spur above deep wadis, old Kabaw combines multi-level vaulted stone granaries with winding alleyways and sweeping canyon views.",
          summary_ar: "تتربع كاباو القديمة على حافة صخرية فوق أودية عميقة، وتجمع بين قصرها الحجري متعدد الطوابق والأزقة المتعرجة والإطلالات الجبلية الخلابة.",
          highlights_en: ["Qasr Kabaw fortified granary", "Steep stone cliffside old town", "Wadi canyon photographic viewpoints", "Traditional Amazigh stone masonry"],
          highlights_ar: ["قصر كاباو التراثي المحصّن", "البلدة الحجرية على حافة الجرف", "نقاط تصوير بانورامية للوادي", "العمارة الحجرية الأمازيغية الأصيلة"],
        },
        {
          name_en: "Yafran, Jadu & Tirmisa Ridge",
          name_ar: "يفرن وجادو وقمة ترميزة",
          location_en: "Central Jebel Nafusa",
          location_ar: "وسط جبل نفوسة",
          coords: "32.063° N, 12.528° E",
          image: "assets/media/nafusa-valley-village.webp",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "The cultural heart of the escarpment — ruined hilltop stone villages, terraced fig and olive groves, underground oil presses, and warm local guesthouses.",
          summary_ar: "القلب الثقافي للجبل حيث تتعانق القرى الحجرية العتيقة مع مدرجات التين والزيتون ومعاصر الزيت الجبلية وبيوت الضيافة التقليدية.",
          highlights_en: ["Tirmisa abandoned ridge village", "Old Jadu stone quarters & mosques", "Ancient underground olive oil presses", "Panoramic Gefara Plain sunsets"],
          highlights_ar: ["قرية ترميزة الجبلية التاريخية", "أحياء جادو القديمة ومساجدها العتيقة", "معاصر زيت الزيتون الجبلية التراثية", "غروب الشمس فوق سهل الجفارة"],
        },
        {
          name_en: "Qasr Al-Hajj & Foothill Oasis Belt",
          name_ar: "قصر الحاج وحزام السفح",
          location_en: "Northern Escarpment Base",
          location_ar: "سفح الجبل الشمالي",
          coords: "32.036° N, 12.164° E",
          image: "assets/media/qasr-al-hajj-aerial.webp",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "Rising from the plains below the mountain wall, Qasr Al-Hajj is Libya's most iconic circular mud-and-stone granary with 114 chambers built in the 12th–13th century.",
          summary_ar: "ينهض عند سفح الجبل كأشهر قصر دائري في ليبيا مبني من الحجر والطين، ويضم 114 حجرة تخزين تعود إلى القرن الثاني عشر والثالث عشر.",
          highlights_en: ["114-chamber circular courtyard", "12th-century architectural geometry", "Natural gateway from Tripoli to Nafusa", "Dramatic morning light & aerial views"],
          highlights_ar: ["فناء دائري يضم 114 حجرة", "هندسة معمارية من القرن الثاني عشر", "البوابة الطبيعية من طرابلس نحو الجبل", "إضاءة صباحية ساحرة للتصوير"],
        },
        {
          name_en: "Nalut Citadel & Old Medina",
          name_ar: "قلعة نالوت والمدينة القديمة",
          location_en: "Far Western Nafusa · En route to Ghadames",
          location_ar: "أقصى غرب نفوسة · طريق غدامس",
          coords: "31.868° N, 10.981° E",
          image: "assets/media/qasr-sunrise-citadel.webp",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "Crowning the western rim of Jebel Nafusa, Nalut's honeycomb granary complex contains over 400 stacked storage rooms overlooking the desert approaches toward Ghadames.",
          summary_ar: "تتوّج الحافة الغربية لجبل نفوسة بقصرها الشهير الذي يضم أكثر من 400 حجرة متراصة تشرف على الطرق الصحراوية المتجهة نحو غدامس.",
          highlights_en: ["400+ vaulted cells on six tiers", "Old Nalut hilltop stone lanes", "Dinosaur fossil & regional museum", "Essential overnight stop before Ghadames"],
          highlights_ar: ["أكثر من 400 حجرة على ستة مستويات", "أزقة نالوت القديمة الحجرية", "متحف نالوت الإقليمي والأحافير", "محطة رئيسية مثالية قبل غدامس"],
        },
        {
          name_en: "Gharyan Troglodyte Houses & Pottery Workshops",
          name_ar: "غريان — البيوت المحفورة وفخار الجبل",
          location_en: "Eastern Nafusa Gateway",
          location_ar: "البوابة الشرقية لجبل نفوسة",
          coords: "32.172° N, 13.020° E",
          image: "",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "Only 80 km south of Tripoli, Gharyan is renowned for sunken underground courtyard homes carved into clay earth and generations of hand-thrown glazed mountain ceramics.",
          summary_ar: "على بُعد 80 كم فقط جنوب طرابلس، تشتهر غريان ببيوتها المحفورة تحت الأرض حول أفنية مركزية، وبورش الفخار الجبلي التقليدي المزجج.",
          highlights_en: ["Traditional sunken courtyard homes", "Active family ceramic & pottery kilns", "Scenic mountain pass ascent", "Easy day trip or Nafusa loop start"],
          highlights_ar: ["البيوت المحفورة حول الأفنية الداخلية", "ورش وأفران الفخار الجبلي العريقة", "طريق صعود جبلي خلاب", "نقطة بداية مثالية لجولات جبل نفوسة"],
        },
      ],
    },
    {
      id: "historic-granaries",
      group: "mosaic",
      heroImage: "assets/media/qasr-kabaw-arches.webp",
      kicker_en: "SABIL TRAVEL · AREA GUIDE",
      kicker_ar: "سبيل للسفر · دليل المناطق",
      title_en: "Historic Granaries (Qusur)",
      title_ar: "القصور التراثية (قصور التخزين)",
      subtitle_en: "Centuries-old fortified communal granaries built by mountain communities to protect grain, olive oil, and figs across Jebel Nafusa.",
      subtitle_ar: "قصور تخزين جماعية محصّنة تعود لقرون، شيّدتها مجتمعات جبل نفوسة لحفظ الحبوب وزيت الزيتون والتين بأسلوب معماري فريد.",
      season_en: "Oct – May",
      season_ar: "أكتوبر – مايو",
      gateway_en: "Tripoli (MJI) · Multi-qasr heritage trail",
      gateway_ar: "طرابلس (MJI) · مسار القصور التراثية",
      areas: [
        {
          name_en: "Qasr Kabaw — Vaulted Sandstone Arches",
          name_ar: "قصر كاباو — العقود الحجرية المقبية",
          location_en: "Kabaw · Jebel Nafusa",
          location_ar: "كاباو · جبل نفوسة",
          coords: "31.842° N, 11.335° E",
          image: "assets/media/qasr-kabaw-arches.webp",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "Renowned for its dramatic multi-story barrel-vaulted corridors and sunlit sandstone arches, Qasr Kabaw preserves roughly 360 storage chambers in a tight defensive ring.",
          summary_ar: "يشتهر بممراته المقبية متعددة الطوابق وعقوده الحجرية الغارقة في الضوء، ويضم نحو 360 حجرة تخزين ضمن حلقة دفاعية متماسكة.",
          highlights_en: ["Iconic stacked stone archways", "360 vaulted ghorfa storage cells", "Central open courtyard", "Wooden olive-trunk climbing pegs"],
          highlights_ar: ["عقود وأقواس حجرية متراصة", "نحو 360 حجرة تخزين مقبية", "فناء داخلي مركزي مفتوح", "سلالم وجذوع زيتون تاريخية للتسلق"],
        },
        {
          name_en: "Qasr Al-Hajj — The 114-Chamber Circle",
          name_ar: "قصر الحاج — الدائرة ذات 114 حجرة",
          location_en: "Al-Hajj Foothills · Nafusa",
          location_ar: "سفح قصر الحاج · نفوسة",
          coords: "32.036° N, 12.164° E",
          image: "assets/media/qasr-al-hajj-aerial.webp",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "Built as a perfectly unified circular fortress with 114 storage rooms symbolizing the surahs of the Quran, Qasr Al-Hajj is one of North Africa's cleanest architectural masterpieces.",
          summary_ar: "شُيّد كحصن دائري متكامل يضم 114 حجرة، ويُعد من أبدع روائع العمارة الطينية والحجرية التقليدية في شمال أفريقيا.",
          highlights_en: ["Monumental circular footprint", "Single guarded arched entrance", "Layered three-story earthen vaults", "Unmatched architectural photography"],
          highlights_ar: ["مخطط دائري متناسق فريد", "مدخل وحيد مقوس ومحصّن", "ثلاثة طوابق من العقود الطينية", "موقع استثنائي لتصوير العمارة"],
        },
        {
          name_en: "Qasr Nalut — Six-Tier Hilltop Citadel",
          name_ar: "قصر نالوت — قلعة القمة السداسية",
          location_en: "Nalut · Western Nafusa",
          location_ar: "نالوت · غرب نفوسة",
          coords: "31.868° N, 10.981° E",
          image: "assets/media/qasr-sunrise-citadel.webp",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "The oldest and largest granary in the western mountains (dating back to the 11th century), rising like a sculpted honeycomb fortress across a rocky ridge.",
          summary_ar: "أقدم وأكبر قصور التخزين في غرب الجبل (يعود إلى القرن الحادي عشر)، وينهض كقلعة منحوتة متراصة فوق قمة صخرية شاهقة.",
          highlights_en: ["11th-century origins", "Over 400 family storage rooms", "Labyrinthine upper-tier walkways", "Sweeping sunrise views over the plains"],
          highlights_ar: ["جذور تعود إلى القرن الحادي عشر", "أكثر من 400 حجرة تخزين عائلية", "ممرات علوية متشابكة", "إطلالات شروق ساحرة على السهل"],
        },
        {
          name_en: "Qasr Tirmisa & Jadu Cliffside Fortresses",
          name_ar: "قصر ترميزة وقصور جادو الجبلية",
          location_en: "Jadu Plateau · Nafusa",
          location_ar: "هضبة جادو · نفوسة",
          coords: "31.955° N, 12.025° E",
          image: "assets/media/nafusa-valley-village.webp",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "Atmospheric hilltop granary-villages balancing on narrow limestone ridges around Jadu, where residential quarters, watchtowers, and olive mills merge into the rock.",
          summary_ar: "قرى وقصور حجرية مهيبة تتوازن فوق حواف جيرية ضيقة حول جادو، حيث تندمج المساكن وأبراج المراقبة ومعاصر الزيتون مع الصخر.",
          highlights_en: ["Dramatic cliff-edge village skyline", "Traditional family olive presses", "Quiet heritage walking trails", "Authentic mountain hospitality"],
          highlights_ar: ["أفق قرية حجرية على حافة الجرف", "معاصر زيتون عائلية تقليدية", "مسارات مشي تراثية هادئة", "ضيافة جبلية أصيلة"],
        },
        {
          name_en: "Qasr Al-Jowsh & Western Escarpment Chain",
          name_ar: "قصر الجوش وسلسلة حصون الغرب",
          location_en: "Al-Jowsh & Shakshuk Corridor",
          location_ar: "محور الجوش وشكشوك",
          coords: "32.002° N, 11.610° E",
          image: "assets/media/nafusa-canyon-aerial.webp",
          theme: "mountain",
          siteId: "jebel-nafusa",
          summary_en: "Lesser-known foothill and canyon-edge granaries connecting Al-Hajj to Kabaw, rewarding travelers who take the scenic backroad between oasis palms and mountain walls.",
          summary_ar: "قصور سفح أقل شهرة تربط قصر الحاج بكاباو، وتكافئ الزوار على الطريق التراثي الهادئ بين بساتين النخيل والجدران الجبلية.",
          highlights_en: ["Quiet off-the-beaten-path qusur", "Palm springs at the cliff base", "Scenic link between Al-Hajj & Kabaw", "Ideal for heritage & film teams"],
          highlights_ar: ["قصور هادئة بعيداً عن الزحام", "عيون نخيل عند قاعدة الجرف", "رابط خلاب بين قصر الحاج وكاباو", "مواقع مثالية للتصوير الوثائقي"],
        },
      ],
    },
    {
      id: "tripoli-west",
      group: "region",
      heroImage: "assets/media/hero-heritage.webp",
      kicker_en: "SABIL TRAVEL · REGIONAL AREAS",
      kicker_ar: "سبيل للسفر · مناطق الرحلة",
      title_en: "Tripoli & the Western Coastline",
      title_ar: "طرابلس والساحل الغربي",
      subtitle_en: "Explore the living quarters of Libya's Mediterranean capital alongside the classical coastal corridors stretching east and west.",
      subtitle_ar: "استكشف أحياء العاصمة المتوسطية العريقة مع الامتداد الساحلي التاريخي شرقاً وغرباً.",
      season_en: "Year-round (best Oct – May)",
      season_ar: "على مدار العام (الأفضل أكتوبر – مايو)",
      gateway_en: "Mitiga International Airport (MJI)",
      gateway_ar: "مطار معيتيقة الدولي (MJI)",
      areas: [
        {
          name_en: "Tripoli Old Medina & Traditional Souqs",
          name_ar: "المدينة القديمة بطرابلس والأسواق التراثية",
          location_en: "Central Tripoli",
          location_ar: "وسط طرابلس",
          coords: "32.899° N, 13.178° E",
          image: "",
          theme: "coast",
          siteId: "tripoli",
          summary_en: "Walk through Ottoman alleys, coppersmith lanes, textile arcades, historic caravanserais (funduqs), and fragrant spice markets inside Tripoli's walled historic core.",
          summary_ar: "تجول بين الأزقة العثمانية وسوق النحاسين والقماش والفنادق التاريخية وأسواق التوابل في قلب طرابلس المسوّرة.",
          highlights_en: ["Souq al-Mushir & Souq al-Turk", "Traditional coppersmith & weaving lanes", "Historic caravanserai courtyards", "Artisanal cafes & rooftop terraces"],
          highlights_ar: ["سوق المشير وسوق الترك", "أزقة النحاسين والمنسوجات التقليدية", "أفنية الفنادق التاريخية", "المقاهي التراثية وشرفات الأسطح"],
        },
        {
          name_en: "Red Castle (Assaraya Alhamra) & Martyrs' Square",
          name_ar: "السرايا الحمراء وميدان الشهداء",
          location_en: "Tripoli Waterfront",
          location_ar: "واجهة طرابلس البحرية",
          coords: "32.895° N, 13.180° E",
          image: "",
          theme: "classical",
          siteId: "tripoli",
          summary_en: "Tripoli's monumental fortress complex rising above the waterfront, housing vaulted courtyards, fountains, and Libya's premier national archaeological collection.",
          summary_ar: "القلعة التاريخية المهيبة المطلة على البحر، بأفنيتها المقبية ونوافيرها ومتحفها الوطني الغني بالآثار الليبية.",
          highlights_en: ["Multi-era fortress ramparts & courts", "National Museum heritage galleries", "Overlooks Martyrs' Square & harbor", "Iconic starting point for Tripoli walks"],
          highlights_ar: ["أسوار وأفنية القلعة متعددة العصور", "قاعات المتحف الوطني التراثية", "إطلالة على ميدان الشهداء والميناء", "نقطة انطلاق جولات طرابلس"],
        },
        {
          name_en: "Arch of Marcus Aurelius & Gurgi Mosque Quarter",
          name_ar: "قوس ماركوس أوريليوس وحي جامع قرجي",
          location_en: "Northern Old Medina · Tripoli",
          location_ar: "شمال المدينة القديمة · طرابلس",
          coords: "32.900° N, 13.176° E",
          image: "",
          theme: "classical",
          siteId: "tripoli",
          summary_en: "Where ancient Roman Oea meets 19th-century Ottoman tilework — the marble quadrifrons arch stands steps from the exquisitely decorated Gurgi Mosque and former consulates.",
          summary_ar: "حيث تلتقي أويا الرومانية بجماليات الزليج العثماني؛ يقف القوس الرخامي على خطوات من جامع قرجي المزخرف والقصور الدبلوماسية القديمة.",
          highlights_en: ["165 AD marble Arch of Marcus Aurelius", "Gurgi Mosque octagonal minaret & tiles", "Historic Karamanli House Museum", "Old waterfront diplomatic quarter"],
          highlights_ar: ["قوس ماركوس أوريليوس الرخامي (165م)", "مئذنة وزليج جامع قرجي", "متحف حوش القره مانلي التاريخي", "حي القنصليات القديم"],
        },
        {
          name_en: "Leptis Magna (Al-Khums Coast)",
          name_ar: "لبدة الكبرى (ساحل الخمس)",
          location_en: "120 km East of Tripoli",
          location_ar: "120 كم شرق طرابلس",
          coords: "32.639° N, 14.290° E",
          image: "assets/media/leptis-theatre.webp",
          theme: "classical",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "An easy coastal day excursion from Tripoli to the grandest Roman city in the Mediterranean — complete with Severan Basilica, forum, baths, theatre, and harbor.",
          summary_ar: "رحلة ساحلية مريحة من طرابلس إلى أعظم المدن الرومانية في المتوسط، ببازيليكتها السيفيرية ومنتداها وحماماتها ومسرحها ومينائها.",
          highlights_en: ["Arch of Septimius Severus", "Hadrianic Baths & Severan Forum", "Roman Theatre & Market", "UNESCO World Heritage site"],
          highlights_ar: ["قوس سبتيموس سيفيروس", "حمامات هادريان والمنتدى السيفيري", "المسرح الروماني والسوق", "موقع تراث عالمي لليونسكو"],
        },
        {
          name_en: "Sabratha (Western Coastal Highway)",
          name_ar: "صبراتة (الساحل الغربي)",
          location_en: "70 km West of Tripoli",
          location_ar: "70 كم غرب طرابلس",
          coords: "32.805° N, 12.485° E",
          image: "",
          theme: "coast",
          siteId: "sabratha",
          unesco: true,
          summary_en: "One hour west of Tripoli along the Mediterranean road, famed for its soaring colonnaded theatre and Punic-Roman harbor ruins.",
          summary_ar: "على بُعد ساعة غرب طرابلس على الطريق الساحلي، وتشتهر بمسرحها الروماني الشاهق ومينائها البونيقي الروماني.",
          highlights_en: ["Monumental seafront Roman theatre", "Temple of Isis & Capitolium", "Punic Mausoleum of Bes", "Roman Mosaic Museum"],
          highlights_ar: ["المسرح الروماني الشاهق على البحر", "معبد إيزيس والكابيتوليوم", "ضريح بيس البونيقي", "متحف الفسيفساء الرومانية"],
        },
      ],
    },
    {
      id: "leptis-sabratha",
      group: "region",
      heroImage: "assets/media/leptis-macellum-sunset.webp",
      kicker_en: "SABIL TRAVEL · CLASSICAL HERITAGE",
      kicker_ar: "سبيل للسفر · التراث الكلاسيكي",
      title_en: "Leptis Magna & Sabratha",
      title_ar: "لبدة الكبرى وصبراتة",
      subtitle_en: "Two UNESCO World Heritage Roman cities along the Tripolitanian coast — explore every monumental zone inside both archaeological parks.",
      subtitle_ar: "مدينتان رومانيتان مدرجتان على قائمة التراث العالمي لليونسكو على ساحل طرابلس — استكشف أبرز القطاعات الأثرية داخل كل منهما.",
      season_en: "Oct – May",
      season_ar: "أكتوبر – مايو",
      gateway_en: "Tripoli (MJI) · 1–2 hrs coastal highway",
      gateway_ar: "طرابلس (MJI) · 1 إلى 2 ساعة على الطريق الساحلي",
      areas: [
        {
          name_en: "Arch of Septimius Severus",
          name_ar: "قوس سيبتيموس سيفيروس",
          location_en: "Leptis Magna · Monumental Crossroads",
          location_ar: "لبدة الكبرى · التقاطع التذكاري",
          coords: "32.635° N, 14.289° E",
          image: "assets/media/leptis-severus-aerial.webp",
          theme: "classical",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "Stand beneath the four-way triumphal Arch of Septimius Severus (203 AD), erected at the intersection of the Cardo and Decumanus to celebrate the Roman emperor born in Leptis Magna.",
          summary_ar: "قف تحت قوس النصر الرباعي للإمبراطور سيبتيموس سيفيروس (203م)، المشيّد عند تقاطع الشارعين الرئيسيين تكريماً للإمبراطور الروماني المولود في لبدة الكبرى.",
          highlights_en: ["203 AD four-way triumphal tetrapylon", "Detailed Severan carved marble reliefs", "Intersection of the Cardo & Decumanus", "Monumental tribute to Leptis Magna's native emperor"],
          highlights_ar: ["قوس نصر رباعي يعود إلى عام 203م", "نقوش رخامية سيفيرية متقنة", "تقاطع الشارعين الرئيسيين في المدينة", "معلم تذكاري للإمبراطور المولود في لبدة"],
        },
        {
          name_en: "Severan Basilica",
          name_ar: "البازيليكا السيفيرية",
          location_en: "Leptis Magna · UNESCO",
          location_ar: "لبدة الكبرى · اليونسكو",
          coords: "32.637° N, 14.289° E",
          image: "assets/media/leptis-severan-basilica.webp",
          theme: "classical",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "The imperial centerpiece built by Libya-born Emperor Septimius Severus — monumental carved pilasters, marble colonnades, and the vast Medusa-medallion Severan Forum facing the Mediterranean.",
          summary_ar: "القلب الإمبراطوري الذي شيده الإمبراطور الليبي سبتيموس سيفيروس، بدعاماته المنحوتة وأعمدته الرخامية ومنتداه السيفيري المطل على البحر المتوسط.",
          highlights_en: ["Monumental carved marble pilasters", "Severan Forum Medusa reliefs", "Grand Severan Basilica apses", "Colonnaded street toward the port"],
          highlights_ar: ["دعامات رخامية سيفيرية منحوتة", "نقوش الميدوسا في المنتدى السيفيري", "حنايا البازيليكا السيفيرية الكبرى", "الشارع ذو الأعمدة نحو الميناء"],
        },
        {
          name_en: "The Roman Theatre of Leptis Magna",
          name_ar: "المسرح الروماني في لبدة الكبرى",
          location_en: "Leptis Magna · Sea-Facing Quarter",
          location_ar: "لبدة الكبرى · القطاع المطل على البحر",
          coords: "32.638° N, 14.291° E",
          image: "assets/media/leptis-theatre.webp",
          theme: "classical",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "Built in 1–2 AD with marble colonnades rising behind a sweeping limestone semicircular auditorium, framing blue Mediterranean horizons from its upper tiers.",
          summary_ar: "شُيّد مطلع القرن الأول الميلادي بصفوف أعمدته الرخامية ومدرجاته الحجرية نصف الدائرية التي تطل من صفوفها العليا على أفق المتوسط الأزرق.",
          highlights_en: ["Restored marble colonnaded stage", "Steep semicircular limestone cavea", "Temple of Ceres crowning the upper rim", "Sea-breeze acoustics & golden-hour views"],
          highlights_ar: ["واجهة المسرح ذات الأعمدة الرخامية", "المدرجات الحجرية نصف الدائرية", "معبد سيريس في أعلى المدرج", "صوتيات رائعة وإطلالة بحرية آسرة"],
        },
        {
          name_en: "Roman Market (Macellum)",
          name_ar: "السوق الروماني (الماسيلوم)",
          location_en: "Leptis Magna · Commercial Heart",
          location_ar: "لبدة الكبرى · القلب التجاري",
          coords: "32.638° N, 14.293° E",
          image: "assets/media/leptis-macellum-sunset.webp",
          theme: "classical",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "Dedicated in 8 BC by local magistrate Annobal Tapapius Rufus, Leptis Magna's bustling colonnaded marketplace centers on twin octagonal pavilions surrounded by carved stone merchant stalls and official linear measurement standards.",
          summary_ar: "شُيّد السوق الروماني عام 8 ق.م ليكون القلب التجاري النابض للبدة الكبرى، ويتوسطه جناحان مثمّنان محاطان برواق من الأعمدة وطاولات التجار الحجرية ولوحة المقاييس الرسمية القديمة.",
          highlights_en: ["Twin octagonal Roman Macellum pavilions", "Carved Roman, Punic & Ptolemaic measurement slab", "Colonnaded rectangular market courtyard", "Original stone merchant counters & Latin-Punic inscriptions"],
          highlights_ar: ["الجناحان المثمّنان الشهيران في السوق الروماني", "لوحة المقاييس والأطوال الرومانية والبونيقية المنحوتة", "ساحة السوق المستطيلة المحاطة بالأعمدة", "طاولات التجار الحجرية والنقوش اللاتينية والبونيقية"],
        },
        {
          name_en: "Hadrianic Baths",
          name_ar: "حمامات هادريان",
          location_en: "Leptis Magna · Imperial Bath Complex",
          location_ar: "لبدة الكبرى · مجمع الحمامات الإمبراطوري",
          coords: "32.635° N, 14.292° E",
          image: "",
          theme: "classical",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "Inaugurated in 126–127 AD under Emperor Hadrian, this vast imperial bath complex ranks among the largest outside Rome — featuring a grand open-air swimming pool (natatio), marble-clad frigidarium, heated caldarium halls, and an expansive exercise palaestra.",
          summary_ar: "افتُتحت عام 126–127م في عهد الإمبراطور هادريان، وتُعدّ من أضخم مجمعات الحمامات الإمبراطورية خارج روما، بمسبحها المكشوف الكبير وقاعاتها الرخامية الباردة والدافئة والساخنة وساحة الرياضة الملحقة بها.",
          highlights_en: ["Monumental open-air natatio swimming pool", "Grand marble-lined frigidarium & vaulted baths", "Heated tepidarium & caldarium hypocaust chambers", "Adjacent colonnaded palaestra exercise courtyard"],
          highlights_ar: ["المسبح الإمبراطوري المكشوف الضخم", "قاعة الحمام البارد المكسوّة بالرخام والأعمدة", "غرف التدفئة السفلية للحمام الدافئ والساخن", "ساحة التمارين الرياضية المحاطة بالأروقة"],
        },
        {
          name_en: "Arch of Trajan & Paved Cardo Maximus",
          name_ar: "قوس تراجان والشارع الروماني المرصوف",
          location_en: "Leptis Magna · Historic Thoroughfare",
          location_ar: "لبدة الكبرى · المحور التاريخي",
          coords: "32.637° N, 14.292° E",
          image: "assets/media/leptis-arch-trajan.webp",
          theme: "classical",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "Walk beneath the limestone Arch of Trajan (109–110 AD) along original Roman flagstone paving lined with fluted columns, honorific inscriptions, and ancient gateways.",
          summary_ar: "سِر تحت قوس تراجان الحجري (109–110م) فوق البلاط الروماني الأصلي المحاط بالأعمدة المخدّدة والنقوش التذكارية والبوابات العريقة.",
          highlights_en: ["109 AD limestone Arch of Trajan", "Original paved Cardo Maximus flagstones", "Fluted Corinthian colonnade remains", "Direct axis to the Old Forum & port"],
          highlights_ar: ["قوس تراجان الحجري (109م)", "بلاط الشارع الروماني الأصلي", "بقايا الأعمدة الكورنثية المخدّدة", "المحور المباشر نحو المنتدى القديم والميناء"],
        },
        {
          name_en: "Roman Amphitheatre & Seaside Circus",
          name_ar: "المدرج الروماني ومضمار السباق الساحلي",
          location_en: "Leptis Magna · Eastern Coastal Zone",
          location_ar: "لبدة الكبرى · القطاع الساحلي الشرقي",
          coords: "32.633° N, 14.307° E",
          image: "",
          theme: "coast",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "Explore Leptis Magna's 16,000-seat sunken coastal amphitheatre carved into a natural limestone quarry, linked directly to the 450-meter seaside Roman circus overlooking the Mediterranean.",
          summary_ar: "استكشف المدرج الدائري الساحلي في لبدة الكبرى الذي يتسع لـ16 ألف متفرج والمنحوت في مقلع حجري طبيعي، والمتصل مباشرة بمضمار السباق الروماني المطل على البحر بطول 450 متراً.",
          highlights_en: ["16,000-seat sunken gladiator amphitheatre", "450-meter beachfront Roman chariot circus", "Carved into a natural coastal limestone basin", "Panoramic Mediterranean coastal views"],
          highlights_ar: ["مدرج دائري يتسع لـ 16 ألف متفرج", "مضمار سباق عربات ساحلي بطول 450 متراً", "منحوت في حوض حجري ساحلي طبيعي", "إطلالات بحرية بانورامية على المتوسط"],
        },
        {
          name_en: "Ancient Roman Harbor & Sunken Lighthouse Pier",
          name_ar: "الميناء الروماني القديم ورصيف المنارة الغارق",
          location_en: "Leptis Magna · Mediterranean Port",
          location_ar: "لبدة الكبرى · الميناء المتوسطي",
          coords: "32.639° N, 14.298° E",
          image: "assets/media/leptis-harbor.webp",
          theme: "coast",
          siteId: "leptis-magna",
          unesco: true,
          summary_en: "Expanded under Emperor Septimius Severus into one of antiquity's grandest artificial harbors, where massive cut-stone quays, mooring blocks, and lighthouse foundations remain visible beneath turquoise waters.",
          summary_ar: "وسّعه الإمبراطور سبتيموس سيفيروس ليصبح أحد أعظم الموانئ الاصطناعية في العالم القديم، حيث لا تزال الأرصفة الحجرية الضخمة وقاعدة المنارة ظاهرة بوضوح تحت المياه الفيروزية.",
          highlights_en: ["Submerged Roman stone quays & masonry", "Severan lighthouse & harbor mole ruins", "Crystal-clear Mediterranean shallows", "Historic commercial heart of Roman Africa"],
          highlights_ar: ["الأرصفة والكتل الحجرية الرومانية الغارقة", "آثار المنارة وحاجز الأمواج السيفيري", "مياه متوسطية فيروزية شديدة الصفاء", "القلب التجاري البحري لأفريقيا الرومانية"],
        },
        {
          name_en: "Signature Experience: Traditional Libyan Tea Workshop",
          name_ar: "تجربة مميزة: ورشة الشاي الليبي التقليدي",
          location_en: "On Demand — Leptis Magna",
          location_ar: "حسب الطلب — لبدة الكبرى",
          price_en: "$35 / person",
          price_ar: "35$ للشخص",
          coords: "32.638° N, 14.291° E",
          image: "assets/media/leptis-tea-workshop.webp?v=2",
          theme: "classical",
          siteId: "leptis-magna",
          summary_en: "Gather on traditional woven carpets at the ruins for an intimate, hands-on masterclass in Libyan hospitality. Learn the art of the high-pour (al-kashka) from a local tea master, brew the ceremonial three rounds, and enjoy freshly frothed tea served with roasted peanuts.",
          summary_ar: "اجتمع على السجاد الليبي المنسوج في رحاب الآثار لخوض تجربة عملية دافئة في فنون الضيافة الليبية. تعلّم مهارة «الكشكشة» (الصبّ المرتفع) على يد خبير شاي محلي، وحضّر الدورات الثلاث التقليدية، واستمتع بالشاي ذي الرغوة الطازجة مع الفول السوداني المحمّص.",
          highlights_en: ["Duration: 1 hour · Group: 2–10 guests", "Local tea master demonstration & al-kashka high-pour", "Includes ceremonial 3-round tasting, roasted peanuts, snacks & souvenir"],
          highlights_ar: ["المدة: ساعة واحدة · المجموعة: 2–10 ضيوف", "عرض عملي لخبير شاي محلي ومهارة الصبّ المرتفع (الكشكشة)", "تشمل تذوّق الدورات الثلاث والفول السوداني والضيافة وتذكاراً خاصاً"],
        },
        {
          name_en: "Sabratha Grand Theatre & Seafront Quarter",
          name_ar: "مسرح صبراتة الكبير والحي الساحلي",
          location_en: "Sabratha · UNESCO",
          location_ar: "صبراتة · اليونسكو",
          coords: "32.805° N, 12.485° E",
          image: "",
          theme: "classical",
          siteId: "sabratha",
          unesco: true,
          summary_en: "Rising three stories high with 108 Corinthian columns, Sabratha's restored scaenae frons stage wall and carved mythological reliefs are an icon of classical antiquity.",
          summary_ar: "يرتفع لثلاثة طوابق تزينها 108 أعمدة كورنثية، ويُعد جدار المسرح المرمّم ونقوشه الرخامية أيقونة خالدة للعمارة الكلاسيكية.",
          highlights_en: ["Three-story colonnaded stage wall", "Carved marble pulpitum reliefs", "Temple of Isis by the sea", "Adjacent Roman bath houses"],
          highlights_ar: ["واجهة المسرح ذات الطوابق الثلاثة", "نقوش المنصة الرخامية المنحوتة", "معبد إيزيس المطل على البحر", "الحمامات الرومانية المجاورة"],
        },
        {
          name_en: "Sabratha Forum, Punic Mausoleum & Museums",
          name_ar: "منتدى صبراتة وضريح بيس والمتاحف",
          location_en: "Sabratha Archaeological Park",
          location_ar: "المتنزه الأثري بصبراتة",
          coords: "32.806° N, 12.482° E",
          image: "",
          theme: "classical",
          siteId: "sabratha",
          unesco: true,
          summary_en: "Trace Sabratha's Phoenician origins at the triangular Mausoleum of Bes, then view intricate Roman floor mosaics and Byzantine Justinianic panels in the site museums.",
          summary_ar: "تتبع الجذور الفينيقية لصبراتة عند ضريح بيس الهرمي، ثم شاهد أبدع لوحات الفسيفساء الرومانية والبيزنطية داخل متاحف الموقع.",
          highlights_en: ["2nd-century BC Mausoleum of Bes", "Antonine Temple & Capitolium", "Byzantine Justinianic basilica mosaics", "Punic & Roman site museums"],
          highlights_ar: ["ضريح بيس البونيقي (القرن 2 ق.م)", "معبد أنطونين والكابيتوليوم", "فسيفساء بازيليكا جستنيان البيزنطية", "متحفا الآثار البونيقية والرومانية"],
        },
      ],
    },
    {
      id: "ghadames-desert",
      group: "region",
      heroImage: "assets/media/oasis-ubari-golden.webp",
      kicker_en: "SABIL TRAVEL · SAHARA & OASES",
      kicker_ar: "سبيل للسفر · الصحراء والواحات",
      title_en: "Ghadames & the Libyan Sahara",
      title_ar: "غدامس والصحراء الليبية",
      subtitle_en: "From the UNESCO oasis of Ghadames to the palm-fringed Ubari lakes, Acacus rock art, Valley of the Planets, and the volcanic caldera of Waw an Namus.",
      subtitle_ar: "من واحة غدامس المدرجة باليونسكو إلى بحيرات أوباري وجبال أكاكوس ووادي الكواكب وفوهة واو الناموس البركانية.",
      season_en: "Oct – Apr",
      season_ar: "أكتوبر – أبريل",
      gateway_en: "Tripoli (MJI) → Sebha / Ubari / Ghat",
      gateway_ar: "طرابلس (MJI) ← سبها / أوباري / غات",
      areas: [
        {
          name_en: "Ghadames Old Town & Palm Oasis",
          name_ar: "غدامس القديمة وواحة النخيل",
          location_en: "Western Sahara Edge · UNESCO",
          location_ar: "حافة الصحراء الغربية · اليونسكو",
          coords: "30.132° N, 9.497° E",
          image: "assets/media/ghadames-rooftops.webp",
          theme: "desert",
          siteId: "ghadames",
          unesco: true,
          summary_en: "Labyrinthine lime-whitewashed lanes, hand-painted oasis interiors, and the sunset dunes of the Great Eastern Erg.",
          summary_ar: "أزقة جيرية مسقوفة وبيوت غدامسية مزخرفة وكثبان العرق الشرقي الكبير عند الغروب.",
          highlights_en: ["UNESCO mudbrick old town", "Traditional painted house visits", "Great Erg sunset dunes"],
          highlights_ar: ["المدينة القديمة المدرجة باليونسكو", "زيارة البيوت التقليدية المزخرفة", "كثبان العرق الكبير وقت الغروب"],
        },
        {
          name_en: "Ubari Sand Sea — Gaberoun & Um el Ma Lakes",
          name_ar: "بحر رمال أوباري — بحيرتا قبرعون وأم الماء",
          location_en: "Fezzan · Erg Ubari",
          location_ar: "فزان · عرق أوباري",
          coords: "26.803° N, 13.535° E",
          image: "assets/media/ubari-gaberoun-lake.webp",
          theme: "desert",
          siteId: "gaberoun",
          summary_en: "Towering 150-meter amber dunes cradling palm-ringed saltwater lakes deep inside the Erg Ubari — Libya's most surreal Sahara panorama.",
          summary_ar: "كثبان عنبرية شاهقة بارتفاع 150 متراً تحتضن بحيرات مالحة محاطة بالنخيل في عمق عرق أوباري.",
          highlights_en: ["Gaberoun salt lake & old village", "Um el Ma ('Mother of Water') oasis", "4x4 dune-crest desert navigation", "Desert bivouac under the stars"],
          highlights_ar: ["بحيرة قبرعون والقرية التراثية", "واحة أم الماء وسط الرمال", "قيادة الدفع الرباعي فوق الكثبان", "تخييم صحراوي تحت النجوم"],
        },
        {
          name_en: "Acacus Mountains (Tadrart Acacus)",
          name_ar: "جبال أكاكوس (تادرارت أكاكوس)",
          location_en: "Deep Southwest Fezzan · UNESCO",
          location_ar: "أقصى جنوب غرب فزان · اليونسكو",
          coords: "24.833° N, 10.333° E",
          image: "assets/media/acacus-massif-dunes.webp",
          theme: "desert",
          siteId: "acacus",
          unesco: true,
          summary_en: "Natural sandstone arches, red-gold dunes, and thousands of prehistoric paintings and engravings spanning 12,000 years of Green Sahara history.",
          summary_ar: "أقواس صخرية طبيعية وكثبان ذهبية حمراء وآلاف اللوحات والنقوش الصخرية التي توثّق 12 ألف عام من تاريخ الصحراء الخضراء.",
          highlights_en: ["Afazajar & Tin Khlega rock arches", "UNESCO prehistoric rock-art shelters", "Expedition 4x4 loops with Tuareg guides", "Multi-day wild Sahara camps"],
          highlights_ar: ["أقواس أفزجار وتين خليقة الصخرية", "ملاجئ الفنون الصخرية العالمية", "رحلات 4x4 مع مرشدين من الطوارق", "مخيمات صحراوية متعددة الأيام"],
        },
        {
          name_en: "Valley of the Planets (Wan Tikofi)",
          name_ar: "وادي الكواكب (وان تكوفي)",
          location_en: "Al Awaynat · Fezzan",
          location_ar: "العوينات · فزان",
          coords: "25.646° N, 10.522° E",
          image: "assets/media/valley-of-planets.webp",
          theme: "desert",
          siteId: "valley-of-the-planets",
          summary_en: "An otherworldly desert plain scattered with hundreds of giant spherical sandstone boulders carved by millennia of wind erosion into miniature 'planets'.",
          summary_ar: "سهل صحراوي عجيب تتناثر فيه مئات الصخور الكروية الضخمة التي نحتتها الرياح عبر آلاف السنين لتشبه كواكب متناثرة على الرمال.",
          highlights_en: ["Giant spherical sandstone formations", "Surreal golden-hour photography", "Easy detour on the Acacus–Ghat loop", "Stargazing camps in pure silence"],
          highlights_ar: ["تشكيلات صخرية كروية عملاقة", "تصوير فريد عند الشروق والغروب", "محطة مثالية على مسار أكاكوس وغات", "تخييم ومراقبة نجوم في سكون تام"],
        },
        {
          name_en: "Wadi Mathendous & Ancient Germa",
          name_ar: "وادي متخندوش وجرمة التاريخية",
          location_en: "Messak Plateau & Wadi al-Hayat · Fezzan",
          location_ar: "هضبة مساك ووادي الحياة · فزان",
          coords: "25.768° N, 12.164° E",
          image: "assets/media/ghat-oasis-citadel.webp",
          theme: "desert",
          siteId: "wadi-mathendous",
          summary_en: "Life-size prehistoric rock carvings of elephants, giraffes, and crocodiles in a dry desert canyon, paired with the ancient Garamantian capital of Germa.",
          summary_ar: "نقوش صخرية بالحجم الطبيعي للفيلة والزرافات والتماسيح في وادٍ جاف، إلى جانب جرمة عاصمة مملكة الجرمنت القديمة.",
          highlights_en: ["Famous Fighting Cats & Elephant engravings", "Garamantian pyramids & mudbrick ruins", "Germa archaeological museum", "Messak escarpment desert tracks"],
          highlights_ar: ["نقوش القطط المتصارعة والفيلة الشهيرة", "أهرامات الحطية وآثار جرمة الطينية", "متحف جرمة الأثري", "مسارات هضبة مساك الصحراوية"],
        },
        {
          name_en: "Waw an Namus Volcanic Caldera",
          name_ar: "فوهة واو الناموس البركانية",
          location_en: "Remote South-Central Sahara",
          location_ar: "عمق الصحراء الجنوبية الوسطى",
          coords: "24.916° N, 17.765° E",
          image: "",
          theme: "volcanic",
          siteId: "waw-an-namus",
          summary_en: "A dramatic black-basalt volcano rising from pale Sahara plains, sheltering three multicolored mineral lakes fringed with reeds and date palms.",
          summary_ar: "بركان بازلتي أسود مهيب ينهض من سهول الصحراء الفاتحة، وتحتضن فوهته ثلاث بحيرات معدنية متعددة الألوان محاطة بالنخيل والقصب.",
          highlights_en: ["4 km black volcanic ash caldera", "Three turquoise, red & ochre lakes", "Rim hike & expedition bivouac", "One of the Sahara's rarest spectacles"],
          highlights_ar: ["فوهة بركانية سوداء بقطر 4 كم", "ثلاث بحيرات معدنية متعددة الألوان", "صعود حافة البركان وتخييم استكشافي", "من أندر الظواهر الطبيعية في الصحراء"],
        },
      ],
    },
    {
      id: "cyrenaica-east",
      group: "region",
      heroImage: "",
      kicker_en: "SABIL TRAVEL · EASTERN LIBYA",
      kicker_ar: "سبيل للسفر · شرق ليبيا (برقة)",
      title_en: "Cyrene, Apollonia & the Green Mountain",
      title_ar: "قورينا وأبولونيا والجبل الأخضر",
      subtitle_en: "Lush Mediterranean cedar hills, the grandest Greek sanctuary in Africa, sunken Byzantine harbors, and priceless mosaic museums.",
      subtitle_ar: "تلال متوسطية خضراء وأعظم مدينة إغريقية في أفريقيا وموانئ بيزنطية غارقة ومتاحف فسيفساء نادرة.",
      season_en: "Mar – Nov (best Apr – Jun & Sep – Nov)",
      season_ar: "مارس – نوفمبر (الأفضل أبريل–يونيو وسبتمبر–نوفمبر)",
      gateway_en: "Benina International Airport (BEN) · Benghazi",
      gateway_ar: "مطار بنينا الدولي (BEN) · بنغازي",
      areas: [
        {
          name_en: "Cyrene (Shahat) — Sanctuary of Apollo & Temple of Zeus",
          name_ar: "قورينا (شحات) — معبد أبولو ومعبد زيوس",
          location_en: "Jebel Akhdar · UNESCO",
          location_ar: "الجبل الأخضر · اليونسكو",
          coords: "32.825° N, 21.858° E",
          image: "",
          theme: "east",
          siteId: "cyrene",
          unesco: true,
          summary_en: "Founded by Greek colonists from Thera in 631 BC, Cyrene's terraced sanctuary, Doric Temple of Zeus, agora, and hillside necropolis overlook the Mediterranean plains.",
          summary_ar: "أسسها الإغريق عام 631 ق.م على مدرجات الجبل الأخضر، وتضم معبد زيوس الضخم ومعبد أبولو والأغورا ومقابر صخرية مهيبة.",
          highlights_en: ["Monumental Doric Temple of Zeus", "Sanctuary of Apollo & Greek theatre", "Rock-cut Northern Necropolis", "Cyrene Sculpture Museum"],
          highlights_ar: ["معبد زيوس الدوري الضخم", "معبد أبولو والمسرح الإغريقي", "المقبرة الشمالية المنحوتة في الصخر", "متحف منحوتات قورينا"],
        },
        {
          name_en: "Apollonia (Susa) — Ancient Greek Port",
          name_ar: "أبولونيا (سوسة) — الميناء الإغريقي القديم",
          location_en: "20 km North of Cyrene",
          location_ar: "20 كم شمال قورينا",
          coords: "32.898° N, 21.963° E",
          image: "",
          theme: "coast",
          siteId: "apollonia",
          summary_en: "Descend the forested mountain switchbacks from Cyrene straight to Apollonia's seaside basilicas, coastal theatre, and sunken ancient harbor.",
          summary_ar: "اهبط عبر المنعطفات الجبلية الخضراء من قورينا نحو بازيليكات أبولونيا الساحلية ومسرحها ومينائها القديم الغارق.",
          highlights_en: ["Submerged Greek harbor walls", "Three Byzantine seaside basilicas", "Hellenistic theatre facing the sea", "Fresh seafood & turquoise bays"],
          highlights_ar: ["أسوار الميناء الإغريقي الغارقة", "ثلاث بازيليكات بيزنطية ساحلية", "المسرح الهلنستي المطل على البحر", "خلجان فيروزية ومأكولات بحرية"],
        },
        {
          name_en: "Jebel Akhdar (Green Mountain) & Wadi al-Kuf",
          name_ar: "الجبل الأخضر ووادي الكوف",
          location_en: "Eastern Highlands · Cyrenaica",
          location_ar: "مرتفعات الشرق · برقة",
          coords: "32.760° N, 21.620° E",
          image: "",
          theme: "east",
          siteId: "jebel-akhdar",
          summary_en: "Libya's verdant cypress and juniper plateau sliced by deep dramatic gorges like Wadi al-Kuf, lush spring wildflowers, and cool mountain villages.",
          summary_ar: "هضبة ليبيا الخضراء المكسوة بأشجار السرو والعرعر، تتخللها أودية شاهقة كوادي الكوف وينابيع وقرى جبلية معتدلة المناخ.",
          highlights_en: ["Wadi al-Kuf bridge & canyon views", "Juniper & wild-olive forest trails", "Ras al-Hilal waterfall & coast", "Cool Mediterranean highland air"],
          highlights_ar: ["جسر وإطلالات وادي الكوف", "مسارات غابات العرعر والزيتون البري", "شلال وساحل رأس الهلال", "مناخ جبلي متوسطي لطيف"],
        },
        {
          name_en: "Ptolemais (Tolmeita)",
          name_ar: "بطولمايس (طلميثة)",
          location_en: "Cyrenaica Coast",
          location_ar: "ساحل برقة",
          coords: "32.707° N, 20.952° E",
          image: "",
          theme: "classical",
          siteId: "ptolemais",
          summary_en: "One of the five ancient Pentapolis cities, stretching between mountain and sea with intact underground cisterns, Hellenistic palaces, and mosaic villas.",
          summary_ar: "إحدى المدن الخمس التاريخية (البنتابوليس)، تمتد بين الجبل والبحر بصهاريجها المقبية وقصورها الهلنستية وفللها المزينة بالفسيفساء.",
          highlights_en: ["Monumental vaulted cisterns", "Palazzo delle Colonne", "Villa of the Four Seasons", "Tolmeita Archaeological Museum"],
          highlights_ar: ["الصهاريج الرومانية المقبية الضخمة", "قصر الأعمدة الهلنستي", "فيلا الفصول الأربعة", "متحف طلميثة الأثري"],
        },
        {
          name_en: "Qasr Libya — 50 Byzantine Mosaics",
          name_ar: "قصر ليبيا — لوحات الفسيفساء الخمسين",
          location_en: "Western Jebel Akhdar",
          location_ar: "غرب الجبل الأخضر",
          coords: "32.636° N, 21.404° E",
          image: "",
          theme: "classical",
          siteId: "qasr-libya",
          summary_en: "A hilltop museum preserving 50 intact 6th-century floor mosaic panels from the Church of Theodorias — including the oldest known depiction of the Pharos Lighthouse of Alexandria.",
          summary_ar: "متحف جبلي يحفظ 50 لوحة فسيفساء كاملة من القرن السادس الميلادي، بينها أقدم تصوير معروف لمنارة الإسكندرية القديمة.",
          highlights_en: ["50 intact 539 AD Byzantine panels", "Mosaic of the Alexandria Lighthouse", "Mythological & Nile wildlife scenes", "Scenic Green Mountain hilltop setting"],
          highlights_ar: ["50 لوحة فسيفساء بيزنطية (539م)", "لوحة منارة الإسكندرية الشهيرة", "مشاهد أسطورية وطبيعية نادرة", "موقع جبلي مطل على الجبل الأخضر"],
        },
        {
          name_en: "Benghazi Historic Center & Coastal Gateway",
          name_ar: "بنغازي التاريخية والبوابة الشرقية",
          location_en: "Eastern Libya Gateway",
          location_ar: "البوابة الشرقية لليبيا",
          coords: "32.119° N, 20.087° E",
          image: "",
          theme: "coast",
          siteId: "benghazi",
          summary_en: "Libya's second city and gateway to Cyrenaica — blending historic Mediterranean waterfront boulevards, Ottoman souqs, and easy logistics toward the Green Mountain.",
          summary_ar: "ثاني كبرى المدن الليبية وبوابة برقة، تجمع بين الواجهة البحرية والأسواق التاريخية وسهولة الانطلاق نحو الجبل الأخضر وقورينا.",
          highlights_en: ["Arrival hub via Benina Airport (BEN)", "Waterfront promenade & historic squares", "Ancient Berenice & Euesperides sites", "SABIL eastern logistics & transfers"],
          highlights_ar: ["بوابة الوصول عبر مطار بنينا (BEN)", "الكورنيش والساحات التاريخية", "آثار برنيكي ويوسبيريدس القديمة", "خدمات سبيل اللوجستية في الشرق"],
        },
      ],
    },
  ];

  const byAreaId = (id) => COLLECTIONS.find((c) => c.id === id) || COLLECTIONS[0];

  function loadShortlist() {
    try {
      const raw = JSON.parse(localStorage.getItem(SHORTLIST_KEY) || "[]");
      return Array.isArray(raw) ? raw.filter((id) => SITES.some((s) => s.id === id)) : [];
    } catch {
      return [];
    }
  }

  let shortlist = loadShortlist();

  function saveShortlist() {
    try {
      localStorage.setItem(SHORTLIST_KEY, JSON.stringify(shortlist));
    } catch {}
  }

  function toggleSite(siteId) {
    if (!siteId || !SITES.some((s) => s.id === siteId)) return;
    const idx = shortlist.indexOf(siteId);
    if (idx >= 0) shortlist.splice(idx, 1);
    else shortlist.push(siteId);
    saveShortlist();
    render();
  }

  function addAllInCollection(col) {
    const ids = [...new Set(col.areas.map((a) => a.siteId).filter((id) => SITES.some((s) => s.id === id)))];
    ids.forEach((id) => {
      if (!shortlist.includes(id)) shortlist.push(id);
    });
    saveShortlist();
    window.location.href = "build-tour.html";
  }

  function getActiveId() {
    const params = new URLSearchParams(window.location.search);
    return params.get("area") || "mediterranean-coast";
  }

  function setActiveId(id) {
    const url = new URL(window.location.href);
    url.searchParams.set("area", id);
    window.history.pushState({ area: id }, "", url.toString());
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cardMediaHtml(item) {
    const unescoBadge = item.unesco
      ? `<span class="site-badge site-badge-unesco">${tr("UNESCO", "اليونسكو")}</span>`
      : "";
    const locBadge = `<span class="site-badge">${esc(tr(item.location_en, item.location_ar))}</span>`;
    if (item.image) {
      return `<div class="site-media">
        <img alt="${esc(tr(item.name_en, item.name_ar))}" loading="lazy" src="${esc(item.image)}"/>
        <div class="site-badges">${locBadge}${unescoBadge}</div>
        <span class="site-coords" dir="ltr">${esc(item.coords)}</span>
      </div>`;
    }
    return `<div class="site-media site-media-plate theme-${esc(item.theme || "coast")}">
      <div class="site-badges">${locBadge}${unescoBadge}</div>
      <div class="site-plate-center">
        <span class="site-plate-mark">SABIL · LIBYA</span>
        <strong>${esc(tr(item.name_en, item.name_ar))}</strong>
      </div>
      <span class="site-coords" dir="ltr">${esc(item.coords)}</span>
    </div>`;
  }

  function renderShortlistTray() {
    const tray = byId("shortlistTray");
    if (!tray) return;
    if (!shortlist.length) {
      tray.classList.add("hidden");
      return;
    }
    tray.classList.remove("hidden");
    const names = shortlist
      .map((id) => {
        const s = SITES.find((x) => x.id === id);
        return s ? tr(s.name_en, s.name_ar) : id;
      })
      .join(" · ");
    const arCount = window.sabilArCount || ((n, o, t, f) => `${n} ${f}`);
    byId("shortlistTitle").textContent = tr(
      `${shortlist.length} destination${shortlist.length === 1 ? "" : "s"} selected for your tour`,
      `تم اختيار ${arCount(shortlist.length, "وجهة واحدة", "وجهتين", "وجهات", "وجهة")} لرحلتك`
    );
    byId("shortlistSub").textContent = names;
  }

  function render() {
    const col = byId("areaHero") ? byAreaId(getActiveId()) : null;
    if (!col) return;

    document.title = `SABIL | ${tr(col.title_en, col.title_ar)}`;
    const hero = byId("areaHero");
    if (col.heroImage) {
      const grad = isAr()
        ? "linear-gradient(260deg,rgba(20,43,53,.95) 0%,rgba(20,43,53,.86) 58%,rgba(20,43,53,.68) 100%)"
        : "linear-gradient(100deg,rgba(20,43,53,.95) 0%,rgba(20,43,53,.86) 58%,rgba(20,43,53,.68) 100%)";
      hero.style.backgroundImage = `${grad}, url("${col.heroImage}")`;
    } else {
      hero.style.backgroundImage = "linear-gradient(135deg,#132c2d 0%,#142b35 55%,#26514b 100%)";
    }

    byId("areaBreadcrumbCurrent").textContent = tr(col.title_en, col.title_ar);
    byId("areaKicker").textContent = tr(col.kicker_en, col.kicker_ar);
    byId("areaTitle").textContent = tr(col.title_en, col.title_ar);
    byId("areaSubtitle").textContent = tr(col.subtitle_en, col.subtitle_ar);
    byId("areaCountStat").textContent = String(col.areas.length);
    byId("areaSeasonStat").textContent = tr(col.season_en, col.season_ar);
    byId("areaGatewayStat").textContent = tr(col.gateway_en, col.gateway_ar);

    const buildBtn = byId("areaBuildAllBtn");
    if (buildBtn) {
      buildBtn.textContent = tr(
        `Build a tour with ${col.title_en} →`,
        `صمّم رحلة تشمل ${col.title_ar} ←`
      );
      buildBtn.onclick = () => addAllInCollection(col);
    }

    // Switcher pills across all Travel collections
    const switcher = byId("areaSwitcher");
    if (switcher) {
      switcher.innerHTML = COLLECTIONS.map(
        (c) => `<button class="dest-tab ${c.id === col.id ? "active" : ""}" data-switch-area="${esc(c.id)}" type="button">${esc(
          tr(c.title_en, c.title_ar)
        )} (${c.areas.length})</button>`
      ).join("");
      switcher.querySelectorAll("[data-switch-area]").forEach((btn) =>
        btn.addEventListener("click", () => setActiveId(btn.dataset.switchArea))
      );
    }

    byId("areaGridHeading").textContent = tr(
      `Areas & landmarks within ${col.title_en} (${col.areas.length})`,
      `المناطق والمعالم داخل ${col.title_ar} (${col.areas.length})`
    );

    const signedIn = !!window.SabilAuth?.isSignedIn?.();
    const grid = byId("areaGrid");
    grid.innerHTML = col.areas
      .map((item, idx) => {
        const saved = shortlist.includes(item.siteId);
        const rawHl = (isAr() ? item.highlights_ar : item.highlights_en) || [];
        const hasPrice = signedIn && (item.price_en || item.price_ar);
        const priceTxt = hasPrice ? tr(item.price_en || item.price_ar, item.price_ar || item.price_en) : "";
        const hl = hasPrice
          ? [tr(`Price: ${item.price_en} (On Demand)`, `السعر: ${item.price_ar} (حسب الطلب)`), ...rawHl]
          : rawHl;
        return `<article class="site-card area-sub-card ${saved ? "is-saved" : ""}">
          ${cardMediaHtml(item)}
          <div class="site-card-body">
            <div class="site-card-sub">${tr(`AREA 0${idx + 1}`, `منطقة 0${idx + 1}`)} · ${esc(tr(item.location_en, item.location_ar))}${priceTxt ? ` · ${esc(priceTxt)}` : ""}</div>
            <h3>${esc(tr(item.name_en, item.name_ar))}</h3>
            <p class="area-sub-desc">${esc(tr(item.summary_en, item.summary_ar))}</p>
            <ul class="area-highlights">
              ${hl.map((h) => `<li>${esc(h)}</li>`).join("")}
            </ul>
            <div class="site-card-actions">
              <button class="site-save-btn ${saved ? "saved" : ""}" data-toggle-site="${esc(item.siteId)}" type="button">
                ${saved ? tr("✓ Added to tour", "✓ مضاف للرحلة") : tr("+ Add to tour", "+ أضف إلى الرحلة")}
              </button>
              <a class="text-link" href="build-tour.html">${tr("Plan itinerary →", "خطّط المسار ←")}</a>
            </div>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-toggle-site]").forEach((btn) =>
      btn.addEventListener("click", () => toggleSite(btn.dataset.toggleSite))
    );

    renderShortlistTray();
  }

  byId("shortlistClear")?.addEventListener("click", () => {
    shortlist = [];
    saveShortlist();
    render();
  });

  window.addEventListener("popstate", render);
  window.addEventListener("sabil:lang-changed", render);
  window.addEventListener("sabil:auth-changed", render);
  render();
})();
