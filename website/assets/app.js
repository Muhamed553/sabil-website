const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const toast = (message) => { const t=$("#toast"); if(!t)return; t.textContent=message; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),3600); };
const CUSTOMER_API="https://sabil-api.muhamedabufaris.workers.dev";
const GOOGLE_CLIENT_ID="123589125585-8cppedm3ho0ir599ofk4936q0mahu7b4.apps.googleusercontent.com";
if($("#year")) $("#year").textContent = new Date().getFullYear();
if($("#menuToggle") && $("#mainNav")) $("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
if($("#mainNav")) $$('#mainNav a').forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));

const I18N_TEXT={
  "Home":"الرئيسية",
  "Divisions":"القطاعات",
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
  "Headquarters · Nationwide service network":"المقر الرئيسي · شبكة خدمات على مستوى البلاد",
  "Your name":"الاسم الكامل",
  "Email or phone":"البريد الإلكتروني أو رقم الهاتف",
  "I'm interested in":"الخدمة المطلوبة",
  "Tell us a little about your request":"أخبرنا بالمزيد عن طلبك",
  "Choose a service":"اختر خدمة",
  "Mobility / Vehicle rental":"التنقل / تأجير المركبات",
  "Drone-related enquiry":"استفسار متعلق بالطائرات المسيّرة",
  "Discovery / Workshops & Experiences":"الاستكشاف / الورش والتجارب",
  "Business / Institutional project":"مشروع شركات أو مؤسسات",
  "Other":"أخرى",
  "Your enquiry is sent securely to the SABIL team. We will review your request and contact you.":"يتم إرسال طلبك بأمان إلى فريق سبيل. سنقوم بمراجعة طلبك والتواصل معك.",
  "SABIL / CUSTOMER ACCOUNT":"سبيل / حساب العميل",
  "Sign in to view your requests and bookings.":"سجّل الدخول لعرض طلباتك وحجوزاتك.",
  "Use your Google account to securely access your SABIL activity.":"استخدم حساب Google الخاص بك للوصول بأمان إلى نشاطك في سبيل.",
  "Email and password registration, and Facebook sign-in, are not available yet.":"التسجيل بالبريد الإلكتروني وكلمة المرور، وتسجيل الدخول عبر فيسبوك، غير متاحين حالياً.",
  "Edit profile":"تعديل الملف الشخصي",
  "Sign out":"تسجيل الخروج",
  "Complete your profile":"أكمل ملفك الشخصي",
  "Full name":"الاسم الكامل",
  "Country of residence":"بلد الإقامة",
  "Calling code":"رمز الدولة",
  "Phone number":"رقم الهاتف",
  "Save profile":"حفظ الملف الشخصي",
  "Email and password changes are not available yet.":"تغيير البريد الإلكتروني وكلمة المرور غير متاح حالياً.",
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
  "SERVICE & COMPLIANCE":"الخدمة والامتثال",
  "AVAILABILITY & CONFIRMATION":"التوفر والتأكيد",
  "EQUIPMENT & OPERATING CONDITIONS":"المعدات وشروط التشغيل",
  "01 / RENTAL":"01 / التأجير",
  "02 / WITH DRIVER":"02 / مع سائق",
  "03 / TRANSFERS":"03 / التوصيل",
  "04 / GROUPS":"04 / المجموعات",
  "05 / CORPORATE":"05 / الشركات",
  "06 / CONNECTED SERVICES":"06 / خدمات مترابطة",
  "01 / HOTELS":"01 / الفنادق",
  "02 / LOCAL STAYS":"02 / الإقامات المحلية",
  "03 / APARTMENTS":"03 / الشقق",
  "04 / GROUPS":"04 / المجموعات",
  "05 / INSTITUTIONS":"05 / المؤسسات",
  "06 / CONNECTED SUPPORT":"06 / دعم مترابط",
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
  "08 / CROSS-DIVISION":"08 / عبر القطاعات"
};
const I18N_PLACEHOLDERS={
  "Full name":"الاسم الكامل",
  "How can we reach you?":"كيف يمكننا التواصل معك؟",
  "Describe what you need...":"صف ما تحتاج إليه...",
  "e.g. Libya":"مثال: ليبيا",
  "Your number":"رقم هاتفك",
  "e.g. United Kingdom":"مثال: المملكة المتحدة",
  "Hotel, host company, planned cities, or indicate if you need SABIL to arrange hospitality and transport":"الفندق أو الجهة المستضيفة أو المدن المخطط زيارتها، أو أذكر إن كنت ترغب أن تنسق سبيل الإقامة والنقل",
  "Number of travelers, planned itinerary, or special coordination requests":"عدد المسافرين أو برنامج الرحلة المقترح أو أي طلبات تنسيق خاصة"
};
const I18N_TITLES={
  "SABIL | Integrated Services Group":"سبيل | مجموعة الخدمات المتكاملة",
  "SABIL | Our Divisions":"سبيل | قطاعاتنا",
  "SABIL | Libya eVisa Assistance":"سبيل | مساعدة التأشيرة الإلكترونية إلى ليبيا",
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
  $$("#enquiryForm input[placeholder], #enquiryForm textarea[placeholder], #accountProfileForm input[placeholder], #evisaForm input[placeholder], #evisaForm textarea[placeholder]").forEach(el=>{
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

if($("#enquiryForm")) $("#enquiryForm").addEventListener("submit", async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  if(!form.reportValidity()) return;
  const button=form.querySelector('button[type="submit"]');
  const original=button.innerHTML;
  button.disabled=true;
  button.textContent=t("Sending…","جاري الإرسال…");
  try {
    const payload=Object.fromEntries(new FormData(form).entries());
    const contact=String(payload.contact||"").trim();
    delete payload.contact;
    if(contact.includes("@")) payload.email=contact;
    else payload.phone=contact;
    payload.language=language;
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
function addAccountItems(target,items,formatter){
  const node=$(target); if(!node)return; node.replaceChildren();
  if(!items||!items.length){const empty=document.createElement("p");empty.className="account-empty";empty.textContent=t("Nothing to show yet.","لا توجد سجلات بعد.");node.append(empty);return;}
  items.forEach(item=>{
    const entry=document.createElement("div");entry.className="account-entry";
    const title=document.createElement("strong");title.textContent=formatter(item).title||t("SABIL record","سجل سبيل");
    const detail=document.createElement("small");detail.textContent=formatter(item).detail||"";
    entry.append(title,detail);node.append(entry);
  });
}
function money(minor,currency){
  if(minor===null||minor===undefined)return t("Amount not set","لم يحدد المبلغ");
  try{return new Intl.NumberFormat(undefined,{style:"currency",currency:currency||"LYD"}).format(Number(minor)/100);}
  catch{return `${(Number(minor)/100).toFixed(2)} ${currency||""}`;}
}
async function loadCustomerDashboard(){
  try{
    const d=await customerRequest("/customer-api/dashboard",{method:"GET",headers:{}});
    addAccountItems("#accountEnquiries",d.enquiries,(x)=>({title:x.subject||t("General enquiry","استفسار عام"),detail:`${x.status||t("Received","تم الاستلام")} · ${x.created_at||""}`}));
    addAccountItems("#accountQuotations",d.quotations,(x)=>({title:x.quote_number||t("Quotation","عرض سعر"),detail:`${money(x.total_minor,x.currency)} · ${x.status||t("Pending","قيد الانتظار")}`}));
    addAccountItems("#accountBookings",d.bookings,(x)=>({title:x.booking_number||x.booking_type||t("Booking","حجز"),detail:`${x.start_date||""}${x.end_date?" – "+x.end_date:""} · ${x.status||t("Pending","قيد الانتظار")}`}));
    addAccountItems("#accountPayments",d.payments,(x)=>({title:money(x.amount_minor,x.currency),detail:`${x.status||t("Payment","دفعة")} · ${x.method||t("Method not specified","الطريقة غير محددة")}`}));
  }catch(error){accountNotice(error.message,true);}
}
if(profileForm) profileForm.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!profileForm.reportValidity())return;
  const button=profileForm.querySelector('button[type="submit"]');
  button.disabled=true;button.textContent=t("Saving…","جاري الحفظ…");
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
    accountNotice(t("Signing in with Google…","جاري تسجيل الدخول عبر Google…"));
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
  else accountNotice(t("Google sign-in could not load. Check your connection and reopen My SABIL.","تعذر تحميل تسجيل الدخول عبر Google. تحقق من اتصالك وأعد فتح حسابي في سبيل."),true);
}
waitForGoogle();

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

if(language==="ar") applyLanguage("ar");

