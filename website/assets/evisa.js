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

  async function uploadReq(path, formData) {
    const res = await fetch(API + path, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    const data = await res.json().catch(() => ({ error: tr("Unexpected server response.", "استجابة غير متوقعة من الخادم.") }));
    if (!res.ok) throw new Error(data.error || tr("Upload failed.", "تعذر رفع الملف."));
    return data;
  }

  const DOC_LABELS = {
    passport_bio: ["Passport bio page", "صفحة بيانات الجواز"],
    personal_photo: ["Personal photo", "صورة شخصية"],
    invitation_letter: ["Invitation / host letter", "خطاب دعوة / استضافة"],
    hotel_booking: ["Accommodation / flight", "حجز إقامة / طيران"],
    supporting_document: ["Supporting document", "مستند إضافي"],
  };
  const fmtDocLabel = (k) => {
    const pair = DOC_LABELS[k];
    return pair ? (isAr() ? pair[1] : pair[0]) : String(k || "").replace(/_/g, " ");
  };
  const fmtBytes = (n) => {
    const num = Number(n || 0);
    if (!num) return "";
    if (num < 1024 * 1024) return `${Math.max(1, Math.round(num / 1024))} KB`;
    return `${(num / (1024 * 1024)).toFixed(1)} MB`;
  };

  function renderHistory(items) {
    const root = byId("evisaHistoryList");
    if (!root) return;
    root.replaceChildren();
    if (!items || !items.length) {
      const p = document.createElement("p");
      p.className = "evisa-muted";
      p.textContent = tr("No eVisa applications submitted yet.", "لم تُقدَّم أي طلبات تأشيرة بعد.");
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
      toggle.textContent = tr("View timeline & docs", "السجل والمستندات");

      const timeline = document.createElement("div");
      timeline.className = "evisa-timeline hidden";

      async function loadDetailIntoTimeline() {
        const detail = await req(`/customer-api/evisa/${encodeURIComponent(item.id)}`);
        timeline.replaceChildren();

        // Uploaded documents section
        const docsBox = document.createElement("div");
        docsBox.style.cssText = "margin-bottom:12px;padding:10px 12px;border:1px solid rgba(20,43,53,.12);border-radius:8px;background:rgba(20,43,53,.02)";
        const docsHead = document.createElement("strong");
        docsHead.style.cssText = "display:block;font-size:12px;letter-spacing:.04em;margin-bottom:8px;color:#142b35";
        docsHead.textContent = tr("UPLOADED DOCUMENTS", "المستندات المرفقة");
        docsBox.append(docsHead);

        const files = detail.files || [];
        if (!files.length) {
          const nf = document.createElement("p");
          nf.className = "evisa-muted";
          nf.style.margin = "0 0 8px";
          nf.textContent = tr("No documents uploaded yet. Attach your passport scan or photo below.", "لا توجد مستندات مرفقة بعد. يمكنك رفع نسخة الجواز أو الصورة الشخصية أدناه.");
          docsBox.append(nf);
        } else {
          files.forEach((f) => {
            const fRow = document.createElement("div");
            fRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px dashed rgba(20,43,53,.1);font-size:13px";
            const info = document.createElement("span");
            info.textContent = `${fmtDocLabel(f.label)} — ${f.original_name}${f.size_bytes ? " (" + fmtBytes(f.size_bytes) + ")" : ""}`;
            const link = document.createElement("a");
            link.href = `${API}/customer-api/files/${encodeURIComponent(f.id)}`;
            link.target = "_blank";
            link.rel = "noopener";
            link.className = "account-text-button";
            link.textContent = tr("View ↗", "عرض ↗");
            fRow.append(info, link);
            docsBox.append(fRow);
          });
        }

        // Inline upload form
        const upForm = document.createElement("form");
        upForm.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px";
        const typeSel = document.createElement("select");
        typeSel.style.cssText = "padding:6px 8px;border:1px solid rgba(20,43,53,.2);border-radius:6px;font-size:12px;background:#fff";
        Object.keys(DOC_LABELS).forEach((k) => {
          const opt = document.createElement("option");
          opt.value = k;
          opt.textContent = fmtDocLabel(k);
          typeSel.append(opt);
        });
        const fileInp = document.createElement("input");
        fileInp.type = "file";
        fileInp.accept = ".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf";
        fileInp.required = true;
        fileInp.style.cssText = "font-size:12px;max-width:210px";
        const upBtn = document.createElement("button");
        upBtn.type = "submit";
        upBtn.className = "button button-small button-dark";
        upBtn.textContent = tr("Upload", "رفع المستند");
        const upStatus = document.createElement("small");
        upStatus.style.cssText = "width:100%;color:#142b35";
        upForm.append(typeSel, fileInp, upBtn, upStatus);

        upForm.addEventListener("submit", async (ev) => {
          ev.preventDefault();
          const f = fileInp.files?.[0];
          if (!f) return;
          if (f.size > 6 * 1024 * 1024) {
            upStatus.textContent = tr("File must be 6 MB or smaller.", "يجب ألا يتجاوز حجم الملف 6 ميجابايت.");
            return;
          }
          upBtn.disabled = true;
          upStatus.textContent = tr("Uploading privately to SABIL vault…", "جارٍ رفع المستند بأمان إلى سبيل…");
          try {
            const fd = new FormData();
            fd.append("doc_type", typeSel.value);
            fd.append("file", f);
            await uploadReq(`/customer-api/evisa/${encodeURIComponent(item.id)}/upload`, fd);
            await loadDetailIntoTimeline();
          } catch (err) {
            upStatus.textContent = err.message;
            upBtn.disabled = false;
          }
        });
        docsBox.append(upForm);
        timeline.append(docsBox);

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
      }

      toggle.addEventListener("click", async () => {
        if (!timeline.classList.contains("hidden")) {
          timeline.classList.add("hidden");
          toggle.textContent = tr("View timeline & docs", "السجل والمستندات");
          return;
        }
        toggle.disabled = true;
        toggle.textContent = tr("Loading…", "جارٍ التحميل…");
        try {
          await loadDetailIntoTimeline();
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
    const passportFile = byId("evPassportFile")?.files?.[0] || null;
    const photoFile = byId("evPhotoFile")?.files?.[0] || null;
    if ((passportFile && passportFile.size > 6 * 1024 * 1024) || (photoFile && photoFile.size > 6 * 1024 * 1024)) {
      msg.textContent = tr("Each uploaded file must be 6 MB or smaller.", "يجب ألا يتجاوز حجم كل ملف مرفق 6 ميجابايت.");
      return;
    }
    const btn = byId("evSubmitBtn");
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = tr("Sending…", "جارٍ الإرسال…");
    msg.textContent = tr("Submitting your eVisa assistance request to SABIL…", "جارٍ إرسال طلب التأشيرة إلى سبيل…");
    try {
      const payload = {};
      for (const [k, v] of new FormData(form).entries()) {
        if (typeof v === "string") payload[k] = v;
      }
      const res = await req("/customer-api/evisa", { method: "POST", body: JSON.stringify(payload) });
      let uploadErrors = [];
      const filesToUpload = [
        passportFile ? ["passport_bio", passportFile] : null,
        photoFile ? ["personal_photo", photoFile] : null,
      ].filter(Boolean);
      if (filesToUpload.length) {
        msg.textContent = tr(
          `Application ${res.application_number} saved. Uploading ${filesToUpload.length} document(s) securely…`,
          `تم تسجيل الطلب ${res.application_number}. جارٍ رفع المستندات المرفقة بأمان…`
        );
        for (const [docType, fileObj] of filesToUpload) {
          try {
            const fd = new FormData();
            fd.append("doc_type", docType);
            fd.append("file", fileObj);
            await uploadReq(`/customer-api/evisa/${encodeURIComponent(res.id)}/upload`, fd);
          } catch (uErr) {
            uploadErrors.push(uErr.message);
          }
        }
      }
      if (uploadErrors.length) {
        msg.textContent = tr(
          `Application received (${res.application_number}), but document upload could not complete yet (${uploadErrors[0]}). You can upload documents anytime from your application timeline below.`,
          `تم استلام طلبك (${res.application_number})، ولكن تعذر رفع المستند حالياً (${uploadErrors[0]}). يمكنك رفع المستندات لاحقاً من سجل الطلب أدناه.`
        );
      } else {
        msg.textContent = tr(
          `Application received by SABIL. Reference: ${res.application_number}${filesToUpload.length ? ` (${filesToUpload.length} document(s) uploaded)` : ""}. Our authorized team will review your details and follow up with next steps.`,
          `تم استلام طلبك لدى سبيل. الرقم المرجعي: ${res.application_number}${filesToUpload.length ? ` (تم رفع ${filesToUpload.length} مستند)` : ""}. سيراجع فريقنا المعتمد بياناتك ويتواصل معك لاستكمال الإجراءات.`
        );
      }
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
