const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const toast = (message) => { const t=$("#toast"); if(!t)return; t.textContent=message; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),3600); };
window.sabilArCount = (n, one, two, few, many) => {
  const num = Math.abs(Number(n) || 0);
  if (num === 1) return one;
  if (num === 2) return two;
  const mod100 = num % 100;
  if (mod100 >= 3 && mod100 <= 10) return `${num} ${few}`;
  return `${num} ${many}`;
};
const CUSTOMER_API="https://sabil-api.muhamedabufaris.workers.dev";
const GOOGLE_CLIENT_ID="123589125585-8cppedm3ho0ir599ofk4936q0mahu7b4.apps.googleusercontent.com";
const TURNSTILE_SITEKEY="0x4AAAAAAG5c9zEdvE44L8k5";
window.SabilTurnstile=(()=>{
  let scriptPromise=null;
  const instances=new Map();
  function load(){
    if(window.turnstile&&typeof window.turnstile.render==="function") return Promise.resolve(window.turnstile);
    if(scriptPromise) return scriptPromise;
    scriptPromise=new Promise((resolve)=>{
      const finish=()=>resolve(window.turnstile&&typeof window.turnstile.render==="function"?window.turnstile:null);
      const existing=document.querySelector('script[src*="challenges.cloudflare.com/turnstile/v0/api.js"]');
      if(existing){
        let tries=0;
        const iv=setInterval(()=>{
          tries+=1;
          if((window.turnstile&&typeof window.turnstile.render==="function")||tries>=40){clearInterval(iv);finish();}
        },150);
        return;
      }
      const s=document.createElement("script");
      s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async=true;
      s.defer=true;
      s.onload=finish;
      s.onerror=()=>resolve(null);
      document.head.appendChild(s);
    });
    return scriptPromise;
  }
  function ensureSlot(formEl,beforeEl){
    if(!formEl) return null;
    let slot=formEl.querySelector(".sabil-turnstile-slot");
    if(!slot){
      slot=document.createElement("div");
      slot.className="sabil-turnstile-slot";
      if(beforeEl&&beforeEl.parentNode===formEl) formEl.insertBefore(slot,beforeEl);
      else{
        const btn=formEl.querySelector('button[type="submit"]');
        if(btn&&btn.parentNode) btn.parentNode.insertBefore(slot,btn);
        else formEl.appendChild(slot);
      }
    }
    return slot;
  }
  function handleFor(key){
    return {
      getToken(){
        const rec=instances.get(key);
        if(!rec) return "";
        if(rec.widgetId!==null&&window.turnstile&&typeof window.turnstile.getResponse==="function"){
          try{const live=window.turnstile.getResponse(rec.widgetId);if(live)return live;}catch{}
        }
        return rec.token||"";
      },
      reset(){
        const rec=instances.get(key);
        if(!rec) return;
        rec.token="";
        if(rec.widgetId!==null&&window.turnstile&&typeof window.turnstile.reset==="function"){
          try{window.turnstile.reset(rec.widgetId);}catch{}
        }
      }
    };
  }
  function mount(key,containerEl,action,opts={}){
    if(!containerEl) return handleFor(key);
    let rec=instances.get(key);
    if(!rec){rec={widgetId:null,container:null,token:"",timer:null,action};instances.set(key,rec);}
    rec.action=action;
    if(rec.timer){clearTimeout(rec.timer);rec.timer=null;}
    if(rec.container===containerEl&&containerEl.isConnected&&rec.widgetId!==null) return handleFor(key);
    if(rec.widgetId!==null&&window.turnstile&&typeof window.turnstile.remove==="function"){
      try{window.turnstile.remove(rec.widgetId);}catch{}
    }
    rec.widgetId=null;
    rec.token="";
    rec.container=containerEl;
    containerEl.dataset.tsAction=action;
    containerEl.innerHTML="";
    const doRender=()=>{
      if(!containerEl.isConnected||rec.container!==containerEl) return;
      load().then((ts)=>{
        if(!ts||!containerEl.isConnected||rec.container!==containerEl||rec.widgetId!==null) return;
        try{
          rec.widgetId=ts.render(containerEl,{
            sitekey:TURNSTILE_SITEKEY,
            action,
            theme:"light",
            language:document.documentElement.lang==="ar"?"ar":"en",
            callback:(tok)=>{rec.token=tok||"";},
            "expired-callback":()=>{rec.token="";},
            "error-callback":()=>{rec.token="";}
          });
        }catch{}
      });
    };
    const delayMs=Number(opts.delayMs)||0;
    if(delayMs>0) rec.timer=setTimeout(doRender,delayMs);
    else doRender();
    return handleFor(key);
  }
  function promptMessage(){
    return document.documentElement.lang==="ar"
      ?"يرجى إتمام التحقق الأمني قبل الإرسال."
      :"Please complete the security check before submitting.";
  }
  return {SITEKEY:TURNSTILE_SITEKEY,load,ensureSlot,mount,get:handleFor,promptMessage};
})();
if($("#year")) $("#year").textContent = new Date().getFullYear();
if($("#menuToggle") && $("#mainNav")) $("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
if($("#mainNav")) $$('#mainNav a').forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));

