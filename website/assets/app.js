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
    else payload.phone=contact;
    payload.language=language;
    payload["cf-turnstile-response"]=tsToken;
    const response=await fetch(CUSTOMER_API+"/api/enquiries",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error || t("Please try again.","يرجى المحاولة مرة أخرى."));
    form.reset();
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
function openAccount(){
  if(!overlay)return;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  refreshAccount();
}
function closeAccount(){
  if(!overlay)return;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
}
if($("#accountOpen")) $("#accountOpen").addEventListener("click",openAccount);
if($("#accountClose")) $("#accountClose").addEventListener("click",closeAccount);
if(overlay) overlay.addEventListener("click",e=>{if(e.target===overlay)closeAccount();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay?.classList.contains("open"))closeAccount();});
function showSignedOut(){
  customerProfile=null;
  signedOut.hidden=false;
  signedIn.hidden=true;
  $("#accountDashboard").hidden=true;
  profileForm.hidden=true;
  accountNotice(t("Sign in to view your requests and bookings.","سجّل الدخول لعرض طلباتك وحجوزاتك."));
  drawGoogleButton();
  window.dispatchEvent(new Event("sabil:auth-changed"));
}
function showSignedIn(profile){
  customerProfile=profile;
  signedOut.hidden=true;
  signedIn.hidden=false;
  $("#accountName").textContent=profile.fullName||t("SABIL Customer","عميل سبيل");
  $("#accountEmail").textContent=profile.email||"";
  profileForm.elements.fullName.value=profile.fullName||"";
  profileForm.elements.country.value=profile.country||"";
  profileForm.elements.phoneCountryCode.value=profile.phoneCountryCode||"";
  profileForm.elements.phone.value=profile.phone||"";
  profileForm.hidden=!!profile.profileComplete;
  $("#accountDashboard").hidden=!profile.profileComplete;
  accountNotice(profile.profileComplete
    ? t("Your SABIL account is ready.","حسابك في سبيل جاهز.")
    : t("Complete your profile to access your SABIL activity.","أكمل ملفك الشخصي للوصول إلى نشاطك في سبيل."));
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
  const toggleBtn=document.createElement("button");
  toggleBtn.type="button";
  toggleBtn.className="account-text-button";
  toggleBtn.style.cssText="font-size:12px;font-weight:700";
  toggleBtn.textContent=t("+ Upload payment slip","+ رفع إيصال تحويل بنكي");
  const form=document.createElement("form");
  form.hidden=true;
  form.style.cssText="display:grid;gap:8px;margin-top:8px;padding:10px;border:1px solid rgba(20,43,53,.14);border-radius:8px;background:#fafaf7";
  const bOpts=(d.bookings||[]).map(b=>`<option value="b:${b.id}">${b.booking_number||b.booking_type}</option>`).join("");
  const qOpts=(d.quotations||[]).map(q=>`<option value="q:${q.id}">${q.quote_number||"Quotation"}</option>`).join("");
  form.innerHTML=`
    ${(bOpts||qOpts)?`<select name="link_ref" style="padding:7px;border:1px solid #cbd5d0;border-radius:6px;font-size:12px"><option value="">${t("Link to booking / quote (optional)","ربط بحجز أو عرض سعر (اختياري)")}</option>${bOpts}${qOpts}</select>`:""}
    <div style="display:grid;grid-template-columns:1fr 90px;gap:6px">
      <input name="amount" type="number" step="0.01" min="0.01" required placeholder="${t("Amount paid","المبلغ المحوّل")}" style="padding:7px;border:1px solid #cbd5d0;border-radius:6px;font-size:12px">
      <select name="currency" style="padding:7px;border:1px solid #cbd5d0;border-radius:6px;font-size:12px"><option value="LYD">LYD</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option></select>
    </div>
    <input name="reference" type="text" maxlength="120" placeholder="${t("Bank / transfer reference (optional)","رقم المرجع البنكي (اختياري)")}" style="padding:7px;border:1px solid #cbd5d0;border-radius:6px;font-size:12px">
    <input name="file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" required style="font-size:12px">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <small data-slip-status style="color:#142b35;font-size:11px"></small>
      <button type="submit" class="button button-small button-dark">${t("Submit slip","إرسال الإيصال")}</button>
    </div>`;
  toggleBtn.addEventListener("click",()=>{form.hidden=!form.hidden;});
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    const f=form.elements.file?.files?.[0];
    const st=form.querySelector("[data-slip-status]");
    const btn=form.querySelector('button[type="submit"]');
    if(!f){return;}
    if(f.size>6*1024*1024){st.textContent=t("Max file size is 6 MB.","الحد الأقصى 6 ميجابايت.");return;}
    btn.disabled=true;
    st.textContent=t("Uploading receipt…","جارٍ رفع الإيصال…");
    try{
      const fd=new FormData();
      fd.append("amount",form.elements.amount.value);
      fd.append("currency",form.elements.currency.value);
      fd.append("method","bank_transfer");
      fd.append("reference",form.elements.reference.value||"");
      const lr=form.elements.link_ref?.value||"";
      if(lr.startsWith("b:")) fd.append("booking_id",lr.slice(2));
      if(lr.startsWith("q:")) fd.append("quotation_id",lr.slice(2));
      fd.append("file",f);
      const r=await fetch(CUSTOMER_API+"/customer-api/payments/upload",{method:"POST",credentials:"include",body:fd});
      const out=await r.json().catch(()=>({error:t("Upload failed.","تعذر رفع الإيصال.")}));
      if(!r.ok) throw new Error(out.error||t("Upload failed.","تعذر رفع الإيصال."));
      toast(t("Payment slip submitted for verification.","تم إرسال إيصال الدفع للمراجعة."));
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
    if(form.elements.link_ref&&pre.bookingId) form.elements.link_ref.value="b:"+pre.bookingId;
    if(form.elements.amount&&pre.totalMinor>0) form.elements.amount.value=(Number(pre.totalMinor)/100).toFixed(2);
    if(form.elements.currency&&pre.currency) form.elements.currency.value=pre.currency;
    const st=form.querySelector("[data-slip-status]");
    if(st) st.textContent=t(`Booking ${pre.bookingNumber} confirmed! Attach your transfer slip when ready.`,`تم تأكيد الحجز ${pre.bookingNumber}! أرفق إيصال التحويل عند الجاهزية.`);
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
async function loadCustomerDashboard(){
  try{
    const d=await customerRequest("/customer-api/dashboard",{method:"GET",headers:{}});
    addAccountItems("#accountEnquiries",d.enquiries,(x)=>({title:x.subject||t("General enquiry","استفسار عام"),detail:`${x.status||t("Received","تم الاستلام")} · ${x.created_at||""}`}));
    addAccountItems("#accountQuotations",d.quotations,(x)=>({title:`${x.quote_number||t("Quotation","عرض سعر")}${x.enquiry_subject?" — "+x.enquiry_subject:""}`,detail:`${money(x.total_minor,x.currency)} · ${x.status||t("Pending","قيد الانتظار")}${x.valid_until?t(" · Valid until "," · صالح حتى ")+x.valid_until:""}`,exportKind:"quotation",afterRender:(entry)=>attachQuoteActions(entry,x)}));
    addAccountItems("#accountBookings",d.bookings,(x)=>({title:x.booking_number||x.booking_type||t("Booking","حجز"),detail:`${x.start_date||""}${x.end_date?" – "+x.end_date:""}${x.start_date?" · ":""}${x.status||t("Pending","قيد الانتظار")}${x.total_minor?" · "+money(x.total_minor,x.currency):""}`,exportKind:"booking"}));
    addAccountItems("#accountPayments",d.payments,(x)=>({title:money(x.amount_minor,x.currency),detail:`${x.status||t("Payment","دفعة")} · ${x.method||t("Method not specified","الطريقة غير محددة")}${x.reference?" · "+x.reference:""}`,exportKind:"payment",slipUrl:x.receipt_file_id?`${CUSTOMER_API}/customer-api/files/${encodeURIComponent(x.receipt_file_id)}`:null}));
    renderPaymentSlipUploader(d);
  }catch(error){accountNotice(error.message,true);}
}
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
      toast(result.message||t("Signed in.","تم تسجيل الدخول."));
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
      toast(result.message||t("Signed in.","تم تسجيل الدخول."));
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
      toast(result.message||t("Account created.","تم إنشاء الحساب."));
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
      toast(out.message||t("Password updated.","تم تحديث كلمة المرور."));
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

