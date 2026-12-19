(() => {
  const API = "https://sabil-api.muhamedabufaris.workers.dev";
  const byId = (id) => document.getElementById(id);
  const isAr = () => document.documentElement.lang === "ar";
  const tr = (en, ar) => (isAr() ? ar : en);

  const STATUS_LABELS = {
    draft: ["Draft", "مسودة"],
    submitted_to_sabil: ["Received by SABIL", "تم الاستلام لدى سبيل"],
    under_review: ["Under review", "قيد المراجعة"],
    documents_required: ["Documents required", "مستندات مطلوبة"],
    ready_for_sponsorship: ["Ready for sponsorship", "جاهز للكفالة"],
    submitted_to_authority: ["Submitted to authority", "مُقدَّم للسلطات المختصة"],
    approved: ["Approved", "تمت الموافقة"],
    rejected: ["Rejected", "مرفوض"],
    withdrawn: ["Withdrawn", "تم السحب"],
  };

  const fmtStatus = (s) => {
    const pair = STATUS_LABELS[s];
    if (pair) return isAr() ? pair[1] : pair[0];
    return String(s || "").replace(/_/g, " ");
  };

  async function req(path, options = {}) {
    const res = await fetch(API + path, {
      credentials: "include",
      ...options,
      headers: { "content-type": "application/json", ...(options.headers || {}) },
    });
    const data = await res.json().catch(() => ({ error: tr("Unexpected server response.", "استجابة غير متوقعة من الخادم.") }));
    if (!res.ok) throw new Error(data.error || tr("Request failed.", "تعذر إتمام الطلب."));
    return data;
  }

  const COUNTRY_CODES = [
    "AF","AL","DZ","AD","AO","AG","AR","AM","AU","AT","AZ","BS","BH","BD","BB","BY","BE","BZ","BJ","BT",
    "BO","BA","BW","BR","BN","BG","BF","BI","CV","KH","CM","CA","CF","TD","CL","CN","CO","KM","CG","CD",
    "CR","CI","HR","CU","CY","CZ","DK","DJ","DM","DO","EC","EG","SV","GQ","ER","EE","SZ","ET","FJ","FI",
    "FR","GA","GM","GE","DE","GH","GR","GD","GT","GN","GW","GY","HT","HN","HU","IS","IN","ID","IR","IQ",
    "IE","IT","JM","JP","JO","KZ","KE","KI","KP","KR","KW","KG","LA","LV","LB","LS","LR","LY","LI","LT",
    "LU","MG","MW","MY","MV","ML","MT","MH","MR","MU","MX","FM","MD","MC","MN","ME","MA","MZ","MM","NA",
    "NR","NP","NL","NZ","NI","NE","NG","MK","NO","OM","PK","PW","PS","PA","PG","PY","PE","PH","PL","PT",
    "QA","RO","RU","RW","KN","LC","VC","WS","SM","ST","SA","SN","RS","SC","SL","SG","SK","SI","SB","SO",
    "ZA","SS","ES","LK","SD","SR","SE","CH","SY","TW","TJ","TZ","TH","TL","TG","TO","TT","TN","TR","TM",
    "TV","UG","UA","AE","GB","US","UY","UZ","VU","VA","VE","VN","YE","ZM","ZW","XK","HK","MO","PR"
  ];
  const NAME_OVERRIDES = { PS: ["Palestine", "فلسطين"] };

  function populateCountrySelect(id, placeholderEn, placeholderAr) {
    const sel = byId(id);
    if (!sel) return;
    const current = sel.value;
    const arMode = isAr();
    const dnEn = typeof Intl !== "undefined" && Intl.DisplayNames ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
    const dnAr = typeof Intl !== "undefined" && Intl.DisplayNames ? new Intl.DisplayNames(["ar"], { type: "region" }) : null;

    const entries = COUNTRY_CODES.map((code) => {
      const ov = NAME_OVERRIDES[code];
      const en = ov ? ov[0] : (dnEn ? dnEn.of(code) : code);
      const ar = ov ? ov[1] : (dnAr ? dnAr.of(code) : en);
      return { value: en, label: arMode ? ar : en };
    }).sort((a, b) => a.label.localeCompare(b.label, arMode ? "ar" : "en"));

    sel.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = tr(placeholderEn, placeholderAr);
    sel.append(placeholder);

    entries.forEach(({ value, label }) => {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = label;
      sel.append(opt);
    });

    const other = document.createElement("option");
    other.value = "Other";
    other.textContent = tr("Other", "أخرى");
    sel.append(other);

    if (current) sel.value = current;
  }

  function populateCountrySelects() {
    populateCountrySelect("evNationality", "Select nationality", "اختر الجنسية");
    populateCountrySelect("evResidence", "Select country of residence", "اختر بلد الإقامة");
  }

  function initDates() {
    const today = new Date().toISOString().slice(0, 10);
    const arr = byId("evArrival");
    const dep = byId("evDeparture");
    if (arr) {
      arr.min = today;
      arr.addEventListener("change", () => {
        if (dep && arr.value) {
          dep.min = arr.value;
          if (dep.value && dep.value <= arr.value) dep.value = "";
        }
      });
    }
    if (dep) dep.min = today;
  }

  function renderHistory(items) {
    const root = byId("evisaHistoryList");
    if (!root) return;
    root.replaceChildren();
    if (!items || !items.length) {
      const p = document.createElement("p");
      p.className = "evisa-muted";
      p.textContent = tr("No eVisa applications submitted yet.", "لم يتم تقديم أي طلبات تأشيرة بعد.");
      root.append(p);
      return;
    }

    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "evisa-app-item";

      const head = document.createElement("div");
      head.className = "evisa-app-head";

      const left = document.createElement("div");
      const ref = document.createElement("strong");
      ref.textContent = item.application_number;
      const meta = document.createElement("small");
      meta.textContent = `${item.nationality || ""} · ${item.travel_purpose || ""} · ${item.intended_arrival_date || ""} → ${item.intended_departure_date || ""}`;
      left.append(ref, meta);

      const right = document.createElement("div");
      right.className = "evisa-app-right";
      const badge = document.createElement("span");
      badge.className = "evisa-status-pill " + (item.status || "");
      badge.textContent = fmtStatus(item.status);

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "account-text-button";
      toggle.textContent = tr("View timeline", "عرض السجل");

      const timeline = document.createElement("div");
      timeline.className = "evisa-timeline hidden";

      toggle.addEventListener("click", async () => {
        if (!timeline.classList.contains("hidden")) {
          timeline.classList.add("hidden");
          toggle.textContent = tr("View timeline", "عرض السجل");
          return;
        }
        toggle.disabled = true;
        toggle.textContent = tr("Loading…", "جاري التحميل…");
        try {
          const detail = await req(`/customer-api/evisa/${encodeURIComponent(item.id)}`);
          timeline.replaceChildren();
          const evs = detail.events || [];
          if (!evs.length) {
            const emp = document.createElement("p");
            emp.className = "evisa-muted";
            emp.textContent = tr("No status updates yet.", "لا توجد تحديثات بعد.");
            timeline.append(emp);
          } else {
            evs.forEach((ev) => {
              const eRow = document.createElement("div");
              eRow.className = "evisa-event";
              const st = document.createElement("strong");
              st.textContent = fmtStatus(ev.new_status || ev.event_type);
              const msg = document.createElement("span");
              msg.textContent = " — " + (ev.message || "");
              const dt = document.createElement("small");
              dt.textContent = ev.created_at || "";
              eRow.append(st, msg, dt);
              timeline.append(eRow);
            });
          }
          timeline.classList.remove("hidden");
          toggle.textContent = tr("Hide timeline", "إخفاء السجل");
        } catch (err) {
          timeline.textContent = err.message;
          timeline.classList.remove("hidden");
        } finally {
          toggle.disabled = false;
        }
      });

      right.append(badge, toggle);
      head.append(left, right);
      row.append(head, timeline);
      root.append(row);
    });
  }

  let cachedItems = [];

  async function syncEvisaSession() {
    const signInCard = byId("evisaSignInCard");
    const formCard = byId("evisaFormCard");
    const historyCard = byId("evisaHistoryCard");
    try {
      const profile = await req("/customer-api/me");
      if (byId("evApplicantName")) byId("evApplicantName").value = profile.fullName || "";
      if (byId("evApplicantEmail")) byId("evApplicantEmail").value = profile.email || "";
      const resSel = byId("evResidence");
      if (resSel && !resSel.value && profile.country) {
        const needle = String(profile.country).trim().toLowerCase();
        const match = [...resSel.options].find((o) => o.value && (o.value.toLowerCase() === needle || o.textContent.toLowerCase() === needle));
        if (match) resSel.value = match.value;
      }
      signInCard?.classList.add("hidden");
      formCard?.classList.remove("hidden");
      const list = await req("/customer-api/evisa");
      cachedItems = list.items || [];
      renderHistory(cachedItems);
      historyCard?.classList.remove("hidden");
    } catch {
      signInCard?.classList.remove("hidden");
      formCard?.classList.add("hidden");
      historyCard?.classList.add("hidden");
    }
  }

  byId("evisaOpenSignIn")?.addEventListener("click", () => {
    byId("accountOpen")?.click();
  });

  byId("evRefreshHistory")?.addEventListener("click", () => syncEvisaSession());

  byId("evisaForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const arr = byId("evArrival")?.value;
    const dep = byId("evDeparture")?.value;
    const msg = byId("evFormMsg");
    if (arr && dep && dep <= arr) {
      msg.textContent = tr("Departure date must be after arrival date.", "يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول.");
      return;
    }
    const btn = byId("evSubmitBtn");
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = tr("Sending…", "جاري الإرسال…");
    msg.textContent = tr("Submitting your eVisa assistance request to SABIL…", "جاري إرسال طلب التأشيرة إلى سبيل…");
    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const res = await req("/customer-api/evisa", { method: "POST", body: JSON.stringify(payload) });
      msg.textContent = tr(
        `Application received by SABIL. Reference: ${res.application_number}. Our authorized team will review your details and follow up with next steps.`,
        `تم استلام طلبك لدى سبيل. الرقم المرجعي: ${res.application_number}. سيراجع فريقنا المعتمد بياناتك ويتواصل معك لاستكمال الإجراءات.`
      );
      form.reset();
      await syncEvisaSession();
    } catch (err) {
      msg.textContent = err.message;
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  });

  window.addEventListener("sabil:auth-changed", () => syncEvisaSession());
  window.addEventListener("sabil:lang-changed", () => {
    populateCountrySelects();
    renderHistory(cachedItems);
  });

  populateCountrySelects();
  initDates();
  syncEvisaSession();
})();