const I18N_TEXT={
  "Home":"الرئيسية",
  "Divisions":"القطاعات",
  "Destinations":"الوجهات",
  "Build a Tour":"صمّم رحلتك",
  "Libya eVisa":"التأشيرة الإلكترونية",
  "Business Solutions":"حلول الأعمال",
  "About SABIL":"عن سبيل",
  "Contact":"تواصل معنا",
  "All divisions":"جميع القطاعات",
  "Travel":"السفر",
  "Mobility":"التنقل",
  "Hospitality":"الضيافة",
  "Discovery":"الاستكشاف",
  "Events":"الفعاليات",
  "Outdoor":"الأنشطة الخارجية",
  "Media & Equipment":"الإعلام والمعدات",
  "Tripoli, Libya":"طرابلس، ليبيا",
  "Headquarters · Nationwide service network":"المقر الرئيسي · شبكة خدمات تغطي أنحاء ليبيا",
  "Your name":"الاسم الكامل",
  "Email or phone":"البريد الإلكتروني أو رقم الهاتف",
  "I'm interested in":"الخدمة المطلوبة",
  "Tell us a little about your request":"أخبرنا بالمزيد عن طلبك",
  "Choose a service":"اختر الخدمة المناسبة",
  "Mobility / Vehicle rental":"التنقل وتأجير المركبات",
  "Drone-related enquiry":"استفسار حول الطائرات المسيّرة",
  "Discovery / Workshops & Experiences":"الاستكشاف والورش والتجارب",
  "Business / Institutional project":"مشروع شركات أو مؤسسات",
  "Other":"أخرى",
  "Your enquiry is sent securely to the SABIL team. We will review your request and contact you.":"يُرسل طلبك بأمان إلى فريق سبيل، وسيراجعه المختصون ويتواصلون معك قريباً.",
  "SABIL / CUSTOMER ACCOUNT":"سبيل / حساب العميل",
  "Sign in to view your requests and bookings.":"سجّل الدخول لعرض طلباتك وحجوزاتك.",
  "Use your Google account to securely access your SABIL activity.":"استخدم حساب Google أو بريدك الإلكتروني للوصول الآمن إلى نشاطك في سبيل.",
  "Sign in with Google or your email and password to manage your SABIL requests.":"يمكنك الدخول عبر Google أو بالبريد الإلكتروني وكلمة المرور لإدارة طلباتك في سبيل.",
  "Edit profile":"تعديل الملف الشخصي",
  "Sign out":"تسجيل الخروج",
  "Complete your profile":"أكمل ملفك الشخصي",
  "Full name":"الاسم الكامل",
  "Country of residence":"بلد الإقامة",
  "Calling code":"رمز الدولة",
  "Phone number":"رقم الهاتف",
  "Save profile":"حفظ الملف الشخصي",
  "Need to reset your password? Sign out and choose Forgot password? on the sign-in screen.":"لإعادة تعيين كلمة المرور، سجّل الخروج ثم اختر «نسيت كلمة المرور؟» من شاشة الدخول.",
  "Your SABIL activity":"نشاطك في سبيل",
  "Enquiries":"الاستفسارات",
  "Quotations":"عروض الأسعار",
  "Bookings":"الحجوزات",
  "Payments":"المدفوعات",
  "Nothing to show yet.":"لا توجد سجلات بعد.",
  "SABIL / BUSINESS":"سبيل / الأعمال",
  "SABIL / TRAVEL":"سبيل / السفر",
  "SABIL / MOBILITY":"سبيل / التنقل",
  "SABIL / HOSPITALITY":"سبيل / الضيافة",
  "SABIL / MEDIA & EQUIPMENT":"سبيل / الإعلام والمعدات",
  "SABIL / DISCOVERY":"سبيل / الاستكشاف",
  "SABIL / EVENTS":"سبيل / الفعاليات",
  "SABIL / OUTDOOR":"سبيل / الأنشطة الخارجية",
  "SABIL / BUSINESS & INSTITUTIONS":"سبيل / الأعمال والمؤسسات",
  "SABIL / WHO WE ARE":"سبيل / من نحن",
  "SABIL / CONTACT":"سبيل / تواصل معنا",
  "DISCOVER LIBYA":"اكتشف ليبيا",
  "SERVICE & COMPLIANCE":"معايير الخدمة والترخيص",
  "AVAILABILITY & CONFIRMATION":"التوفر والتأكيد",
  "EQUIPMENT & OPERATING CONDITIONS":"المعدات وضوابط التشغيل",
  "01 / RENTAL":"01 / التأجير",
  "02 / WITH DRIVER":"02 / مع سائق",
  "03 / TRANSFERS":"03 / التوصيل",
  "04 / GROUPS":"04 / المجموعات",
  "05 / CORPORATE":"05 / الشركات",
  "06 / CONNECTED SERVICES":"06 / خدمات متكاملة",
  "01 / HOTELS":"01 / الفنادق",
  "02 / LOCAL STAYS":"02 / الإقامات المحلية",
  "03 / APARTMENTS":"03 / الشقق",
  "04 / GROUPS":"04 / المجموعات",
  "05 / INSTITUTIONS":"05 / المؤسسات",
  "06 / CONNECTED SUPPORT":"06 / دعم متكامل",
  "01 / CAMERA":"01 / الكاميرات",
  "02 / VIDEO & CINEMA":"02 / الفيديو والسينما",
  "03 / LIGHTING":"03 / الإضاءة",
  "04 / SOUND":"04 / الصوت",
  "05 / PRODUCTION SUPPORT":"05 / دعم الإنتاج",
  "06 / AERIAL":"06 / التصوير الجوي",
  "MOBILITY":"التنقل",
  "HOSPITALITY":"الضيافة",
  "MEDIA":"الإعلام",
  "& EQUIPMENT":"والمعدات",
  "LIBYA":"ليبيا",
  "SABIL":"سبيل",
  "08 / CROSS-DIVISION":"08 / تكامل القطاعات"
};
const I18N_PLACEHOLDERS={
  "Full name":"الاسم الكامل",
  "How can we reach you?":"كيف يمكننا التواصل معك؟",
  "Describe what you need...":"اكتب تفاصيل طلبك...",
  "e.g. Libya":"مثال: ليبيا",
  "Your number":"رقم هاتفك",
  "e.g. United Kingdom":"مثال: المملكة المتحدة",
  "Hotel, host company, planned cities, or indicate if you need SABIL to arrange hospitality and transport":"الفندق أو الجهة المستضيفة أو المدن المخطط زيارتها، أو اذكر إن كنت ترغب أن تنسّق سبيل الإقامة والنقل",
  "Number of travelers, planned itinerary, or special coordination requests":"عدد المسافرين أو برنامج الرحلة المقترح أو أي متطلبات تنسيق خاصة"
};
const I18N_TITLES={
  "SABIL | Integrated Services Group":"سبيل | مجموعة الخدمات المتكاملة",
  "SABIL | Our Divisions":"سبيل | قطاعاتنا",
  "SABIL | Discover Libya Destinations":"سبيل | اكتشف وجهات ليبيا",
  "SABIL | Build Your Libya Tour":"سبيل | صمّم رحلتك في ليبيا",
  "SABIL | Libya eVisa Application":"سبيل | طلب التأشيرة الإلكترونية إلى ليبيا",
  "SABIL | Libya eVisa Assistance":"سبيل | التأشيرة الإلكترونية إلى ليبيا",
  "SABIL | Travel":"سبيل | السفر",
  "SABIL | Mobility":"سبيل | التنقل",
  "SABIL | Hospitality":"سبيل | الضيافة",
  "SABIL | Media & Equipment":"سبيل | الإعلام والمعدات",
  "SABIL | Discovery":"سبيل | الاستكشاف",
  "SABIL | Events":"سبيل | الفعاليات",
  "SABIL | Outdoor":"سبيل | الأنشطة الخارجية",
  "SABIL | Business Solutions":"سبيل | حلول الأعمال",
  "SABIL | About SABIL":"سبيل | عن سبيل",
  "SABIL | Contact SABIL":"سبيل | تواصل معنا"
};
const normalizeText=s=>String(s||"").replace(/\s+/g," ").trim();
const initialTitle=document.title;
function t(en,ar){return language==="ar"?ar:en;}
function translateTextNode(el,lang){
  if(!el)return;
  if(!el.dataset.i18nEn) el.dataset.i18nEn=normalizeText(el.textContent);
  const en=el.dataset.i18nEn;
  const ar=I18N_TEXT[en];
  if(ar) el.textContent=lang==="ar"?ar:en;
}
function translateLabel(label,lang){
  if(!label)return;
  const textNodes=[...label.childNodes].filter(n=>n.nodeType===3&&n.nodeValue.trim());
  if(!textNodes.length)return;
  const tn=textNodes[0];
  if(!label.dataset.i18nEn) label.dataset.i18nEn=normalizeText(tn.nodeValue);
  const en=label.dataset.i18nEn;
  const ar=I18N_TEXT[en];
  if(ar) tn.nodeValue=lang==="ar"?ar:en;
}
function ensureAccountVisaLink(){
  const dash=$("#accountDashboard");
  if(!dash||$("#accountVisaLink"))return;
  const h3=dash.querySelector("h3");
  if(!h3)return;
  const head=document.createElement("div");
  head.className="account-dashboard-head";
  h3.parentNode.insertBefore(head,h3);
  head.append(h3);
  const link=document.createElement("a");
  link.id="accountVisaLink";
  link.className="account-visa-link";
  link.href="evisa.html";
  link.dataset.en="Libya eVisa Assistance ↗";
  link.dataset.ar="مساعدة التأشيرة الإلكترونية ↖";
  link.textContent=t("Libya eVisa Assistance ↗","مساعدة التأشيرة الإلكترونية ↖");
  head.append(link);
}
let customerProfile=null;
let language=(()=>{try{return localStorage.getItem("sabil_lang")==="ar"?"ar":"en";}catch{return "en";}})();
function applyLanguage(lang){
  language=lang==="ar"?"ar":"en";
  try{localStorage.setItem("sabil_lang",language);}catch{}
  const isAr=language==="ar";
  document.documentElement.lang=language;
  document.documentElement.dir=isAr?"rtl":"ltr";
  document.body.dir=isAr?"rtl":"ltr";
  if(I18N_TITLES[initialTitle]) document.title=isAr?I18N_TITLES[initialTitle]:initialTitle;
  ensureAccountVisaLink();
  $$("[data-en][data-ar]").forEach(el=>{
    if(el.tagName==="OPTION") el.textContent=el.dataset[language];
    else el.innerHTML=el.dataset[language];
  });
  $$(
    "#mainNav a, .footer-links a, .contact-location strong, .contact-location small, #enquiryForm select option, #formNote, " +
    ".section-kicker, .visual-label, .service-number, .mobility-card > span, .hospitality-card > span, .media-card > span, " +
    ".mobility-note-mark strong, .mobility-note-mark span, .hospitality-note-mark strong, .hospitality-note-mark span, .media-note-mark strong, .media-note-mark span, " +
    "#accountOverlay .account-muted, #accountOverlay .account-text-button, #accountOverlay h3, #accountOverlay h4, #accountOverlay button[type='submit'], #accountOverlay .account-empty"
  ).forEach(el=>{
    if(el.hasAttribute("data-en")&&el.hasAttribute("data-ar"))return;
    translateTextNode(el,language);
  });
  $$("#enquiryForm label, #accountProfileForm label").forEach(l=>translateLabel(l,language));
  $$("#enquiryForm input[placeholder], #enquiryForm textarea[placeholder], #accountProfileForm input[placeholder], #evisaForm input[placeholder], #evisaForm textarea[placeholder], #tbQuoteForm input[placeholder]").forEach(el=>{
    if(!el.dataset.phEn) el.dataset.phEn=el.placeholder;
    const ar=I18N_PLACEHOLDERS[el.dataset.phEn];
    if(ar) el.placeholder=isAr?ar:el.dataset.phEn;
  });
  const submitBtn=$('#enquiryForm button[type="submit"]');
  if(submitBtn&&!submitBtn.disabled) submitBtn.innerHTML=isAr?'إرسال الطلب <span>&nwarrow;</span>':'Submit enquiry <span>&nearrow;</span>';
  const footerBottom=$(".footer-bottom");
  if(footerBottom){
    const spans=footerBottom.querySelectorAll(":scope > span");
    const yr=new Date().getFullYear();
    if(spans[0]) spans[0].innerHTML=isAr
      ? `&copy; <span id="year">${yr}</span> مجموعة سبيل للخدمات المتكاملة. جميع الحقوق محفوظة.`
      : `&copy; <span id="year">${yr}</span> SABIL Integrated Services Group. All rights reserved.`;
  }
  const heroStampSpan=$(".hero-stamp span");
  if(heroStampSpan) heroStampSpan.innerHTML=isAr?"خدمات<br/>مترابطة":"CONNECTED<br/>SERVICES";
  if($("#accountMessage")&&!customerProfile){
    $("#accountMessage").textContent=t("Sign in to view your requests and bookings.","سجّل الدخول لعرض طلباتك وحجوزاتك.");
  }
  if($("#languageSwitch")) $("#languageSwitch").textContent=isAr?"English":"العربية";
  window.dispatchEvent(new Event("sabil:lang-changed"));
}
if($("#languageSwitch")) $("#languageSwitch").addEventListener("click",()=>applyLanguage(language==="en"?"ar":"en"));
ensureAccountVisaLink();

$$("[data-service]").forEach(btn=>btn.addEventListener("click",()=>{
  const service=btn.dataset.service;
  const select=$('select[name="service"]');
  const map={"Travel":"Travel","Mobility":"Mobility / Vehicle rental","Hospitality":"Hospitality","Media & Equipment":"Media & Equipment","Discovery":"Discovery / Workshops & Experiences","Events":"Events","Outdoor":"Outdoor"};
  if(select) select.value=map[service]||service;
  if(service==="Travel" && $("#travel")) $("#travel").scrollIntoView({behavior:"smooth"});
  else if(service==="Mobility" && $("#mobility")) $("#mobility").scrollIntoView({behavior:"smooth"});
  else if(service==="Hospitality" && $("#hospitality")) $("#hospitality").scrollIntoView({behavior:"smooth"});
  else if(service==="Media & Equipment" && $("#media")) $("#media").scrollIntoView({behavior:"smooth"});
  else if(service==="Discovery" && $("#discovery")) $("#discovery").scrollIntoView({behavior:"smooth"});
  else if(service==="Events" && $("#events")) $("#events").scrollIntoView({behavior:"smooth"});
  else if(service==="Outdoor" && $("#outdoor")) $("#outdoor").scrollIntoView({behavior:"smooth"});
  else $("#contact").scrollIntoView({behavior:"smooth"});
}));

