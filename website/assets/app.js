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
  "Your enquiry is sent securely to the SABIL team. We will review your request and contact you.":"يتم إرسال طلبك بأمان إلى فريق سبيل. سنقوم بمراجعة طلبك والتواصل معك."
};
const I18N_PLACEHOLDERS={
  "Full name":"الاسم الكامل",
  "How can we reach you?":"كيف يمكننا التواصل معك؟",
  "Describe what you need...":"صف ما تحتاج إليه..."
};
const normalizeText=s=>String(s||"").replace(/\s+/g," ").trim();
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
let language=(()=>{try{return localStorage.getItem("sabil_lang")==="ar"?"ar":"en";}catch{return "en";}})();
function applyLanguage(lang){
  language=lang==="ar"?"ar":"en";
  try{localStorage.setItem("sabil_lang",language);}catch{}
  const isAr=language==="ar";
  document.documentElement.lang=language;
  document.documentElement.dir=isAr?"rtl":"ltr";
  document.body.dir=isAr?"rtl":"ltr";
  $$("[data-en][data-ar]").forEach(el=>{el.innerHTML=el.dataset[language];});
  $$("#mainNav a, .footer-links a, .contact-location strong, .contact-location small, #enquiryForm select option, #formNote").forEach(el=>translateTextNode(el,language));
  $$("#enquiryForm label").forEach(l=>translateLabel(l,language));
  $$("#enquiryForm input[placeholder], #enquiryForm textarea[placeholder]").forEach(el=>{
    if(!el.dataset.phEn) el.dataset.phEn=el.placeholder;
    const ar=I18N_PLACEHOLDERS[el.dataset.phEn];
    if(ar) el.placeholder=isAr?ar:el.dataset.phEn;
  });
  const submitBtn=$('#enquiryForm button[type="submit"]');
  if(submitBtn&&!submitBtn.disabled) submitBtn.innerHTML=isAr?'إرسال الطلب <span>&nwarrow;</span>':'Submit enquiry <span>&nearrow;</span>';
  if($("#languageSwitch")) $("#languageSwitch").textContent=isAr?"English":"العربية";
}
if($("#languageSwitch")) $("#languageSwitch").addEventListener("click",()=>applyLanguage(language==="en"?"ar":"en"));
if(language==="ar") applyLanguage("ar");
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
  button.textContent=language==="ar"?"جاري الإرسال…":"Sending…";
  try {
    const payload=Object.fromEntries(new FormData(form).entries());
    const contact=String(payload.contact||"").trim();
    delete payload.contact;
    if(contact.includes("@")) payload.email=contact;
    else payload.phone=contact;
    payload.language=language;
    const response=await fetch(CUSTOMER_API+"/api/enquiries",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error || "Please try again.");
    form.reset();
    $("#formNote").textContent=language==="ar"
      ? `تم الاستلام. الرقم المرجعي: ${result.reference || result.enquiryId || "تم الإرسال"}. سيراجع فريقنا طلبك ويتواصل معك.`
      : `Received. Reference: ${result.reference || result.enquiryId || "submitted"}. Our team will review your request.`;
    toast(language==="ar"?"تم استلام طلبك بنجاح.":"Your enquiry has been received.");
  } catch(error) {
    $("#formNote").textContent=error.message || (language==="ar"?"تعذر إرسال طلبك. يرجى المحاولة مرة أخرى.":"We could not send your enquiry. Please try again.");
    toast(language==="ar"?"تعذر إرسال الطلب.":"Enquiry could not be sent.");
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
let customerProfile=null;
const customerRequest=async(path,options={})=>{
  const response=await fetch(CUSTOMER_API+path,{...options,credentials:"include",headers:{"content-type":"application/json",...(options.headers||{})}});
  const data=await response.json().catch(()=>({error:"Unexpected server response."}));
  if(!response.ok) throw new Error(data.error||"Request failed.");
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
  accountNotice("Sign in to view your requests and bookings.");
  drawGoogleButton();
}
function showSignedIn(profile){
  customerProfile=profile;
  signedOut.hidden=true;
  signedIn.hidden=false;
  $("#accountName").textContent=profile.fullName||"SABIL Customer";
  $("#accountEmail").textContent=profile.email||"";
  profileForm.elements.fullName.value=profile.fullName||"";
  profileForm.elements.country.value=profile.country||"";
  profileForm.elements.phoneCountryCode.value=profile.phoneCountryCode||"";
  profileForm.elements.phone.value=profile.phone||"";
  profileForm.hidden=!!profile.profileComplete;
  $("#accountDashboard").hidden=!profile.profileComplete;
  accountNotice(profile.profileComplete?"Your SABIL account is ready.":"Complete your profile to access your SABIL activity.");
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
  if(!items||!items.length){const empty=document.createElement("p");empty.className="account-empty";empty.textContent="Nothing to show yet.";node.append(empty);return;}
  items.forEach(item=>{
    const entry=document.createElement("div");entry.className="account-entry";
    const title=document.createElement("strong");title.textContent=formatter(item).title||"SABIL record";
    const detail=document.createElement("small");detail.textContent=formatter(item).detail||"";
    entry.append(title,detail);node.append(entry);
  });
}
function money(minor,currency){
  if(minor===null||minor===undefined)return "Amount not set";
  try{return new Intl.NumberFormat(undefined,{style:"currency",currency:currency||"LYD"}).format(Number(minor)/100);}
  catch{return `${(Number(minor)/100).toFixed(2)} ${currency||""}`;}
}
async function loadCustomerDashboard(){
  try{
    const d=await customerRequest("/customer-api/dashboard",{method:"GET",headers:{}});
    addAccountItems("#accountEnquiries",d.enquiries,(x)=>({title:x.subject||"General enquiry",detail:`${x.status||"Received"} · ${x.created_at||""}`}));
    addAccountItems("#accountQuotations",d.quotations,(x)=>({title:x.quote_number||"Quotation",detail:`${money(x.total_minor,x.currency)} · ${x.status||"Pending"}`}));
    addAccountItems("#accountBookings",d.bookings,(x)=>({title:x.booking_number||x.booking_type||"Booking",detail:`${x.start_date||""}${x.end_date?" – "+x.end_date:""} · ${x.status||"Pending"}`}));
    addAccountItems("#accountPayments",d.payments,(x)=>({title:money(x.amount_minor,x.currency),detail:`${x.status||"Payment"} · ${x.method||"Method not specified"}`}));
  }catch(error){accountNotice(error.message,true);}
}
if(profileForm) profileForm.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!profileForm.reportValidity())return;
  const button=profileForm.querySelector('button[type="submit"]');
  button.disabled=true;button.textContent="Saving…";
  try{
    const body=Object.fromEntries(new FormData(profileForm).entries());
    await customerRequest("/customer-api/me",{method:"PATCH",body:JSON.stringify(body)});
    await refreshAccount();
    toast("Profile saved.");
  }catch(error){accountNotice(error.message,true);}
  finally{button.disabled=false;button.textContent="Save profile";}
});
if($("#accountEditProfile")) $("#accountEditProfile").addEventListener("click",()=>{
  profileForm.hidden=false;
  $("#accountDashboard").hidden=true;
  accountNotice("Update your name, country or phone details, then save.");
});
if($("#accountLogout")) $("#accountLogout").addEventListener("click",async()=>{
  try{
    await customerRequest("/customer-api/logout",{method:"POST",body:"{}"});
    showSignedOut();accountNotice("You have signed out.");
  }catch(error){accountNotice(error.message,true);}
});
let googleButtonDrawn=false;
function drawGoogleButton(){
  if(!window.google?.accounts?.id||googleButtonDrawn)return;
  $("#googleSignInButton").replaceChildren();
  google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:async response=>{
    accountNotice("Signing in with Google…");
    try{
      const result=await customerRequest("/customer-api/google",{method:"POST",body:JSON.stringify({credential:response.credential})});
      await refreshAccount();
      toast(result.message||"Signed in.");
    }catch(error){accountNotice(error.message,true);}
  }});
  google.accounts.id.renderButton($("#googleSignInButton"),{type:"standard",theme:"outline",size:"large",text:"continue_with",shape:"rectangular",width:280});
  googleButtonDrawn=true;
}
function waitForGoogle(tries=0){
  if(window.google?.accounts?.id){drawGoogleButton();return;}
  if(tries<30)setTimeout(()=>waitForGoogle(tries+1),300);
  else accountNotice("Google sign-in could not load. Check your connection and reopen My SABIL.",true);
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
