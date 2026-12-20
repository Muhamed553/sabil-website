(() => {
  const ORIGIN = window.location.origin && window.location.origin.startsWith("http")
    ? window.location.origin
    : "https://sabil-website.pages.dev";
  const LOGO_URL = `${ORIGIN}/assets/sabil-logo.png`;
  const LMP_URL = `${ORIGIN}/assets/lmp-logo.webp`;

  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const fmtMoney = (minor, currency = "LYD", ar = false) => {
    if (minor === null || minor === undefined || minor === "") return ar ? "حسب الطلب" : "On request";
    const num = Number(minor) / 100;
    try {
      return new Intl.NumberFormat(ar ? "ar-LY" : "en-US", {
        style: "currency",
        currency: currency || "LYD",
        maximumFractionDigits: 2,
      }).format(num);
    } catch {
      return `${num.toFixed(2)} ${currency || "LYD"}`;
    }
  };

  const fmtDate = (iso, ar = false) => {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return String(iso);
      return d.toLocaleDateString(ar ? "ar-LY" : "en-GB", { year: "numeric", month: "short", day: "numeric" });
    } catch {
      return String(iso).slice(0, 10);
    }
  };

  const STATUS_AR = {
    draft: "مسودة",
    sent: "مرسَل",
    quoted: "عرض سعر",
    accepted: "مقبول",
    declined: "مرفوض",
    expired: "منتهي الصلاحية",
    requested: "مطلوب",
    confirmed: "مؤكّد",
    in_progress: "قيد التنفيذ",
    completed: "مكتمل",
    cancelled: "ملغى",
    pending: "قيد المراجعة",
    verified: "مُعتمد ومؤكّد",
    paid: "مدفوع",
    refunded: "مُسترد",
  };

  const DIV_AR = {
    travel: "السفر والسياحة",
    mobility: "التنقل وتأجير المركبات",
    hospitality: "الضيافة والإقامة",
    outdoor: "الرحلات الخارجية والتخييم",
    events: "الفعاليات والمؤتمرات",
    academy: "الاستكشاف والتدريب",
    "media-equipment": "الإعلام ومعدات الإنتاج",
    "business-solutions": "حلول الأعمال والمؤسسات",
  };

  const statusText = (s, ar) => {
    if (!s) return ar ? "نشط" : "Active";
    const k = String(s).toLowerCase();
    if (ar && STATUS_AR[k]) return STATUS_AR[k];
    return k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  function buildBodyHtml(kind, data, lang) {
    const ar = lang === "ar";
    const tr = (en, a) => (ar ? a : en);
    const today = fmtDate(new Date().toISOString(), ar);

    let docKicker = "";
    let docTitle = "";
    let docRef = "";
    let docStatus = data.status || "";
    let mainContent = "";
    let clientName = data.full_name || data.customer_name || data.clientName || tr("Valued Client", "عميلنا الكريم");
    let clientContact = [data.email || data.customer_email, data.phone || data.clientContact].filter(Boolean).join(" · ") || "—";

    if (kind === "quotation") {
      docKicker = tr("OFFICIAL SERVICE QUOTATION", "عرض سعر رسمي");
      docTitle = tr("Quotation", "عرض سعر");
      docRef = data.quote_number || `SBL-QT-${String(data.id || "").slice(0, 8).toUpperCase()}`;
      const cur = data.currency || "LYD";
      const sub = data.subtotal_minor != null ? Number(data.subtotal_minor) : Number(data.total_minor || 0);
      const fees = Number(data.fees_minor || 0);
      const tot = Number(data.total_minor || sub + fees);

      mainContent = `
        <div class="meta-grid">
          <div class="meta-box">
            <div class="meta-lbl">${tr("PREPARED FOR", "مُقدَّم إلى")}</div>
            <strong>${esc(clientName)}</strong>
            <div class="meta-sub" dir="ltr">${esc(clientContact)}</div>
            ${data.enquiry_subject ? `<div class="meta-sub">${tr("Scope:", "النطاق:")} ${esc(data.enquiry_subject)}</div>` : ""}
          </div>
          <div class="meta-box">
            <div class="meta-lbl">${tr("QUOTATION DETAILS", "تفاصيل عرض السعر")}</div>
            <div><span>${tr("Issue Date:", "تاريخ الإصدار:")}</span> <strong>${esc(fmtDate(data.created_at || new Date().toISOString(), ar))}</strong></div>
            <div><span>${tr("Valid Until:", "صالح حتى:")}</span> <strong>${esc(data.valid_until ? fmtDate(data.valid_until, ar) : tr("14 days from issue", "14 يوماً من تاريخ الإصدار"))}</strong></div>
            <div><span>${tr("Currency:", "العملة:")}</span> <strong dir="ltr">${esc(cur)}</strong></div>
          </div>
        </div>

        <table class="doc-table">
          <thead>
            <tr>
              <th>${tr("Description", "البيان")}</th>
              <th class="num">${tr("Amount", "القيمة")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${esc(data.enquiry_subject || tr("SABIL Integrated Services Package", "باقة خدمات سبيل المتكاملة"))}</strong>
                ${data.notes ? `<div class="cell-note">${esc(data.notes)}</div>` : ""}
              </td>
              <td class="num" dir="ltr">${esc(fmtMoney(sub, cur, ar))}</td>
            </tr>
            ${
              fees > 0
                ? `<tr>
                    <td>${tr("Permits, Coordination & Administrative Fees", "رسوم التصاريح والتنسيق والخدمات الإدارية")}</td>
                    <td class="num" dir="ltr">${esc(fmtMoney(fees, cur, ar))}</td>
                  </tr>`
                : ""
            }
          </tbody>
        </table>

        <div class="totals-card">
          <div class="tot-row"><span>${tr("Subtotal", "المجموع الفرعي")}</span><strong dir="ltr">${esc(fmtMoney(sub, cur, ar))}</strong></div>
          ${fees > 0 ? `<div class="tot-row"><span>${tr("Service & Permit Fees", "الرسوم والتصاريح")}</span><strong dir="ltr">${esc(fmtMoney(fees, cur, ar))}</strong></div>` : ""}
          <div class="tot-row tot-grand"><span>${tr("Total Payable", "الإجمالي المستحق")}</span><strong dir="ltr">${esc(fmtMoney(tot, cur, ar))}</strong></div>
        </div>

        <div class="terms-box">
          <div class="meta-lbl">${tr("TERMS & CONFIRMATION", "الشروط والتأكيد")}</div>
          <ul>
            <li>${tr("Quotation is valid until the date stated above and subject to permit & operational availability upon confirmation.", "يسري هذا العرض حتى التاريخ الموضح أعلاه، ويخضع لتوفر التصاريح والجدولة التشغيلية عند التأكيد.")}</li>
            <li>${tr("To confirm this quotation or request adjustments, reply via WhatsApp (+218 91 064 0201) or email leptisplatform@gmail.com.", "لتأكيد العرض أو طلب تعديلات، يرجى التواصل عبر واتساب (+218 91 064 0201) أو البريد الإلكتروني leptisplatform@gmail.com.")}</li>
          </ul>
        </div>
      `;
    } else if (kind === "booking") {
      docKicker = tr("OFFICIAL BOOKING CONFIRMATION & VOUCHER", "قسيمة وتأكيد حجز رسمي");
      docTitle = tr("Booking Voucher", "تأكيد الحجز");
      docRef = data.booking_number || `SBL-BK-${String(data.id || "").slice(0, 8).toUpperCase()}`;
      const divKey = String(data.booking_type || "travel").toLowerCase();
      const divLabel = ar ? (DIV_AR[divKey] || data.booking_type || "السفر") : (data.booking_type || "Travel").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

      mainContent = `
        <div class="meta-grid">
          <div class="meta-box">
            <div class="meta-lbl">${tr("GUEST / CLIENT", "بيانات العميل / الضيف")}</div>
            <strong>${esc(clientName)}</strong>
            <div class="meta-sub" dir="ltr">${esc(clientContact)}</div>
          </div>
          <div class="meta-box">
            <div class="meta-lbl">${tr("RESERVATION SUMMARY", "ملخص الحجز")}</div>
            <div><span>${tr("Division:", "القطاع:")}</span> <strong>${esc(divLabel)}</strong></div>
            <div><span>${tr("Schedule:", "التواريخ:")}</span> <strong dir="ltr">${esc(data.start_date || "TBD")}${data.end_date ? ` → ${esc(data.end_date)}` : ""}</strong></div>
            <div><span>${tr("Total Value:", "إجمالي القيمة:")}</span> <strong dir="ltr">${esc(fmtMoney(data.total_minor, data.currency, ar))}</strong></div>
          </div>
        </div>

        <table class="doc-table">
          <thead>
            <tr>
              <th>${tr("Booking Reference", "رقم الحجز")}</th>
              <th>${tr("Service Division", "القطاع")}</th>
              <th>${tr("Status", "الحالة")}</th>
              <th class="num">${tr("Agreed Total", "القيمة الإجمالية")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td dir="ltr"><strong>${esc(docRef)}</strong></td>
              <td>${esc(divLabel)}</td>
              <td><span class="status-pill">${esc(statusText(docStatus, ar))}</span></td>
              <td class="num" dir="ltr"><strong>${esc(fmtMoney(data.total_minor, data.currency, ar))}</strong></td>
            </tr>
          </tbody>
        </table>

        ${
          data.notes
            ? `<div class="terms-box">
                <div class="meta-lbl">${tr("ITINERARY & OPERATIONAL NOTES", "البرنامج والملاحظات التشغيلية")}</div>
                <p class="notes-pre">${esc(data.notes)}</p>
              </div>`
            : ""
        }

        <div class="terms-box">
          <div class="meta-lbl">${tr("24/7 TRIP & DISPATCH SUPPORT", "الدعم الميداني والتنسيق")}</div>
          <p>${tr(
            "Please keep this voucher available during airport arrivals, hotel check-in, and field transfers. For live arrival coordination, contact SABIL Operations Desk on WhatsApp +218 91 064 0201 or leptisplatform@gmail.com.",
            "يرجى الاحتفاظ بهذه القسيمة عند الوصول إلى المطار وتسجيل الدخول والتنقلات الميدانية. للتنسيق الفوري تواصل مع غرفة عمليات سبيل عبر واتساب +218 91 064 0201 أو البريد leptisplatform@gmail.com."
          )}</p>
        </div>
      `;
    } else if (kind === "payment") {
      docKicker = tr("OFFICIAL PAYMENT RECEIPT", "إيصال استلام دفعة مالية");
      docTitle = tr("Payment Receipt", "إيصال دفع");
      docRef = data.reference || `SBL-PAY-${String(data.id || "").slice(0, 8).toUpperCase()}`;
      const isVerified = ["verified", "paid", "confirmed"].includes(String(docStatus).toLowerCase());

      mainContent = `
        <div class="receipt-hero">
          <div>
            <div class="meta-lbl" style="color:#f0dfb3">${tr("AMOUNT RECEIVED", "المبلغ المستلم")}</div>
            <div class="receipt-amt" dir="ltr">${esc(fmtMoney(data.amount_minor, data.currency, ar))}</div>
          </div>
          <div class="receipt-stamp ${isVerified ? "is-verified" : ""}">
            ${esc(isVerified ? tr("VERIFIED RECEIPT", "إيصال معتمد") : statusText(docStatus, ar))}
          </div>
        </div>

        <div class="meta-grid">
          <div class="meta-box">
            <div class="meta-lbl">${tr("RECEIVED FROM", "استُلم من")}</div>
            <strong>${esc(clientName)}</strong>
            <div class="meta-sub" dir="ltr">${esc(clientContact)}</div>
          </div>
          <div class="meta-box">
            <div class="meta-lbl">${tr("PAYMENT RECORD", "بيانات العملية")}</div>
            <div><span>${tr("Payment Method:", "طريقة الدفع:")}</span> <strong>${esc(statusText(data.method || "Bank transfer", ar))}</strong></div>
            <div><span>${tr("Reference:", "المرجع:")}</span> <strong dir="ltr">${esc(data.reference || "—")}</strong></div>
            <div><span>${tr("Received On:", "تاريخ الاستلام:")}</span> <strong>${esc(fmtDate(data.received_at || data.created_at || new Date().toISOString(), ar))}</strong></div>
          </div>
        </div>

        <table class="doc-table">
          <thead>
            <tr>
              <th>${tr("Linked Record", "السجل المرتبط")}</th>
              <th>${tr("Method", "الوسيلة")}</th>
              <th>${tr("Status", "الحالة")}</th>
              <th class="num">${tr("Amount", "المبلغ")}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td dir="ltr">${esc([data.booking_number, data.quote_number].filter(Boolean).join(" · ") || tr("SABIL Account Credit / Service Payment", "دفعة خدمات سبيل"))}</td>
              <td>${esc(statusText(data.method || "Transfer", ar))}</td>
              <td><span class="status-pill">${esc(statusText(docStatus, ar))}</span></td>
              <td class="num" dir="ltr"><strong>${esc(fmtMoney(data.amount_minor, data.currency, ar))}</strong></td>
            </tr>
          </tbody>
        </table>

        ${
          data.notes
            ? `<div class="terms-box"><div class="meta-lbl">${tr("REMARKS", "ملاحظات")}</div><p class="notes-pre">${esc(data.notes)}</p></div>`
            : ""
        }
      `;
    } else if (kind === "itinerary") {
      docKicker = tr("BESPOKE LIBYA EXPEDITION & SERVICES PROPOSAL", "مقترح برنامج رحلة وخدمات مخصّصة في ليبيا");
      docTitle = tr("Custom Libya Tour Proposal", "برنامج رحلة مخصّص في ليبيا");
      docRef = data.ref || `SBL-TOUR-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}`;
      docStatus = tr("Custom Draft", "مسودة مخصّصة");

      const stops = Array.isArray(data.stops) ? data.stops : [];
      const vehicles = Array.isArray(data.vehicles) ? data.vehicles : [];
      const equipment = Array.isArray(data.equipment) ? data.equipment : [];
      const addons = Array.isArray(data.addons) ? data.addons : [];
      const advisor = Array.isArray(data.advisorNotes) ? data.advisorNotes : [];

      mainContent = `
        <div class="kpi-row">
          <div class="kpi-box"><span>${tr("DURATION", "المدة")}</span><strong>${esc(data.totalDays || 0)} ${tr("Days", "أيام")}</strong></div>
          <div class="kpi-box"><span>${tr("DESTINATIONS", "الوجهات")}</span><strong>${stops.length} ${tr("Sites", "معالم")}</strong></div>
          <div class="kpi-box"><span>${tr("UNESCO SITES", "مواقع يونسكو")}</span><strong>${esc(data.unescoCount || 0)}</strong></div>
          <div class="kpi-box"><span>${tr("TRAVELERS", "المسافرون")}</span><strong>${esc(data.travelers || 2)} · ${esc(data.tier || "Signature")}</strong></div>
        </div>

        <div class="meta-grid">
          <div class="meta-box">
            <div class="meta-lbl">${tr("PREPARED FOR", "مُعدّ إلى")}</div>
            <strong>${esc(clientName)}</strong>
            <div class="meta-sub" dir="ltr">${esc(clientContact)}</div>
          </div>
          <div class="meta-box">
            <div class="meta-lbl">${tr("TRAVEL WINDOW", "موعد السفر المقترح")}</div>
            <div><span>${tr("Preferred Start:", "تاريخ البدء المقترح:")}</span> <strong>${esc(data.startDate || tr("Flexible", "مرن"))}</strong></div>
            <div><span>${tr("Prepared On:", "تاريخ الإعداد:")}</span> <strong>${esc(today)}</strong></div>
          </div>
        </div>

        <div class="section-h">${tr("DAY-BY-DAY ROUTE & EXPERIENCES", "جدول الرحلة اليومي والتجارب المختارة")}</div>
        <table class="doc-table">
          <thead>
            <tr>
              <th style="width:110px">${tr("Schedule", "الأيام")}</th>
              <th>${tr("Destination & Region", "الوجهة والمنطقة")}</th>
              <th>${tr("Selected Experiences", "الأنشطة والتجارب")}</th>
            </tr>
          </thead>
          <tbody>
            ${
              stops.length
                ? stops
                    .map(
                      (s) => `<tr>
                        <td><strong>${esc(ar ? s.dayTag_ar : s.dayTag_en)}</strong><div class="cell-note">${esc(s.days)} ${tr("day(s)", "يوم")}</div></td>
                        <td><strong>${esc(ar ? s.name_ar : s.name_en)}</strong><div class="cell-note">${esc(ar ? s.region_ar : s.region_en)}${s.unesco ? " · UNESCO" : ""}</div></td>
                        <td>${(ar ? s.activities_ar : s.activities_en).length ? esc((ar ? s.activities_ar : s.activities_en).join(" · ")) : tr("Guided heritage & site exploration", "جولة استكشافية وإرشاد سياحي")}</td>
                      </tr>`
                    )
                    .join("")
                : `<tr><td colspan="3">${tr("No stops selected yet.", "لم تُختر وجهات بعد.")}</td></tr>`
            }
          </tbody>
        </table>

        ${
          vehicles.length || equipment.length
            ? `<div class="section-h">${tr("INCLUDED MOBILITY & PRODUCTION RENTALS", "المركبات ومعدات الإنتاج المضافة للرحلة")}</div>
               <div class="meta-grid">
                 ${
                   vehicles.length
                     ? `<div class="meta-box">
                          <div class="meta-lbl">${tr("VEHICLE RENTALS (SABIL MOBILITY)", "المركبات المستأجرة (سبيل للتنقل)")}</div>
                          ${data.driveSummary ? `<div class="meta-sub" style="margin-bottom:6px;color:#142b35"><strong>${esc(ar ? data.driveSummary_ar : data.driveSummary)}</strong></div>` : ""}
                          <ul class="compact-ul">${vehicles.map((v) => `<li>${esc(v.qty)}× ${esc(ar ? v.name_ar : v.name_en)} <span dir="ltr">(${esc(v.sku)})</span></li>`).join("")}</ul>
                        </div>`
                     : ""
                 }
                 ${
                   equipment.length
                     ? `<div class="meta-box">
                          <div class="meta-lbl">${tr("PRODUCTION GEAR (SABIL MEDIA)", "معدات التصوير (سبيل للإعلام)")}</div>
                          ${data.eqSummary ? `<div class="meta-sub" style="margin-bottom:6px;color:#142b35"><strong>${esc(ar ? data.eqSummary_ar : data.eqSummary)}</strong></div>` : ""}
                          <ul class="compact-ul">${equipment.map((e) => `<li>${esc(e.qty)}× ${esc(ar ? e.name_ar : e.name_en)} <span dir="ltr">(${esc(e.sku)})</span></li>`).join("")}</ul>
                        </div>`
                     : ""
                 }
               </div>`
            : ""
        }

        ${
          addons.length
            ? `<div class="terms-box">
                <div class="meta-lbl">${tr("CONNECTED SABIL SERVICES", "خدمات سبيل المتكاملة المشمولة")}</div>
                <ul class="compact-ul">${addons.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
              </div>`
            : ""
        }

        ${
          advisor.length
            ? `<div class="terms-box">
                <div class="meta-lbl">${tr("SABIL LOGISTICS & PERMIT ADVISORY", "ملاحظات اللوجستيات والتصاريح")}</div>
                <ul class="compact-ul">${advisor.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
              </div>`
            : ""
        }

        ${
          data.notes
            ? `<div class="terms-box"><div class="meta-lbl">${tr("CLIENT NOTES", "ملاحظات إضافية")}</div><p class="notes-pre">${esc(data.notes)}</p></div>`
            : ""
        }
      `;
    }

    return `
      <div class="sheet" dir="${ar ? "rtl" : "ltr"}">
        <header class="doc-head">
          <div class="brand-col">
            <div class="logo-pill"><img src="${LOGO_URL}" alt="SABIL Integrated Services Group"/></div>
            <div>
              <div class="org-name">${tr("SABIL Integrated Services Group", "مجموعة سبيل للخدمات المتكاملة")}</div>
              <div class="org-sub">${tr("Tripoli, Libya · Travel · Mobility · eVisa · Hospitality · Media", "طرابلس، ليبيا · السفر · التنقل · التأشيرات · الضيافة · الإعلام")}</div>
              <div class="org-contact" dir="ltr">+218 91 064 0201 · leptisplatform@gmail.com</div>
            </div>
          </div>
          <div class="doc-id-col">
            <div class="doc-kicker">${esc(docKicker)}</div>
            <h1>${esc(docTitle)}</h1>
            <div class="doc-ref" dir="ltr">${esc(docRef)}</div>
            <div class="doc-date">${tr("Issued:", "التاريخ:")} ${esc(today)}</div>
          </div>
        </header>

        <div class="gold-rule"></div>

        <main class="doc-body">
          ${mainContent}
        </main>

        <footer class="doc-foot">
          <div class="sig-block">
            <div class="sig-line"></div>
            <strong>${tr("SABIL Operations & Client Desk", "مكتب العمليات وخدمة العملاء — سبيل")}</strong>
            <small>${tr("Authorized Electronic Document · Valid without wet stamp", "وثيقة إلكترونية معتمدة من مجموعة سبيل")}</small>
          </div>
          <div class="foot-right">
            <img src="${LMP_URL}" alt="LMP" class="lmp-mark"/>
            <div class="foot-meta" dir="ltr">sabil-website.pages.dev</div>
          </div>
        </footer>
      </div>
    `;
  }

  function buildDocCss() {
    return `
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #e8ece9; color: #1a2a30; font-family: "DM Sans", "IBM Plex Sans Arabic", system-ui, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .canvas { padding: 24px 16px 48px; display: flex; justify-content: center; }
  .sheet { width: min(820px, 100%); background: #fff; box-shadow: 0 14px 40px rgba(20,43,53,.14); border: 1px solid #d4dcd7; overflow: hidden; }
  .sheet[dir="rtl"] { font-family: "IBM Plex Sans Arabic", "DM Sans", sans-serif; }
  .doc-head { background: linear-gradient(125deg, #142b35 0%, #1d3f4d 100%); color: #fff; padding: 24px 28px; display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
  .brand-col { display: flex; align-items: center; gap: 14px; }
  .logo-pill { background: #fff; padding: 6px 10px; border-radius: 6px; display: flex; align-items: center; }
  .logo-pill img { height: 42px; width: auto; display: block; }
  .org-name { font: 800 15px/1.25 Manrope, "IBM Plex Sans Arabic", sans-serif; color: #fff; }
  .org-sub { font-size: 11px; color: #c5d6d9; margin-top: 3px; }
  .org-contact { font-size: 11px; color: #f0dfb3; margin-top: 4px; font-weight: 600; }
  .doc-id-col { text-align: end; }
  .doc-kicker { font-size: 9.5px; font-weight: 800; letter-spacing: .12em; color: #e8d29c; text-transform: uppercase; }
  .doc-id-col h1 { margin: 4px 0 4px; font: 800 24px/1.15 Manrope, "IBM Plex Sans Arabic", sans-serif; color: #fff; }
  .doc-ref { font: 700 13px ui-monospace, SFMono-Regular, Menlo, monospace; color: #f0dfb3; }
  .doc-date { font-size: 11px; color: #c5d6d9; margin-top: 3px; }
  .gold-rule { height: 4px; background: linear-gradient(90deg, #b89b5f 0%, #e0c78b 50%, #b89b5f 100%); }
  .doc-body { padding: 24px 28px; display: grid; gap: 18px; }
  .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .meta-box { background: #f8faf8; border: 1px solid #dde4df; border-inline-start: 3px solid #b89b5f; padding: 12px 14px; font-size: 12.5px; line-height: 1.65; }
  .meta-box span { color: #5b6c72; }
  .meta-lbl { font-size: 9.5px; font-weight: 800; letter-spacing: .12em; color: #9c7e42; text-transform: uppercase; margin-bottom: 5px; }
  .meta-sub { font-size: 12px; color: #4f6066; margin-top: 2px; }
  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .kpi-box { background: #142b35; color: #fff; padding: 11px 13px; border-bottom: 3px solid #b89b5f; }
  .kpi-box span { display: block; font-size: 9px; font-weight: 700; letter-spacing: .1em; color: #c4d6d9; }
  .kpi-box strong { display: block; font: 800 16px Manrope, "IBM Plex Sans Arabic", sans-serif; color: #f3e2b6; margin-top: 3px; }
  .section-h { font: 800 11.5px Manrope, "IBM Plex Sans Arabic", sans-serif; letter-spacing: .1em; color: #142b35; text-transform: uppercase; border-bottom: 1.5px solid #d4ddd7; padding-bottom: 6px; }
  .doc-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  .doc-table th { background: #142b35; color: #f0dfb3; font-weight: 700; text-align: start; padding: 9px 11px; font-size: 11px; letter-spacing: .04em; }
  .doc-table td { padding: 10px 11px; border-bottom: 1px solid #e1e8e3; vertical-align: top; line-height: 1.55; }
  .doc-table .num { text-align: end; white-space: nowrap; }
  .cell-note { font-size: 11px; color: #5a6c72; margin-top: 3px; }
  .totals-card { margin-inline-start: auto; width: min(330px, 100%); background: #f8faf8; border: 1px solid #d4ddd7; padding: 12px 15px; display: grid; gap: 7px; }
  .tot-row { display: flex; justify-content: space-between; font-size: 12.5px; color: #47595f; }
  .tot-grand { border-top: 1.5px solid #142b35; padding-top: 8px; margin-top: 2px; font-size: 15px; color: #142b35; }
  .tot-grand strong { font-size: 17px; color: #142b35; }
  .status-pill { display: inline-block; padding: 3px 9px; border-radius: 99px; background: #e4f3ec; color: #155c3c; font-size: 11px; font-weight: 700; }
  .receipt-hero { background: linear-gradient(120deg, #142b35, #1f4b52); color: #fff; padding: 18px 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; border-inline-start: 5px solid #b89b5f; }
  .receipt-amt { font: 800 28px Manrope, sans-serif; color: #fff; margin-top: 2px; }
  .receipt-stamp { border: 2px solid #f0dfb3; color: #f0dfb3; padding: 7px 14px; font: 800 12px Manrope, "IBM Plex Sans Arabic", sans-serif; letter-spacing: .1em; text-transform: uppercase; }
  .receipt-stamp.is-verified { border-color: #62dba7; color: #62dba7; background: rgba(98,219,167,.1); }
  .terms-box { background: #fbfcf9; border: 1px solid #e1e8e3; padding: 12px 14px; font-size: 12px; line-height: 1.65; color: #45565c; }
  .terms-box ul, .compact-ul { margin: 4px 0 0; padding-inline-start: 18px; }
  .terms-box p { margin: 4px 0 0; }
  .notes-pre { white-space: pre-wrap; margin: 4px 0 0; }
  .doc-foot { border-top: 1px solid #d4ddd7; background: #f8faf8; padding: 16px 28px; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  .sig-line { width: 170px; border-bottom: 1.5px solid #142b35; margin-bottom: 6px; height: 18px; }
  .sig-block strong { display: block; font-size: 12px; color: #142b35; }
  .sig-block small { display: block; font-size: 10px; color: #64757b; margin-top: 2px; }
  .foot-right { text-align: end; }
  .lmp-mark { height: 26px; width: auto; opacity: .9; }
  .foot-meta { font-size: 10px; color: #64757b; margin-top: 3px; }
  @media print {
    html, body { background: #fff; }
    .canvas { padding: 0; }
    .sheet { width: 100%; border: 0; box-shadow: none; }
  }
  @media (max-width: 640px) {
    .meta-grid, .kpi-row { grid-template-columns: 1fr; }
    .doc-id-col { text-align: start; }
  }`;
  }

  function buildFullDocument(kind, data, lang = "en") {
    const ar = lang === "ar";
    const titlePrefix =
      kind === "quotation"
        ? data.quote_number || "SABIL-Quotation"
        : kind === "booking"
        ? data.booking_number || "SABIL-Booking"
        : kind === "payment"
        ? data.reference || "SABIL-Receipt"
        : "SABIL-Libya-Tour-Proposal";
    const bodyHtml = buildBodyHtml(kind, data, lang);
    return `<!doctype html>
<html lang="${ar ? "ar" : "en"}">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${esc(titlePrefix)} — SABIL</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet"/>
<style>${buildDocCss()}</style>
</head>
<body>
  <div class="canvas">${bodyHtml}</div>
</body>
</html>`;
  }

  function ensureOverlayStyles() {
    if (document.getElementById("sabilPdfOverlayStyle")) return;
    const st = document.createElement("style");
    st.id = "sabilPdfOverlayStyle";
    st.textContent = `
      .sabil-pdf-overlay{position:fixed;inset:0;z-index:9999;background:rgba(12,26,33,.82);backdrop-filter:blur(4px);display:flex;flex-direction:column}
      .sabil-pdf-bar{background:#0f222a;color:#fff;padding:11px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:2px solid #b89b5f;flex-wrap:wrap}
      .sabil-pdf-bar-title{font:700 13px Manrope,"IBM Plex Sans Arabic",sans-serif;color:#f0dfb3}
      .sabil-pdf-bar-actions{display:flex;gap:8px;flex-wrap:wrap}
      .sabil-pdf-btn{border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.08);color:#fff;padding:7px 13px;font:700 12px Manrope,"IBM Plex Sans Arabic",sans-serif;border-radius:5px;cursor:pointer}
      .sabil-pdf-btn:hover{background:rgba(255,255,255,.18)}
      .sabil-pdf-btn.primary{background:#b89b5f;border-color:#b89b5f;color:#142b35}
      .sabil-pdf-btn.primary:hover{background:#caa969}
      .sabil-pdf-frame{flex:1;width:100%;border:0;background:#e8ece9}
    `;
    document.head.appendChild(st);
  }

  function openExport(kind, data, lang) {
    ensureOverlayStyles();
    const prev = document.getElementById("sabilPdfOverlay");
    if (prev) prev.remove();

    let curLang = lang || (document.documentElement.lang === "ar" ? "ar" : "en");
    const docData = data || {};
    const titlePrefix =
      kind === "quotation"
        ? docData.quote_number || "SABIL-Quotation"
        : kind === "booking"
        ? docData.booking_number || "SABIL-Booking"
        : kind === "payment"
        ? docData.reference || "SABIL-Receipt"
        : "SABIL-Libya-Tour-Proposal";

    const overlay = document.createElement("div");
    overlay.id = "sabilPdfOverlay";
    overlay.className = "sabil-pdf-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = `
      <div class="sabil-pdf-bar">
        <div class="sabil-pdf-bar-title" id="sabilPdfTitle">SABIL Official Document · ${esc(titlePrefix)}</div>
        <div class="sabil-pdf-bar-actions">
          <button type="button" class="sabil-pdf-btn" id="toggleDocLang"></button>
          <button type="button" class="sabil-pdf-btn primary" id="printDocBtn"></button>
          <button type="button" class="sabil-pdf-btn" id="closeDocBtn"></button>
        </div>
      </div>
      <iframe id="sabilPdfFrame" class="sabil-pdf-frame" title="SABIL Document Preview"></iframe>
    `;
    document.body.appendChild(overlay);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = overlay.querySelector("#sabilPdfFrame");
    const langBtn = overlay.querySelector("#toggleDocLang");
    const printBtn = overlay.querySelector("#printDocBtn");
    const closeBtn = overlay.querySelector("#closeDocBtn");

    function renderDoc(l) {
      curLang = l;
      const ar = l === "ar";
      frame.srcdoc = buildFullDocument(kind, docData, l);
      langBtn.textContent = ar ? "English" : "العربية";
      printBtn.textContent = ar ? "حفظ PDF / طباعة" : "Save as PDF / Print";
      closeBtn.textContent = ar ? "إغلاق ✕" : "Close ✕";
    }

    const closeModal = () => {
      document.removeEventListener("keydown", onEsc);
      document.body.style.overflow = prevOverflow;
      overlay.remove();
    };
    const onEsc = (e) => {
      if (e.key === "Escape") closeModal();
    };

    langBtn.addEventListener("click", () => renderDoc(curLang === "ar" ? "en" : "ar"));
    printBtn.addEventListener("click", () => {
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch {
        window.print();
      }
    });
    closeBtn.addEventListener("click", closeModal);
    document.addEventListener("keydown", onEsc);

    renderDoc(curLang);
    return true;
  }

  window.SabilExport = {
    quotation: (q, lang) => openExport("quotation", q, lang),
    booking: (b, lang) => openExport("booking", b, lang),
    payment: (p, lang) => openExport("payment", p, lang),
    itinerary: (it, lang) => openExport("itinerary", it, lang),
  };
})();