const enquiryFormEl=$("#enquiryForm");
const enquiryTsHandle=enquiryFormEl?window.SabilTurnstile.mount("contact-enquiry",window.SabilTurnstile.ensureSlot(enquiryFormEl),"contact"):null;
if(enquiryFormEl) enquiryFormEl.addEventListener("submit", async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  if(!window.SabilAuth?.requireSignIn($("#formNote"))) return;
  if(!form.reportValidity()) return;
  const tsToken=enquiryTsHandle?enquiryTsHandle.getToken():"";
  if(!tsToken){
    $("#formNote").textContent=window.SabilTurnstile.promptMessage();
    toast(window.SabilTurnstile.promptMessage());
    return;
  }
  const button=form.querySelector('button[type="submit"]');
  const original=button.innerHTML;
  button.disabled=true;
  button.textContent=t("Sending…","جارٍ الإرسال…");
  try {
    const payload=Object.fromEntries(new FormData(form).entries());
    const contact=String(payload.contact||"").trim();
    delete payload.contact;
    if(contact.includes("@")) payload.email=contact;
    else if(contact) payload.phone=contact;
    payload.language=language;
    payload["cf-turnstile-response"]=tsToken;
    const response=await fetch(CUSTOMER_API+"/api/enquiries",{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
    const result=await response.json().catch(()=>({}));
    if(response.status===401){
      showSignedOut();
      window.SabilAuth.open("register");
      throw new Error(result.error || t("Please sign in or create a My SABIL account to submit your enquiry.","يرجى تسجيل الدخول أو إنشاء حساب في سبيل لإرسال طلبك."));
    }
    if(!response.ok) throw new Error(result.error || t("Please try again.","يرجى المحاولة مرة أخرى."));
    form.reset();
    prefillEnquiryForm();
    $("#formNote").textContent=t(
      `Received. Reference: ${result.reference || result.enquiryId || "submitted"}. Our team will review your request.`,
      `تم الاستلام. الرقم المرجعي: ${result.reference || result.enquiryId || "تم الإرسال"}. سيراجع فريقنا طلبك ويتواصل معك.`
    );
    toast(t("Your enquiry has been received.","تم استلام طلبك بنجاح."));
  } catch(error) {
    $("#formNote").textContent=error.message || t("We could not send your enquiry. Please try again.","تعذر إرسال طلبك. يرجى المحاولة مرة أخرى.");
    toast(t("Enquiry could not be sent.","تعذر إرسال الطلب."));
  } finally {
    enquiryTsHandle?.reset();
    button.disabled=false;
    button.innerHTML=original;
  }
});

/* Customer account */
const overlay=$("#accountOverlay");
const accountMessage=$("#accountMessage");
const signedOut=$("#accountSignedOut");
const signedIn=$("#accountSignedIn");
const profileForm=$("#accountProfileForm");
let switchAuthModeFn=null;
let initialAuthPromise=null;
let pendingReturnTarget=null;
const customerRequest=async(path,options={})=>{
  const response=await fetch(CUSTOMER_API+path,{...options,credentials:"include",headers:{"content-type":"application/json",...(options.headers||{})}});
  const data=await response.json().catch(()=>({error:t("Unexpected server response.","استجابة غير متوقعة من الخادم.")}));
  if(!response.ok) throw new Error(data.error||t("Request failed.","تعذر إتمام الطلب."));
  return data;
};
function accountNotice(message,isError=false){
  accountMessage.textContent=message;
  accountMessage.style.color=isError?"#a43d32":"var(--teal)";
}
function openAccount(mode,returnTarget=null){
  if(!overlay)return;
  pendingReturnTarget=returnTarget||null;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  if(mode&&typeof switchAuthModeFn==="function") switchAuthModeFn(mode);
  refreshAccount().then(()=>{
    if(pendingReturnTarget&&!customerProfile&&accountMessage){
      accountNotice(t(
        "Sign in or create your free My SABIL account — we'll return you straight back to continue your enquiry.",
        "سجّل الدخول أو أنشئ حسابك المجاني في سبيل — وسنعيدك مباشرةً لمتابعة إرسال طلبك."
      ));
    }
  });
}
function closeAccount(){
  if(!overlay)return;
  pendingReturnTarget=null;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
}
function completeAuthReturn(){
  if(!pendingReturnTarget||!customerProfile?.id) return false;
  const target=pendingReturnTarget;
  pendingReturnTarget=null;
  if(overlay){
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden","true");
    document.body.style.overflow="";
  }
  if(target instanceof Element&&target.isConnected){
    setTimeout(()=>target.scrollIntoView({behavior:"smooth",block:"center"}),120);
  }
  toast(t(
    "Welcome! You're signed in — continue and submit your enquiry below.",
    "أهلاً بك! تم تسجيل دخولك — يمكنك الآن متابعة وإرسال طلبك أدناه."
  ));
  return true;
}
if($("#accountOpen")) $("#accountOpen").addEventListener("click",()=>openAccount());
if($("#accountClose")) $("#accountClose").addEventListener("click",closeAccount);
if(overlay) overlay.addEventListener("click",e=>{if(e.target===overlay)closeAccount();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay?.classList.contains("open"))closeAccount();});
function prefillEnquiryForm(){
  if(!enquiryFormEl||!customerProfile)return;
  if(enquiryFormEl.elements.name&&!enquiryFormEl.elements.name.value) enquiryFormEl.elements.name.value=customerProfile.fullName||"";
  if(enquiryFormEl.elements.contact&&!enquiryFormEl.elements.contact.value) enquiryFormEl.elements.contact.value=customerProfile.email||"";
}
function showSignedOut(){
  customerProfile=null;
  if(signedOut) signedOut.hidden=false;
  if(signedIn) signedIn.hidden=true;
  if($("#accountDashboard")) $("#accountDashboard").hidden=true;
  if(profileForm) profileForm.hidden=true;
  if(accountMessage) accountNotice(t("Sign in to view your requests and bookings.","سجّل الدخول لعرض طلباتك وحجوزاتك."));
  drawGoogleButton();
  window.dispatchEvent(new Event("sabil:auth-changed"));
}
function showSignedIn(profile){
  customerProfile=profile;
  if(signedOut) signedOut.hidden=true;
  if(signedIn) signedIn.hidden=false;
  if($("#accountName")) $("#accountName").textContent=profile.fullName||t("SABIL Customer","عميل سبيل");
  if($("#accountEmail")) $("#accountEmail").textContent=profile.email||"";
  if(profileForm){
    profileForm.elements.fullName.value=profile.fullName||"";
    profileForm.elements.country.value=profile.country||"";
    profileForm.elements.phoneCountryCode.value=profile.phoneCountryCode||"";
    profileForm.elements.phone.value=profile.phone||"";
    profileForm.hidden=!!profile.profileComplete;
  }
  if($("#accountDashboard")) $("#accountDashboard").hidden=!profile.profileComplete;
  if(accountMessage) accountNotice(profile.profileComplete
    ? t("Your SABIL account is ready.","حسابك في سبيل جاهز.")
    : t("Complete your profile to access your SABIL activity.","أكمل ملفك الشخصي للوصول إلى نشاطك في سبيل."));
  prefillEnquiryForm();
  window.dispatchEvent(new Event("sabil:auth-changed"));
}
async function refreshAccount(){
  try{
    const profile=await customerRequest("/customer-api/me",{method:"GET",headers:{}});
    showSignedIn(profile);
    if(profile.profileComplete) await loadCustomerDashboard();
  }catch(error){
    showSignedOut();
    if(!/sign in/i.test(error.message)) accountNotice(error.message,true);
  }
}
function silentAuthCheck(){
  if(initialAuthPromise) return initialAuthPromise;
  initialAuthPromise=fetch(CUSTOMER_API+"/customer-api/me",{method:"GET",credentials:"include"})
    .then(r=>r.ok?r.json():null)
    .then(profile=>{
      if(profile&&profile.id){
        customerProfile=profile;
        prefillEnquiryForm();
        window.dispatchEvent(new Event("sabil:auth-changed"));
      }
      return customerProfile;
    })
    .catch(()=>null);
  return initialAuthPromise;
}
window.SabilAuth=(()=>{
  const registeredSlots=new Set();
  function renderGate(slotEl){
    if(!slotEl)return;
    registeredSlots.add(slotEl);
    const u=customerProfile;
    if(u&&u.id){
      slotEl.innerHTML=`<div class="sabil-auth-gate is-signed-in"><div><strong>✓ ${t("Signed in with My SABIL","مسجّل الدخول بحسابي في سبيل")}</strong><small>${escHtml(u.fullName||"")} · <span dir="ltr">${escHtml(u.email||"")}</span></small></div></div>`;
      return;
    }
    slotEl.innerHTML=`<div class="sabil-auth-gate"><div><strong>${t("My SABIL account required to submit","يلزم التسجيل في «حسابي في سبيل» لإرسال الطلب")}</strong><small>${t("Sign in or register for free — you'll return right here to continue your enquiry.","سجّل الدخول أو أنشئ حساباً مجانياً — وسنعيدك مباشرة إلى هنا لمتابعة إرسال طلبك.")}</small></div><div class="sabil-auth-gate-actions"><button type="button" class="button button-small button-dark" data-gate-act="login">${t("Sign in","تسجيل الدخول")}</button><button type="button" class="button button-small button-bronze" data-gate-act="register">${t("Create account","إنشاء حساب")}</button></div></div>`;
    slotEl.querySelectorAll("[data-gate-act]").forEach(btn=>btn.addEventListener("click",()=>openAccount(btn.dataset.gateAct,slotEl.closest("form")||slotEl)));
  }
  function ensureGate(formEl){
    if(!formEl)return null;
    let slot=formEl.querySelector(".sabil-auth-gate-slot");
    if(!slot){
      slot=document.createElement("div");
      slot.className="sabil-auth-gate-slot";
      formEl.insertBefore(slot,formEl.firstChild);
    }
    renderGate(slot);
    return slot;
  }
  function syncAll(){
    registeredSlots.forEach(el=>{
      if(!el.isConnected){registeredSlots.delete(el);return;}
      renderGate(el);
    });
  }
  window.addEventListener("sabil:auth-changed",syncAll);
  window.addEventListener("sabil:lang-changed",syncAll);
  function requireSignIn(noteEl,returnEl){
    if(customerProfile&&customerProfile.id) return customerProfile;
    const msg=t(
      "Please sign in or create a free My SABIL account — you'll return right here to continue your enquiry.",
      "يرجى تسجيل الدخول أو إنشاء حساب مجاني في سبيل — وسنعيدك مباشرة إلى هنا لمتابعة إرسال طلبك."
    );
    if(noteEl) noteEl.textContent=msg;
    toast(msg);
    openAccount("register",returnEl||noteEl?.closest?.("form")||true);
    return null;
  }
  return {
    getUser:()=>customerProfile,
    isSignedIn:()=>!!(customerProfile&&customerProfile.id),
    open:openAccount,
    ensureReady:silentAuthCheck,
    renderGate,
    ensureGate,
    requireSignIn
  };
})();
if(enquiryFormEl) window.SabilAuth.ensureGate(enquiryFormEl);
silentAuthCheck();
function ensureSabilExport(){
  if(window.SabilExport) return Promise.resolve(window.SabilExport);
  return new Promise((resolve,reject)=>{
    const s=document.createElement("script");
    s.src="/assets/sabil-export.js?v=20261220v";
    s.onload=()=>resolve(window.SabilExport);
    s.onerror=()=>reject(new Error("Could not load PDF export module."));
    document.head.appendChild(s);
  });
}
function addAccountItems(target,items,formatter){
  const node=$(target); if(!node)return; node.replaceChildren();
  if(!items||!items.length){const empty=document.createElement("p");empty.className="account-empty";empty.textContent=t("Nothing to show yet.","لا توجد سجلات بعد.");node.append(empty);return;}
  items.forEach(item=>{
    const info=formatter(item);
    const entry=document.createElement("div");entry.className="account-entry";
    const row=document.createElement("div");row.style.cssText="display:flex;align-items:flex-start;justify-content:space-between;gap:8px";
    const textWrap=document.createElement("div");
    const title=document.createElement("strong");title.textContent=info.title||t("SABIL record","سجل سبيل");
    const detail=document.createElement("small");detail.textContent=info.detail||"";
    textWrap.append(title,detail);
    row.append(textWrap);
    const actionWrap=document.createElement("div");
    actionWrap.style.cssText="display:flex;align-items:center;gap:6px;flex-shrink:0";
    if(info.slipUrl){
      const slipA=document.createElement("a");
      slipA.href=info.slipUrl;
      slipA.target="_blank";
      slipA.rel="noopener";
      slipA.className="account-text-button";
      slipA.style.cssText="white-space:nowrap;font-size:11px;padding:2px 6px";
      slipA.textContent=t("Slip ↗","إيصال ↗");
      actionWrap.append(slipA);
    }
    if(info.exportKind){
      const pdfBtn=document.createElement("button");
      pdfBtn.type="button";
      pdfBtn.className="account-text-button";
      pdfBtn.style.cssText="white-space:nowrap;font-size:11px;padding:2px 6px";
      pdfBtn.textContent=t("PDF ↗","PDF ↗");
      pdfBtn.addEventListener("click",async()=>{
        try{
          const exp=await ensureSabilExport();
          const enriched={...item,full_name:item.full_name||customerProfile?.fullName||"",email:item.email||customerProfile?.email||"",phone:item.phone||[customerProfile?.phoneCountryCode,customerProfile?.phone].filter(Boolean).join(" ")};
          exp?.[info.exportKind]?.(enriched,document.documentElement.lang==="ar"?"ar":"en");
        }catch(e){toast(e.message);}
      });
      actionWrap.append(pdfBtn);
    }
    if(actionWrap.childNodes.length) row.append(actionWrap);
    entry.append(row);
    if(typeof info.afterRender==="function") info.afterRender(entry);
    node.append(entry);
  });
}
function money(minor,currency){
  if(minor===null||minor===undefined)return t("Amount not set","لم يحدد المبلغ");
  try{return new Intl.NumberFormat(undefined,{style:"currency",currency:currency||"LYD"}).format(Number(minor)/100);}
  catch{return `${(Number(minor)/100).toFixed(2)} ${currency||""}`;}
}
let pendingSlipPrefill=null;
function renderPaymentSlipUploader(d){
  const host=$("#accountPayments");
  if(!host)return;
  const wrap=document.createElement("div");
  wrap.style.cssText="margin-top:10px;padding-top:10px;border-top:1px dashed rgba(20,43,53,.15)";
  const payableBookings=(d.bookings||[]).filter(b=>Number(b.total_minor)>0&&b.status!=="cancelled");
  const payableQuotes=(d.quotations||[]).filter(q=>Number(q.total_minor)>0&&!["declined","cancelled"].includes(q.status));
  const payableMap={};
  payableBookings.forEach(b=>{payableMap["b:"+b.id]={minor:Number(b.total_minor),currency:b.currency||"USD",label:`${b.booking_number||b.booking_type} — ${(Number(b.total_minor)/100).toFixed(2)} ${b.currency||"USD"}`};});
  payableQuotes.forEach(q=>{payableMap["q:"+q.id]={minor:Number(q.total_minor),currency:q.currency||"USD",label:`${q.quote_number||t("Quotation","عرض سعر")} — ${(Number(q.total_minor)/100).toFixed(2)} ${q.currency||"USD"}`};});
  const payableKeys=Object.keys(payableMap);
  if(!payableKeys.length){
    const waitNote=document.createElement("p");
    waitNote.style.cssText="margin:0;font-size:12px;color:#5c6c72";
    waitNote.textContent=t("Payment options (Credit Card, IBAN Wire, Cash) will appear here once you receive a quotation from SABIL.","ستظهر خيارات الدفع (البطاقة، التحويل البنكي IBAN، نقداً) هنا فور استلامك عرض سعر من سبيل.");
    wrap.append(waitNote);
    host.append(wrap);
    return;
  }
  const toggleBtn=document.createElement("button");
  toggleBtn.type="button";
  toggleBtn.className="account-text-button";
  toggleBtn.style.cssText="font-size:12px;font-weight:700";
  toggleBtn.textContent=t("💳 Make a payment (Card / IBAN / Cash)","💳 إتمام الدفع (بطاقة / تحويل IBAN / نقداً)");
  const form=document.createElement("form");
  form.hidden=true;
  form.style.cssText="display:grid;gap:10px;margin-top:8px;padding:12px;border:1px solid rgba(20,43,53,.16);border-radius:10px;background:#fafaf7";
  const allOpts=payableKeys.map(k=>`<option value="${k}">${escHtml(payableMap[k].label)}</option>`).join("");
  form.innerHTML=`
    <div data-pay-tabs style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
      <button type="button" data-pm="card" style="padding:8px 6px;border-radius:7px;border:2px solid #142b35;background:#142b35;color:#fff;font-weight:700;font-size:11.5px;cursor:pointer">💳 ${t("Credit Card","بطاقة ائتمان")}</button>
      <button type="button" data-pm="iban" style="padding:8px 6px;border-radius:7px;border:1px solid #cbd5d0;background:#fff;color:#142b35;font-weight:700;font-size:11.5px;cursor:pointer">🏦 ${t("IBAN Wire","تحويل IBAN")}</button>
      <button type="button" data-pm="cash" style="padding:8px 6px;border-radius:7px;border:1px solid #cbd5d0;background:#fff;color:#142b35;font-weight:700;font-size:11.5px;cursor:pointer">💵 ${t("Cash","نقداً")}</button>
    </div>
    <label style="display:grid;gap:4px;font-size:11.5px;font-weight:700;color:#142b35">
      <span>${t("Select quotation / booking to pay","اختر عرض السعر / الحجز للدفع")}</span>
      <select name="link_ref" required style="padding:8px;border:1px solid #cbd5d0;border-radius:6px;font-size:12px">${allOpts}</select>
    </label>
    <div data-locked-total style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:7px;background:#fff;border:1px solid #cbd5d0;font-size:13px;font-weight:700;color:#142b35">
      <span>${t("Quotation Total","إجمالي عرض السعر")}</span>
      <span data-locked-val dir="ltr">—</span>
    </div>
    <input name="amount" type="hidden">
    <input name="currency" type="hidden">
    <div data-pm-box="card" style="padding:10px;border-radius:8px;background:#eef5f3;border:1px solid #c5ddd7;font-size:12px;color:#142b35">
      <strong>${t("Pay securely by Credit / Debit Card (Visa & Mastercard)","الدفع الآمن ببطاقة الائتمان / الخصم (فيزا وماستركارد)")}</strong>
      <p data-card-note style="margin:4px 0 0;color:#4a5e66;font-size:11.5px">${t("You will be redirected to our encrypted Stripe Checkout page. Payment confirms automatically.","سيتم تحويلك إلى صفحة الدفع المشفّرة عبر Stripe، ويتم تأكيد الدفع تلقائياً.")}</p>
    </div>
    <div data-pm-box="iban" hidden style="display:grid;gap:8px;padding:10px;border-radius:8px;background:#f4f7f9;border:1px solid #cfdbe4;font-size:12px;color:#142b35">
      <div data-iban-details style="display:grid;gap:4px"><span style="color:#5c6c72">${t("Loading bank details…","جارٍ تحميل بيانات الحساب البنكي…")}</span></div>
      <input name="reference" type="text" maxlength="120" placeholder="${t("Bank / wire transfer reference","رقم مرجع التحويل البنكي")}" style="padding:8px;border:1px solid #cbd5d0;border-radius:6px;font-size:12px">
      <label style="font-size:11.5px;color:#4a5e66">${t("Transfer receipt slip (optional, JPG/PNG/PDF, max 6 MB)","إيصال التحويل (اختياري، صورة أو PDF بحد أقصى 6 ميجابايت)")}
        <input name="file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" style="display:block;margin-top:4px;font-size:12px">
      </label>
    </div>
    <div data-pm-box="cash" hidden style="display:grid;gap:8px;padding:10px;border-radius:8px;background:#fef9ec;border:1px solid #e9d7a7;font-size:12px;color:#142b35">
      <div data-cash-details>${t("Loading cash instructions…","جارٍ تحميل تعليمات الدفع النقدي…")}</div>
      <input name="cash_note" type="text" maxlength="120" placeholder="${t("Preferred drop-off / arrival note (optional)","ملاحظة موعد أو مكان الدفع النقدي (اختياري)")}" style="padding:8px;border:1px solid #cbd5d0;border-radius:6px;font-size:12px">
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
      <small data-slip-status style="color:#142b35;font-size:11.5px"></small>
      <button type="submit" class="button button-small button-dark" data-pay-submit>${t("Pay by Credit Card →","ادفع بالبطاقة ←")}</button>
    </div>`;

  let activePm="card", paySettingsLoaded=false;
  const setPm=(pm)=>{
    activePm=pm;
    form.querySelectorAll("[data-pm]").forEach(b=>{
      const on=b.dataset.pm===pm;
      b.style.background=on?"#142b35":"#fff";
      b.style.color=on?"#fff":"#142b35";
      b.style.border=on?"2px solid #142b35":"1px solid #cbd5d0";
    });
    form.querySelectorAll("[data-pm-box]").forEach(box=>{box.hidden=box.dataset.pmBox!==pm;});
    const sub=form.querySelector("[data-pay-submit]");
    if(sub) sub.textContent=pm==="card"?t("Pay by Credit Card →","ادفع بالبطاقة ←"):pm==="iban"?t("Submit IBAN Transfer","تأكيد التحويل البنكي"):t("Confirm Cash Payment","تأكيد الدفع نقداً");
  };
  form.querySelectorAll("[data-pm]").forEach(b=>b.addEventListener("click",()=>setPm(b.dataset.pm)));
  const syncLockedTotal=()=>{
    const sel=payableMap[form.elements.link_ref?.value];
    if(!sel) return;
    form.elements.amount.value=(sel.minor/100).toFixed(2);
    form.elements.currency.value=sel.currency;
    const lv=form.querySelector("[data-locked-val]");
    if(lv) lv.textContent=`${(sel.minor/100).toFixed(2)} ${sel.currency}`;
  };
  form.elements.link_ref?.addEventListener("change",syncLockedTotal);
  syncLockedTotal();

  const loadPaySettings=async()=>{
    if(paySettingsLoaded) return;
    paySettingsLoaded=true;
    try{
      const r=await fetch(CUSTOMER_API+"/api/payment-settings");
      const ps=await r.json();
      const cn=form.querySelector("[data-card-note]");
      if(cn&&!ps.card_ready){
        cn.textContent=t("Credit card gateway is being activated. You can use IBAN Wire Transfer or Cash right now.","بوابة الدفع بالبطاقة قيد التفعيل حالياً. يمكنك استخدام التحويل البنكي (IBAN) أو الدفع نقداً الآن.");
      }
      const ib=form.querySelector("[data-iban-details]");
      if(ib){
        const wireNote=currentLang()==="ar"?(ps.wire_instructions_ar||ps.wire_instructions_en):(ps.wire_instructions_en||"");
        ib.innerHTML=`
          ${ps.bank_name?`<div><strong>${t("Bank","البنك")}:</strong> ${escHtml(ps.bank_name)}</div>`:""}
          ${ps.account_holder?`<div><strong>${t("Account Holder","اسم المستفيد")}:</strong> ${escHtml(ps.account_holder)}</div>`:""}
          ${ps.iban?`<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><strong>IBAN:</strong> <code dir="ltr" style="background:#fff;padding:2px 6px;border-radius:4px;border:1px solid #cbd5d0">${escHtml(ps.iban)}</code> <button type="button" data-copy-iban style="padding:2px 8px;font-size:11px;border:1px solid #142b35;border-radius:4px;background:#fff;cursor:pointer">${t("Copy","نسخ")}</button></div>`:`<div style="color:#855b0b">${t("IBAN details will be confirmed by SABIL Finance shortly.","سيتم تأكيد رقم الـ IBAN من قسم المالية لدى سبيل.")}</div>`}
          ${ps.swift_bic?`<div><strong>SWIFT / BIC:</strong> <code dir="ltr">${escHtml(ps.swift_bic)}</code></div>`:""}
          ${wireNote?`<p style="margin:4px 0 0;color:#4a5e66;font-size:11.5px">${escHtml(wireNote)}</p>`:""}`;
        const cp=ib.querySelector("[data-copy-iban]");
        if(cp) cp.addEventListener("click",()=>{navigator.clipboard?.writeText(ps.iban||"");cp.textContent=t("Copied ✓","تم النسخ ✓");setTimeout(()=>cp.textContent=t("Copy","نسخ"),2000);});
      }
      const cd=form.querySelector("[data-cash-details]");
      if(cd){
        const cashNote=currentLang()==="ar"?(ps.cash_instructions_ar||ps.cash_instructions_en):(ps.cash_instructions_en||"");
        cd.textContent=cashNote||t("Pay in cash at our Tripoli office or upon arrival.","الدفع نقداً في مكتبنا بطرابلس أو عند الوصول.");
      }
    }catch{}
  };

  toggleBtn.addEventListener("click",()=>{form.hidden=!form.hidden;if(!form.hidden) loadPaySettings();});
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    const st=form.querySelector("[data-slip-status]");
    const btn=form.querySelector('button[type="submit"]');
    const amount=form.elements.amount.value;
    const currency=form.elements.currency.value;
    const lr=form.elements.link_ref?.value||"";
    const booking_id=lr.startsWith("b:")?lr.slice(2):null;
    const quotation_id=lr.startsWith("q:")?lr.slice(2):null;
    btn.disabled=true;
    try{
      if(activePm==="card"){
        st.textContent=t("Starting secure card checkout…","جارٍ فتح صفحة الدفع الآمن بالبطاقة…");
        const r=await fetch(CUSTOMER_API+"/customer-api/payments/checkout",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({amount,currency,booking_id,quotation_id})});
        const out=await r.json().catch(()=>({error:t("Could not start checkout.","تعذر بدء الدفع.")}));
        if(!r.ok) throw new Error(out.error||t("Could not start checkout.","تعذر بدء الدفع."));
        window.location.href=out.checkoutUrl;
        return;
      }
      if(activePm==="iban"){
        const f=form.elements.file?.files?.[0];
        if(f){
          if(f.size>6*1024*1024) throw new Error(t("Max file size is 6 MB.","الحد الأقصى 6 ميجابايت."));
          st.textContent=t("Uploading receipt…","جارٍ رفع الإيصال…");
          const fd=new FormData();
          fd.append("amount",amount);fd.append("currency",currency);fd.append("method","bank_transfer");
          fd.append("reference",form.elements.reference?.value||"");
          if(booking_id) fd.append("booking_id",booking_id);
          if(quotation_id) fd.append("quotation_id",quotation_id);
          fd.append("file",f);
          const r=await fetch(CUSTOMER_API+"/customer-api/payments/upload",{method:"POST",credentials:"include",body:fd});
          const out=await r.json().catch(()=>({error:t("Upload failed.","تعذر رفع الإيصال.")}));
          if(!r.ok) throw new Error(out.error||t("Upload failed.","تعذر رفع الإيصال."));
        }else{
          st.textContent=t("Submitting wire transfer…","جارٍ تسجيل التحويل البنكي…");
          const r=await fetch(CUSTOMER_API+"/customer-api/payments/submit",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({method:"bank_transfer",amount,currency,booking_id,quotation_id,reference:form.elements.reference?.value||""})});
          const out=await r.json().catch(()=>({error:t("Submission failed.","تعذر الإرسال.")}));
          if(!r.ok) throw new Error(out.error||t("Submission failed.","تعذر الإرسال."));
        }
        toast(t("IBAN wire transfer submitted for verification.","تم إرسال التحويل البنكي للمراجعة."));
        await loadCustomerDashboard();
        return;
      }
      st.textContent=t("Confirming cash payment…","جارٍ تسجيل خيار الدفع النقدي…");
      const r=await fetch(CUSTOMER_API+"/customer-api/payments/submit",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({method:"cash",amount,currency,booking_id,quotation_id,reference:form.elements.cash_note?.value||"Cash payment"})});
      const out=await r.json().catch(()=>({error:t("Submission failed.","تعذر الإرسال.")}));
      if(!r.ok) throw new Error(out.error||t("Submission failed.","تعذر الإرسال."));
      toast(t("Cash payment option confirmed — SABIL Ops notified.","تم تأكيد الدفع النقدي وإشعار عمليات سبيل."));
      await loadCustomerDashboard();
    }catch(err){
      st.textContent=err.message;
      btn.disabled=false;
    }
  });
  if(pendingSlipPrefill){
    const pre=pendingSlipPrefill;
    pendingSlipPrefill=null;
    form.hidden=false;
    loadPaySettings();
    if(form.elements.link_ref&&pre.bookingId) form.elements.link_ref.value="b:"+pre.bookingId;
    syncLockedTotal();
    const st=form.querySelector("[data-slip-status]");
    if(st) st.textContent=t(`Booking ${pre.bookingNumber} confirmed! Choose Credit Card, IBAN Wire, or Cash below.`,`تم تأكيد الحجز ${pre.bookingNumber}! اختر الدفع بالبطاقة أو التحويل البنكي أو نقداً أدناه.`);
    setTimeout(()=>form.scrollIntoView({behavior:"smooth",block:"nearest"}),120);
  }
  wrap.append(toggleBtn,form);
  host.append(wrap);
}
function attachQuoteActions(entry,q){
  if(q.status!=="sent")return;
  const bar=document.createElement("div");
  bar.style.cssText="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center";
  const accBtn=document.createElement("button");
  accBtn.type="button";
  accBtn.className="button button-small button-bronze";
  accBtn.style.cssText="font-size:11.5px;padding:5px 10px";
  accBtn.textContent=t("✓ Accept Quote","✓ قبول العرض");
  const decBtn=document.createElement("button");
  decBtn.type="button";
  decBtn.className="account-text-button";
  decBtn.style.cssText="font-size:11.5px;color:#9b3b30";
  decBtn.textContent=t("Decline","رفض");
  const panel=document.createElement("div");
  panel.hidden=true;
  panel.style.cssText="width:100%;margin-top:6px;padding:9px;border:1px solid rgba(20,43,53,.14);border-radius:7px;background:#fafaf7;display:grid;gap:7px";

  accBtn.addEventListener("click",()=>{
    panel.hidden=false;
    const today=new Date().toISOString().slice(0,10);
    panel.innerHTML=`
      <small style="color:#142b35;font-weight:600">${t("Confirm acceptance to auto-create your SABIL booking (dates optional):","تأكيد القبول لإنشاء حجزك تلقائياً لدى سبيل (التواريخ اختيارية):")}</small>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        <label style="font-size:11px;display:grid;gap:2px"><span>${t("Start date","تاريخ البدء")}</span><input type="date" min="${today}" data-qa-start style="padding:5px;border:1px solid #cbd5d0;border-radius:5px;font-size:12px"></label>
        <label style="font-size:11px;display:grid;gap:2px"><span>${t("End date","تاريخ الانتهاء")}</span><input type="date" min="${today}" data-qa-end style="padding:5px;border:1px solid #cbd5d0;border-radius:5px;font-size:12px"></label>
      </div>
      <div style="display:flex;gap:6px;align-items:center;justify-content:flex-end">
        <button type="button" class="account-text-button" data-qa-cancel>${t("Cancel","إلغاء")}</button>
        <button type="button" class="button button-small button-dark" data-qa-confirm>${t("Confirm & Book Now","تأكيد وحجز الآن")}</button>
      </div>
      <small data-qa-err style="color:#a43d32;font-size:11px"></small>`;
    panel.querySelector("[data-qa-cancel]").addEventListener("click",()=>{panel.hidden=true;});
    panel.querySelector("[data-qa-confirm]").addEventListener("click",async ev=>{
      const btn=ev.currentTarget;
      const errEl=panel.querySelector("[data-qa-err]");
      const sd=panel.querySelector("[data-qa-start]").value||null;
      const ed=panel.querySelector("[data-qa-end]").value||null;
      if(sd&&ed&&ed<sd){errEl.textContent=t("End date cannot be before start date.","تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء.");return;}
      btn.disabled=true;btn.textContent=t("Booking…","جارٍ التأكيد…");
      try{
        const out=await customerRequest(`/customer-api/quotations/${encodeURIComponent(q.id)}/respond`,{method:"POST",body:JSON.stringify({action:"accept",start_date:sd,end_date:ed})});
        if(out.booking){
          pendingSlipPrefill={bookingId:out.booking.id,bookingNumber:out.booking.booking_number,totalMinor:out.booking.total_minor,currency:out.booking.currency};
          accountNotice(t(`Quote accepted! Booking ${out.booking.booking_number} is now confirmed — you can upload your transfer slip under Payments below.`,`تم قبول العرض! الحجز ${out.booking.booking_number} مؤكد الآن — يمكنك رفع إيصال التحويل في قسم المدفوعات أدناه.`));
          toast(t(`Booking ${out.booking.booking_number} created!`,`تم إنشاء الحجز ${out.booking.booking_number}!`));
        }else{
          toast(t("Quotation accepted!","تم قبول عرض السعر!"));
        }
        await loadCustomerDashboard();
      }catch(err){
        errEl.textContent=err.message;
        btn.disabled=false;btn.textContent=t("Confirm & Book Now","تأكيد وحجز الآن");
      }
    });
  });

  decBtn.addEventListener("click",()=>{
    panel.hidden=false;
    panel.innerHTML=`
      <small style="color:#142b35;font-weight:600">${t("Optional note so SABIL can adjust or revise the quote:","ملاحظة اختيارية لمساعدة فريق سبيل على تعديل العرض:")}</small>
      <input type="text" maxlength="500" data-qd-note placeholder="${t("e.g. Need different dates or budget adjustment","مثلاً: تغيير التواريخ أو تعديل الميزانية")}" style="padding:6px;border:1px solid #cbd5d0;border-radius:5px;font-size:12px">
      <div style="display:flex;gap:6px;align-items:center;justify-content:flex-end">
        <button type="button" class="account-text-button" data-qd-cancel>${t("Cancel","إلغاء")}</button>
        <button type="button" class="button button-small button-dark" style="background:#9b3b30" data-qd-confirm>${t("Decline Quote","تأكيد الرفض")}</button>
      </div>
      <small data-qd-err style="color:#a43d32;font-size:11px"></small>`;
    panel.querySelector("[data-qd-cancel]").addEventListener("click",()=>{panel.hidden=true;});
    panel.querySelector("[data-qd-confirm]").addEventListener("click",async ev=>{
      const btn=ev.currentTarget;
      const errEl=panel.querySelector("[data-qd-err]");
      btn.disabled=true;btn.textContent=t("Sending…","جارٍ الإرسال…");
      try{
        await customerRequest(`/customer-api/quotations/${encodeURIComponent(q.id)}/respond`,{method:"POST",body:JSON.stringify({action:"decline",note:panel.querySelector("[data-qd-note]").value.trim()})});
        toast(t("Quotation declined. SABIL has been notified.","تم رفض العرض وإبلاغ فريق سبيل."));
        await loadCustomerDashboard();
      }catch(err){
        errEl.textContent=err.message;
        btn.disabled=false;btn.textContent=t("Decline Quote","تأكيد الرفض");
      }
    });
  });

  bar.append(accBtn,decBtn,panel);
  entry.append(bar);
}
function escHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
let lastDashboardData=null;

function fmtRelTime(iso){
  if(!iso)return "";
  const ms=Date.parse(String(iso).includes("T")?iso:String(iso).replace(" ","T")+"Z");
  if(Number.isNaN(ms))return String(iso).slice(0,16);
  const diffMin=Math.max(0,Math.round((Date.now()-ms)/60000));
  if(diffMin<1)return t("just now","الآن");
  if(diffMin<60)return t(`${diffMin}m ago`,`منذ ${diffMin} د`);
  const diffHr=Math.round(diffMin/60);
  if(diffHr<24)return t(`${diffHr}h ago`,`منذ ${diffHr} س`);
  const diffDay=Math.round(diffHr/24);
  return t(`${diffDay}d ago`,`منذ ${diffDay} ي`);
}

function fmtRole(role){
  const r=String(role||"specialist").toLowerCase();
  const map={
    driver:["Chauffeur / Driver","سائق مختص"],
    guide:["Licensed Tour Guide","مرشد سياحي معتمد"],
    coordinator:["Trip Coordinator","منسّق رحلات"],
    operator:["Media / Drone Operator","مشغّل معدات وإعلام"],
    manager:["Operations Manager","مدير عمليات"],
    field:["Field Specialist","أخصائي ميداني"],
    staff:["SABIL Specialist","أخصائي سبيل"]
  };
  const pair=map[r]||[role?String(role).replace(/_/g," "):"SABIL Specialist","أخصائي سبيل"];
  return t(pair[0],pair[1]);
}

function fmtEvisaStatus(st){
  const map={
    draft:["Draft","مسودة"],
    submitted_to_sabil:["Received by SABIL","تم الاستلام لدى سبيل"],
    under_review:["Under review","قيد المراجعة"],
    documents_required:["Documents required","مستندات مطلوبة"],
    ready_for_sponsorship:["Sponsorship ready","جاهز للكفالة"],
    submitted_to_authority:["Filed with authority","مُقدَّم للسلطات"],
    approved:["Approved","تمت الموافقة"],
    rejected:["Rejected","مرفوض"],
    withdrawn:["Withdrawn","تم السحب"]
  };
  const pair=map[st];
  return pair?t(pair[0],pair[1]):String(st||"").replace(/_/g," ");
}

function fmtMissionStatus(m){
  if(m.status==="completed")return {label:t("Completed","مكتملة"),cls:"is-done"};
  if(m.is_live_mission&&m.mission_arrived_at)return {label:t("Arrived at destination","وصل إلى الوجهة"),cls:"is-arrived"};
  if(m.is_live_mission)return {label:t("Live · En route","مباشر · في الطريق"),cls:"is-live"};
  if(m.status==="in_progress")return {label:t("In progress","قيد التنفيذ"),cls:"is-live"};
  if(m.status==="accepted")return {label:t("Confirmed by specialist","مؤكّدة من الأخصائي"),cls:"is-accepted"};
  return {label:t("Team dispatched","تم تعيين الفريق"),cls:"is-assigned"};
}

function fmtCheckinMsg(ck){
  const msg=String(ck.message||"");
  if(ck.type==="arrival"){
    const m=msg.match(/arrival at ([^(]+)/i);
    const place=m?m[1].trim():"";
    return place?t(`Specialist arrived at ${place}`,`وصل الأخصائي إلى ${place}`):t("Specialist arrived at destination","وصل الأخصائي إلى الوجهة");
  }
  if(ck.type==="dispatched"){
    return t("SABIL Operations assigned your field specialist","عيّنت عمليات سبيل الأخصائي الميداني لرحلتك");
  }
  if(/in progress/i.test(msg))return t("Mission started — specialist en route","بدأت المهمة — الأخصائي في الطريق");
  if(/accepted/i.test(msg))return t("Specialist confirmed assignment & schedule","أكّد الأخصائي استلام المهمة والجدول");
  if(/completed/i.test(msg))return t("Mission marked completed","تم إتمام المهمة بنجاح");
  return msg;
}

function initialsOf(name){
  const parts=String(name||"SB").trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0]||"S")+(parts[1]?.[0]||parts[0]?.[1]||"")).toUpperCase();
}

function renderClientTripHub(d){
  const dash=$("#accountDashboard");
  if(!dash)return;
  let hub=$("#clientTripHub");
  if(!hub){
    hub=document.createElement("div");
    hub.id="clientTripHub";
    hub.className="trip-hub";
    const grid=dash.querySelector(".account-data-grid");
    if(grid) dash.insertBefore(hub,grid);
    else dash.append(hub);
  }
  const bookings=d.bookings||[];
  const quotes=d.quotations||[];
  const evisas=d.evisas||[];
  const missions=d.missions||[];
  const todayIso=new Date().toISOString().slice(0,10);

  const activeBookings=bookings.filter(b=>!["cancelled","completed"].includes(b.status));
  const upcomingBk=activeBookings
    .filter(b=>b.start_date)
    .sort((a,b)=>String(a.start_date).localeCompare(String(b.start_date)))[0]||activeBookings[0]||null;
  let countdownTxt="";
  if(upcomingBk?.start_date){
    const diffDays=Math.round((Date.parse(upcomingBk.start_date+"T00:00:00Z")-Date.parse(todayIso+"T00:00:00Z"))/86400000);
    if(diffDays>1) countdownTxt=t(`Starts in ${diffDays} days`,`تبدأ خلال ${diffDays} أيام`);
    else if(diffDays===1) countdownTxt=t("Starts tomorrow","تبدأ غداً");
    else if(diffDays===0) countdownTxt=t("Starts today!","تبدأ اليوم!");
    else if(upcomingBk.end_date&&upcomingBk.end_date>=todayIso) countdownTxt=t("In progress now","جارية الآن");
  }
  const pendingQuotes=quotes.filter(q=>q.status==="sent").length;
  const liveMissions=missions.filter(m=>m.is_live_mission||m.status==="in_progress").length;
  const activeMissions=missions.filter(m=>m.status!=="completed");
  const latestEvisa=evisas[0]||null;

  // Build Mission / Assigned Team HTML
  let missionCardsHtml="";
  if(missions.length){
    missionCardsHtml=missions.slice(0,4).map(m=>{
      const st=fmtMissionStatus(m);
      const stepIdx=m.status==="completed"?4:m.status==="in_progress"?3:m.status==="accepted"?2:1;
      const steps=[
        t("Dispatched","تعيين"),
        t("Confirmed","تأكيد"),
        t("En Route","في الطريق"),
        t("Completed","مكتملة")
      ];
      const routeTxt=(m.origin_name&&m.target_name)
        ? `${escHtml(m.origin_name)} → ${escHtml(m.target_name)}`
        : escHtml(m.route_location||m.target_name||"");
      const phoneDigits=String(m.staff_phone||"").replace(/[^\d]/g,"");
      const telHref=m.staff_phone?`tel:${encodeURIComponent(String(m.staff_phone).trim())}`:"";
      const waHref=phoneDigits?`https://wa.me/${phoneDigits}?text=${encodeURIComponent(t(`Hello ${m.staff_name}, I am your SABIL guest (${m.booking_number||m.assignment_number}).`,`مرحباً ${m.staff_name}، أنا ضيف سبيل (${m.booking_number||m.assignment_number}).`))}`:"";

      let liveBanner="";
      if(m.is_live_mission&&m.mission_arrived_at){
        liveBanner=`<div class="th-live-strip is-arrived"><span class="th-live-dot"></span><span>${escHtml(t(`Arrived at ${m.target_name||"destination"}`,`تم الوصول إلى ${m.target_name||"الوجهة"}`))} · ${escHtml(fmtRelTime(m.mission_arrived_at))}</span></div>`;
      }else if(m.is_live_mission){
        const distPart=m.eta_distance_km!=null
          ? t(`~${m.eta_distance_km} km to ${m.target_name||"destination"}`,`تبعد ~${m.eta_distance_km} كم عن ${m.target_name||"الوجهة"}`)
          : t(`Live mission active${m.target_name?" → "+m.target_name:""}`,`المهمة نشطة الآن${m.target_name?" ← "+m.target_name:""}`);
        liveBanner=`<div class="th-live-strip is-live"><span class="th-live-dot"></span><span>${escHtml(distPart)}${m.mission_updated_at?` · ${escHtml(t("Synced","تحديث"))} ${escHtml(fmtRelTime(m.mission_updated_at))}`:""}</span></div>`;
      }

      const checkinsHtml=(m.checkins||[]).slice(0,3).map(ck=>`
        <li><span>${escHtml(fmtCheckinMsg(ck))}</span><time>${escHtml(fmtRelTime(ck.created_at))}</time></li>
      `).join("");

      return `
        <article class="th-card ${m.is_live_mission?"is-live-card":""}">
          <div class="th-card-top">
            <div>
              <div class="th-card-kicker">${escHtml(m.booking_number||m.assignment_number||"SABIL")}${m.division?` · ${escHtml(m.division)}`:""}</div>
              <h5>${escHtml(m.title||t("SABIL Ground Assignment","مهمة ميدانية من سبيل"))}</h5>
            </div>
            <span class="th-pill ${st.cls}">${m.is_live_mission?'<i class="th-dot-mini"></i>':""}${escHtml(st.label)}</span>
          </div>
          ${liveBanner}
          <div class="th-staff-box">
            <div class="th-avatar" aria-hidden="true">${escHtml(initialsOf(m.staff_name))}</div>
            <div class="th-staff-meta">
              <strong>${escHtml(m.staff_name||t("SABIL Specialist","أخصائي سبيل"))}</strong>
              <small>${escHtml(fmtRole(m.staff_role))}${m.staff_phone?` · <span dir="ltr">${escHtml(m.staff_phone)}</span>`:""}</small>
            </div>
            <div class="th-staff-actions">
              ${telHref?`<a class="th-contact-btn" href="${telHref}">${t("Call","اتصال")}</a>`:""}
              ${waHref?`<a class="th-contact-btn is-wa" href="${waHref}" target="_blank" rel="noopener">${t("WhatsApp","واتساب")}</a>`:""}
            </div>
          </div>
          <div class="th-meta-row">
            ${m.start_date?`<span><strong>${t("Dates","التواريخ")}:</strong> ${escHtml(m.start_date)}${m.end_date&&m.end_date!==m.start_date?` – ${escHtml(m.end_date)}`:""}</span>`:""}
            ${routeTxt?`<span><strong>${t("Route","المسار")}:</strong> ${routeTxt}</span>`:""}
            ${m.pickup_point?`<span><strong>${t("Pickup","نقطة الالتقاء")}:</strong> ${escHtml(m.pickup_point)}</span>`:""}
            ${m.checklist_total>0?`<span><strong>${t("Checkpoints","المراحل")}:</strong> ${m.checklist_done}/${m.checklist_total}</span>`:""}
          </div>
          <div class="th-stepper" aria-label="${escHtml(t("Mission progress","تقدم المهمة"))}">
            ${steps.map((lbl,idx)=>`<div class="th-step ${idx+1<stepIdx?"is-done":idx+1===stepIdx?"is-active":""}"><span></span><small>${escHtml(lbl)}</small></div>`).join("")}
          </div>
          ${checkinsHtml?`<ul class="th-checkin-list">${checkinsHtml}</ul>`:""}
        </article>`;
    }).join("");
  }else if(activeBookings.length){
    missionCardsHtml=`
      <div class="th-empty-card">
        <strong>${t("Ground team assignment pending","جارٍ تخصيص الفريق الميداني")}</strong>
        <p>${t("Once SABIL Operations dispatches your driver, guide, or coordinator for your confirmed booking, their contact card and live mission status will appear right here.","بمجرد تعيين السائق أو المرشد أو المنسّق لحجزك المؤكد من قبل عمليات سبيل، ستظهر بطاقة التواصل وحالة الرحلة المباشرة هنا تلقائياً.")}</p>
      </div>`;
  }

  // Build Visual eVisa Progress Tracker HTML
  let evisaHtml="";
  if(evisas.length){
    evisaHtml=evisas.slice(0,3).map(ev=>{
      const st=String(ev.status||"submitted_to_sabil");
      const isNegative=st==="rejected"||st==="withdrawn";
      const isDocsReq=st==="documents_required";
      const stageMap={draft:0,submitted_to_sabil:1,under_review:2,documents_required:2,ready_for_sponsorship:3,submitted_to_authority:4,approved:5,rejected:5,withdrawn:5};
      const curStage=stageMap[st]??1;
      const stages=[
        t("Received","الاستلام"),
        t("Review","المراجعة"),
        t("Sponsorship","الكفالة"),
        t("Authority","السلطات"),
        isNegative?fmtEvisaStatus(st):t("Approved","الموافقة")
      ];
      return `
        <article class="th-card th-evisa-card ${st==="approved"?"is-approved":isDocsReq?"is-warn":isNegative?"is-neg":""}">
          <div class="th-card-top">
            <div>
              <div class="th-card-kicker">${escHtml(ev.application_number||"SBL-EV")} · ${escHtml(ev.nationality||"")}</div>
              <h5>${t("Libya eVisa","التأشيرة الإلكترونية إلى ليبيا")} · ${escHtml(ev.intended_arrival_date||"")} → ${escHtml(ev.intended_departure_date||"")}</h5>
            </div>
            <span class="th-pill ${st==="approved"?"is-arrived":isDocsReq?"is-warn":isNegative?"is-neg":"is-accepted"}">${escHtml(fmtEvisaStatus(st))}</span>
          </div>
          <div class="th-stepper th-stepper-5" aria-label="${escHtml(t("eVisa progress","تقدم التأشيرة"))}">
            ${stages.map((lbl,idx)=>{
              const n=idx+1;
              let cls="";
              if(n<curStage) cls="is-done";
              else if(n===curStage) cls=isNegative?"is-neg":isDocsReq?"is-warn":"is-active";
              return `<div class="th-step ${cls}"><span></span><small>${escHtml(lbl)}</small></div>`;
            }).join("")}
          </div>
          ${isDocsReq?`<div class="th-alert-bar"><span>${t("Additional passport or supporting documents are requested to proceed.","مطلوب رفع مستندات إضافية لاستكمال طلب التأشيرة.")}</span><a href="evisa.html#evisa-apply">${t("Upload documents →","رفع المستندات ←")}</a></div>`:""}
          <div class="th-meta-row">
            <span><strong>${t("Documents","المستندات")}:</strong> ${Number(ev.doc_count||0)}</span>
            ${ev.entry_point?`<span><strong>${t("Entry port","منفذ الدخول")}:</strong> ${escHtml(ev.entry_point)}</span>`:""}
            ${ev.submitted_to_authority_at?`<span><strong>${t("Filed","تاريخ التقديم")}:</strong> ${escHtml(String(ev.submitted_to_authority_at).slice(0,10))}</span>`:""}
          </div>
          ${ev.latest_event_message?`<p class="th-evisa-note">${escHtml(ev.latest_event_message)}${ev.latest_event_at?` <time>· ${escHtml(fmtRelTime(ev.latest_event_at))}</time>`:""}</p>`:""}
          <div class="th-card-foot">
            <a class="account-visa-link" href="evisa.html#evisa-apply">${t("Open eVisa Desk & documents ↗","فتح ملف التأشيرة والمستندات ↗")}</a>
          </div>
        </article>`;
    }).join("");
  }else{
    evisaHtml=`
      <div class="th-evisa-cta">
        <div>
          <strong>${t("Planning to enter Libya?","هل تخطط لزيارة ليبيا؟")}</strong>
          <small>${t("Start your authorized SABIL-assisted Libya eVisa and track every milestone live here.","ابدأ طلب التأشيرة الإلكترونية عبر سبيل وتابع كل خطوة مباشرة من هنا.")}</small>
        </div>
        <a class="button button-small button-bronze" href="evisa.html#evisa-apply">${t("Apply for eVisa","قدّم للتأشيرة")}</a>
      </div>`;
  }

  hub.innerHTML=`
    <div class="th-head">
      <div>
        <div class="section-kicker">${t("LIVE CONCIERGE & TRIP STATUS","متابعة الرحلة والخدمات المباشرة")}</div>
        <h4>${t("Client Trip Hub","مركز متابعة رحلتك")}</h4>
      </div>
      <div class="th-head-actions">
        <button type="button" class="th-refresh-btn" id="thRefreshBtn">${t("↻ Refresh live status","↻ تحديث الحالة")}</button>
        <a class="th-contact-btn is-wa" href="https://wa.me/218910640201?text=${encodeURIComponent(t("Hello SABIL Operations, I need assistance with my trip.","مرحباً عمليات سبيل، أحتاج مساعدة بخصوص رحلتي."))}" target="_blank" rel="noopener">${t("24/7 Ops WhatsApp","واتساب العمليات")}</a>
      </div>
    </div>

    <div class="th-kpi-grid">
      <div class="th-kpi">
        <small>${t("Active Bookings","الحجوزات النشطة")}</small>
        <strong>${activeBookings.length}</strong>
        <span>${countdownTxt?escHtml(countdownTxt):(bookings.length?t(`${bookings.length} total`,`${bookings.length} إجمالي`):t("No bookings yet","لا حجوزات بعد"))}</span>
      </div>
      <div class="th-kpi ${pendingQuotes>0?"is-accent":""}">
        <small>${t("Quotes to Review","عروض بانتظار قرارك")}</small>
        <strong>${pendingQuotes}</strong>
        <span>${pendingQuotes>0?t("Ready for 1-click booking","جاهزة للقبول الفوري"):t(`${quotes.length} total quotes`,`${quotes.length} عروض إجمالاً`)}</span>
      </div>
      <div class="th-kpi">
        <small>${t("Libya eVisa","التأشيرة الإلكترونية")}</small>
        <strong>${latestEvisa?escHtml(fmtEvisaStatus(latestEvisa.status)):t("None","لا يوجد")}</strong>
        <span>${latestEvisa?escHtml(latestEvisa.application_number||""):t("Available via SABIL","متاحة عبر سبيل")}</span>
      </div>
      <div class="th-kpi ${liveMissions>0?"is-live-kpi":""}">
        <small>${t("Assigned Field Team","الفريق الميداني")}</small>
        <strong>${activeMissions.length}</strong>
        <span>${liveMissions>0?t(`${liveMissions} live en route`,`${liveMissions} في الطريق الآن`):(missions.length?t("Synced with /staff","متصل مع الفريق"):t("Dispatched on booking","يُعيَّن عند التأكيد"))}</span>
      </div>
    </div>

    ${missionCardsHtml?`<div class="th-subblock"><div class="th-subhead">${t("Assigned Specialist & Live Mission Updates","الأخصائي المعيّن وتحديثات الرحلة المباشرة")}</div><div class="th-cards-stack">${missionCardsHtml}</div></div>`:""}
    <div class="th-subblock"><div class="th-subhead">${t("Libya eVisa Progress","متابعة التأشيرة الإلكترونية")}</div><div class="th-cards-stack">${evisaHtml}</div></div>
  `;

  const refBtn=$("#thRefreshBtn",hub);
  if(refBtn) refBtn.addEventListener("click",async()=>{
    refBtn.disabled=true;
    refBtn.textContent=t("Syncing…","جارٍ التحديث…");
    await loadCustomerDashboard();
    toast(t("Live trip status refreshed.","تم تحديث حالة رحلتك المباشرة."));
  });
}

async function loadCustomerDashboard(){
  try{
    const d=await customerRequest("/customer-api/dashboard",{method:"GET",headers:{}});
    lastDashboardData=d;
    renderClientTripHub(d);
    const missionByBooking=new Map();
    (d.missions||[]).forEach(m=>{if(m.booking_id&&!missionByBooking.has(m.booking_id))missionByBooking.set(m.booking_id,m);});
    addAccountItems("#accountEnquiries",d.enquiries,(x)=>({title:x.subject||t("General enquiry","استفسار عام"),detail:`${x.status||t("Received","تم الاستلام")} · ${x.created_at||""}`}));
    addAccountItems("#accountQuotations",d.quotations,(x)=>({title:`${x.quote_number||t("Quotation","عرض سعر")}${x.enquiry_subject?" — "+x.enquiry_subject:""}`,detail:`${money(x.total_minor,x.currency)} · ${x.status||t("Pending","قيد الانتظار")}${x.valid_until?t(" · Valid until "," · صالح حتى ")+x.valid_until:""}`,exportKind:"quotation",afterRender:(entry)=>attachQuoteActions(entry,x)}));
    addAccountItems("#accountBookings",d.bookings,(x)=>{
      const m=missionByBooking.get(x.id);
      return {
        title:x.booking_number||x.booking_type||t("Booking","حجز"),
        detail:`${x.start_date||""}${x.end_date?" – "+x.end_date:""}${x.start_date?" · ":""}${x.status||t("Pending","قيد الانتظار")}${x.total_minor?" · "+money(x.total_minor,x.currency):""}`,
        exportKind:"booking",
        afterRender:(entry)=>{
          if(!m)return;
          const badge=document.createElement("div");
          badge.className="th-bk-team-badge";
          const st=fmtMissionStatus(m);
          badge.textContent=t(`Assigned: ${m.staff_name} (${st.label})`,`المعيّن: ${m.staff_name} (${st.label})`);
          entry.append(badge);
        }
      };
    });
    addAccountItems("#accountPayments",d.payments,(x)=>({title:money(x.amount_minor,x.currency),detail:`${x.status||t("Payment","دفعة")} · ${x.method||t("Method not specified","الطريقة غير محددة")}${x.reference?" · "+x.reference:""}`,exportKind:"payment",slipUrl:x.receipt_file_id?`${CUSTOMER_API}/customer-api/files/${encodeURIComponent(x.receipt_file_id)}`:null}));
    renderPaymentSlipUploader(d);
  }catch(error){accountNotice(error.message,true);}
}
window.addEventListener("sabil:lang-changed",()=>{if(lastDashboardData&&!$("#accountDashboard")?.hidden)renderClientTripHub(lastDashboardData);});
if(profileForm) profileForm.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!profileForm.reportValidity())return;
  const button=profileForm.querySelector('button[type="submit"]');
  button.disabled=true;button.textContent=t("Saving…","جارٍ الحفظ…");
  try{
    const body=Object.fromEntries(new FormData(profileForm).entries());
    await customerRequest("/customer-api/me",{method:"PATCH",body:JSON.stringify(body)});
    await refreshAccount();
    toast(t("Profile saved.","تم حفظ الملف الشخصي."));
  }catch(error){accountNotice(error.message,true);}
  finally{button.disabled=false;button.textContent=t("Save profile","حفظ الملف الشخصي");}
});
if($("#accountEditProfile")) $("#accountEditProfile").addEventListener("click",()=>{
  profileForm.hidden=false;
  $("#accountDashboard").hidden=true;
  accountNotice(t("Update your name, country or phone details, then save.","حدّث اسمك أو بلدك أو رقم هاتفك ثم احفظ."));
});
if($("#accountLogout")) $("#accountLogout").addEventListener("click",async()=>{
  try{
    await customerRequest("/customer-api/logout",{method:"POST",body:"{}"});
    showSignedOut();accountNotice(t("You have signed out.","تم تسجيل خروجك."));
  }catch(error){accountNotice(error.message,true);}
});
let googleButtonDrawn=false;
function drawGoogleButton(){
  if(!window.google?.accounts?.id||googleButtonDrawn)return;
  $("#googleSignInButton").replaceChildren();
  google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:async response=>{
    accountNotice(t("Signing in with Google…","جارٍ تسجيل الدخول عبر Google…"));
    try{
      const result=await customerRequest("/customer-api/google",{method:"POST",body:JSON.stringify({credential:response.credential})});
      await refreshAccount();
      if(!completeAuthReturn()) toast(result.message||t("Signed in.","تم تسجيل الدخول."));
    }catch(error){accountNotice(error.message,true);}
  }});
  google.accounts.id.renderButton($("#googleSignInButton"),{type:"standard",theme:"outline",size:"large",text:"continue_with",shape:"rectangular",width:280});
  googleButtonDrawn=true;
}
function waitForGoogle(tries=0){
  if(window.google?.accounts?.id){drawGoogleButton();return;}
  if(tries<30)setTimeout(()=>waitForGoogle(tries+1),300);
}
waitForGoogle();

function initEmailAuthUI(){
  const box=$("#accountSignedOut");
  if(!box||$("#accountEmailAuth"))return;
  const firstMuted=box.querySelector(".account-muted");
  if(firstMuted){
    firstMuted.dataset.en="Use Google or your email and password to securely access your SABIL activity.";
    firstMuted.dataset.ar="استخدم حساب Google أو بريدك الإلكتروني وكلمة المرور للوصول بأمان إلى نشاطك في سبيل.";
    firstMuted.textContent=t(firstMuted.dataset.en,firstMuted.dataset.ar);
  }
  const smallNote=box.querySelector(".account-small");
  if(smallNote) smallNote.remove();

  const wrap=document.createElement("div");
  wrap.id="accountEmailAuth";
  wrap.innerHTML=`
    <div class="account-divider"><span data-en="or with email" data-ar="أو بالبريد الإلكتروني">or with email</span></div>
    <div class="account-auth-tabs" role="tablist">
      <button class="account-auth-tab active" data-auth-tab="login" data-en="Sign in" data-ar="تسجيل الدخول" type="button">Sign in</button>
      <button class="account-auth-tab" data-auth-tab="register" data-en="Create account" data-ar="إنشاء حساب" type="button">Create account</button>
    </div>
    <form class="account-auth-form" id="accountLoginForm">
      <label><span data-en="Email address" data-ar="البريد الإلكتروني">Email address</span><input type="email" name="email" autocomplete="email" required placeholder="you@example.com"></label>
      <label><span data-en="Password" data-ar="كلمة المرور">Password</span><input type="password" name="password" autocomplete="current-password" required minlength="8"></label>
      <div class="account-auth-actions">
        <button class="button button-dark" type="submit" data-en="Sign in" data-ar="تسجيل الدخول">Sign in</button>
        <button class="account-text-button" id="accountShowReset" type="button" data-en="Forgot password?" data-ar="نسيت كلمة المرور؟">Forgot password?</button>
      </div>
    </form>
    <form class="account-auth-form hidden" id="accountRegisterForm">
      <label><span data-en="Full name" data-ar="الاسم الكامل">Full name</span><input type="text" name="fullName" autocomplete="name" required maxlength="120"></label>
      <label><span data-en="Email address" data-ar="البريد الإلكتروني">Email address</span><input type="email" name="email" autocomplete="email" required placeholder="you@example.com"></label>
      <label><span data-en="Password (8+ characters)" data-ar="كلمة المرور (8 أحرف على الأقل)">Password (8+ characters)</span><input type="password" name="password" autocomplete="new-password" required minlength="8" maxlength="128"></label>
      <div class="sabil-turnstile-slot" id="registerTurnstileSlot"></div>
      <div class="account-auth-actions">
        <button class="button button-bronze" type="submit" data-en="Create account" data-ar="إنشاء حساب">Create account</button>
      </div>
    </form>
    <form class="account-auth-form hidden" id="accountResetForm">
      <label><span data-en="Account email" data-ar="البريد الإلكتروني للحساب">Account email</span><input type="email" name="email" id="resetEmail" autocomplete="email" required placeholder="you@example.com"></label>
      <div id="resetCodeStep" class="hidden" style="display:grid;gap:12px">
        <label><span data-en="6-digit reset code" data-ar="رمز إعادة التعيين (6 أرقام)">6-digit reset code</span><input type="text" name="code" id="resetCode" inputmode="numeric" maxlength="10" placeholder="123456"></label>
        <label><span data-en="New password (8+ characters)" data-ar="كلمة المرور الجديدة (8 أحرف على الأقل)">New password (8+ characters)</span><input type="password" name="password" id="resetNewPw" autocomplete="new-password" minlength="8" maxlength="128"></label>
      </div>
      <div class="sabil-turnstile-slot" id="resetTurnstileSlot"></div>
      <div class="account-auth-actions">
        <button class="button button-dark" id="resetSubmitBtn" type="submit" data-en="Send reset code" data-ar="إرسال رمز التعيين">Send reset code</button>
        <button class="account-text-button" id="accountBackToLogin" type="button" data-en="Back to sign in" data-ar="العودة لتسجيل الدخول">Back to sign in</button>
      </div>
    </form>`;
  box.append(wrap);

  let resetStage="request";
  const showMode=(mode)=>{
    $("#accountLoginForm").classList.toggle("hidden",mode!=="login");
    $("#accountRegisterForm").classList.toggle("hidden",mode!=="register");
    $("#accountResetForm").classList.toggle("hidden",mode!=="reset");
    $$("[data-auth-tab]",wrap).forEach(b=>b.classList.toggle("active",b.dataset.authTab===mode));
    if(mode==="register"){
      window.SabilTurnstile.mount("account-register",$("#registerTurnstileSlot"),"register");
    }
    if(mode==="reset"){
      resetStage="request";
      $("#resetCodeStep").classList.add("hidden");
      $("#resetCode").required=false;
      $("#resetNewPw").required=false;
      const rstSlot=$("#resetTurnstileSlot");
      if(rstSlot) rstSlot.classList.remove("hidden");
      window.SabilTurnstile.mount("account-reset",rstSlot,"password_reset");
      const btn=$("#resetSubmitBtn");
      btn.dataset.en="Send reset code";btn.dataset.ar="إرسال رمز التعيين";
      btn.textContent=t(btn.dataset.en,btn.dataset.ar);
    }
  };
  switchAuthModeFn=showMode;
  $$("[data-auth-tab]",wrap).forEach(b=>b.addEventListener("click",()=>showMode(b.dataset.authTab)));
  $("#accountShowReset").addEventListener("click",()=>showMode("reset"));
  $("#accountBackToLogin").addEventListener("click",()=>showMode("login"));

  $("#accountLoginForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const f=e.currentTarget;
    if(!f.reportValidity())return;
    const btn=f.querySelector('button[type="submit"]');
    btn.disabled=true;
    accountNotice(t("Signing in…","جارٍ تسجيل الدخول…"));
    try{
      const body=Object.fromEntries(new FormData(f).entries());
      const result=await customerRequest("/customer-api/login",{method:"POST",body:JSON.stringify(body)});
      f.reset();
      await refreshAccount();
      if(!completeAuthReturn()) toast(result.message||t("Signed in.","تم تسجيل الدخول."));
    }catch(err){accountNotice(err.message,true);}
    finally{btn.disabled=false;}
  });

  $("#accountRegisterForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const f=e.currentTarget;
    if(!f.reportValidity())return;
    const tsToken=window.SabilTurnstile.get("account-register").getToken();
    if(!tsToken){accountNotice(window.SabilTurnstile.promptMessage(),true);return;}
    const btn=f.querySelector('button[type="submit"]');
    btn.disabled=true;
    accountNotice(t("Creating your account…","جارٍ إنشاء حسابك…"));
    try{
      const body=Object.fromEntries(new FormData(f).entries());
      body.language=language;
      body["cf-turnstile-response"]=tsToken;
      const result=await customerRequest("/customer-api/register",{method:"POST",body:JSON.stringify(body)});
      f.reset();
      await refreshAccount();
      if(!completeAuthReturn()) toast(result.message||t("Account created.","تم إنشاء الحساب."));
    }catch(err){accountNotice(err.message,true);}
    finally{window.SabilTurnstile.get("account-register").reset();btn.disabled=false;}
  });

  $("#accountResetForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const f=e.currentTarget;
    if(!f.reportValidity())return;
    const btn=$("#resetSubmitBtn");
    if(resetStage==="request"){
      const tsToken=window.SabilTurnstile.get("account-reset").getToken();
      if(!tsToken){accountNotice(window.SabilTurnstile.promptMessage(),true);return;}
      btn.disabled=true;
      try{
        const out=await customerRequest("/customer-api/password-reset/request",{method:"POST",body:JSON.stringify({email:$("#resetEmail").value,"cf-turnstile-response":tsToken})});
        accountNotice(out.message||t("Check your email for the 6-digit reset code.","تحقق من بريدك الإلكتروني للحصول على رمز التعيين المكون من 6 أرقام."));
        resetStage="confirm";
        $("#resetCodeStep").classList.remove("hidden");
        $("#resetCode").required=true;
        $("#resetNewPw").required=true;
        $("#resetTurnstileSlot")?.classList.add("hidden");
        btn.dataset.en="Update password";btn.dataset.ar="تحديث كلمة المرور";
        btn.textContent=t(btn.dataset.en,btn.dataset.ar);
      }catch(err){accountNotice(err.message,true);}
      finally{window.SabilTurnstile.get("account-reset").reset();btn.disabled=false;}
      return;
    }
    btn.disabled=true;
    try{
      const out=await customerRequest("/customer-api/password-reset/confirm",{method:"POST",body:JSON.stringify({email:$("#resetEmail").value,code:$("#resetCode").value,password:$("#resetNewPw").value})});
      f.reset();
      showMode("login");
      await refreshAccount();
      if(!completeAuthReturn()) toast(out.message||t("Password updated.","تم تحديث كلمة المرور."));
    }catch(err){accountNotice(err.message,true);}
    finally{btn.disabled=false;}
  });
}
initEmailAuthUI();

const travelEnquiry=$("#travelEnquiry");
if(travelEnquiry) travelEnquiry.addEventListener("click",()=>{
  const select=$('select[name="service"]');
  if(select) select.value="Travel";
  $("#contact").scrollIntoView({behavior:"smooth"});
});

const mobilityEnquiry=$("#mobilityEnquiry");
if(mobilityEnquiry) mobilityEnquiry.addEventListener("click",()=>{
  const select=$('select[name="service"]');
  if(select) select.value="Mobility / Vehicle rental";
  $("#contact").scrollIntoView({behavior:"smooth"});
});

const hospitalityEnquiry=$("#hospitalityEnquiry");
if(hospitalityEnquiry) hospitalityEnquiry.addEventListener("click",()=>{
  const select=$('select[name="service"]');
  if(select) select.value="Hospitality";
  $("#contact").scrollIntoView({behavior:"smooth"});
});

const mediaEnquiry=$("#mediaEnquiry");
if(mediaEnquiry) mediaEnquiry.addEventListener("click",()=>{
  const select=$('select[name="service"]');
  if(select) select.value="Media & Equipment";
  $("#contact").scrollIntoView({behavior:"smooth"});
});

["discovery","events","outdoor"].forEach(name=>{
  const button=document.getElementById(name+"Enquiry");
  if(!button)return;
  button.addEventListener("click",()=>{
    const select=document.querySelector('select[name="service"]');
    const values={discovery:"Discovery / Workshops & Experiences",events:"Events",outdoor:"Outdoor"};
    if(select)select.value=values[name];
    document.getElementById("contact").scrollIntoView({behavior:"smooth"});
  });
});

(() => {
  const f = $("#enquiryForm");
  if (!f) return;
  const p = new URLSearchParams(location.search);
  const svc = p.get("service");
  const notes = p.get("notes");
  if (svc && f.elements.service) f.elements.service.value = svc;
  if (notes && f.elements.message && !f.elements.message.value) f.elements.message.value = notes;
})();

(() => {
  if (document.getElementById("sabilWaFloat")) return;
  const a = document.createElement("a");
  a.id = "sabilWaFloat";
  a.className = "sabil-wa-float";
  a.target = "_blank";
  a.rel = "noopener";
  a.setAttribute("aria-label", "Chat with SABIL on WhatsApp");
  const syncWa = () => {
    const ar = document.documentElement.lang === "ar";
    const msg = ar
      ? "مرحباً سبيل، أرغب في الاستفسار عن خدماتكم في ليبيا."
      : "Hello SABIL, I would like to enquire about your services in Libya.";
    a.href = `https://wa.me/218910640201?text=${encodeURIComponent(msg)}`;
    a.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .15 5.34.15 11.91c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.87 11.87 0 0 0 5.77 1.47h.01c6.57 0 11.91-5.34 11.91-11.91 0-3.18-1.24-6.17-3.46-8.43Zm-8.46 18.33h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.73.98.99-3.64-.24-.37a9.87 9.87 0 0 1-1.52-5.28c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.9a9.85 9.85 0 0 1 2.9 7.01c0 5.46-4.45 9.89-9.91 9.89Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z"/></svg><span>${ar ? "واتساب" : "WhatsApp"}</span>`;
  };
  document.body.appendChild(a);
  syncWa();
  document.addEventListener("sabil:lang", syncWa);
  new MutationObserver(syncWa).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();

if(language==="ar") applyLanguage("ar");

document.querySelectorAll("video.hero-video").forEach(v=>{v.muted=true;v.play().catch(()=>{});});
