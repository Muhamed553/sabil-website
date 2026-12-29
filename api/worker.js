const SITE='https://www.sabil.lm.com.ly'; const API_ORIGIN='https://sabil-api.muhamedabufaris.workers.dev'; const isAllowedOrigin=o=>!o||o===SITE||o==='https://sabil.lm.com.ly'||o==='https://sabil-website.pages.dev'||o===API_ORIGIN||/^https:\/\/[a-z0-9-]+\.sabil-website\.pages\.dev$/i.test(o); const isProdTurnstileHost=h=>typeof h==='string'&&(['www.sabil.lm.com.ly','sabil.lm.com.ly','sabil-website.pages.dev'].includes(h.toLowerCase())||/^[a-z0-9-]+\.sabil-website\.pages\.dev$/i.test(h)); const ENQUIRY_TS_ACTIONS=new Set(['contact','division_enquiry','equipment_enquiry','mobility_enquiry','tour_builder']); async function verifyTurnstile(req,env,token,allowedActions){if(!env.TURNSTILE_SECRET||typeof token!=='string'||token.length===0||token.length>2048)return {ok:false,error:'Please complete the security check and try again.'};let result;try{const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:AbortSignal.timeout(10000),body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token,remoteip:req.headers.get('CF-Connecting-IP')||''})});if(!r.ok)return {ok:false,error:'Security verification unavailable. Please try again.'};result=await r.json();}catch{return {ok:false,error:'Security verification failed. Please try again.'};}const allowed=allowedActions instanceof Set?allowedActions:new Set([allowedActions]);if(result?.success!==true||!allowed.has(result?.action)||!isProdTurnstileHost(result?.hostname))return {ok:false,error:'Security check expired or invalid. Please retry.'};return {ok:true};} const corsFor=o=>({'Access-Control-Allow-Origin':(o&&isAllowedOrigin(o))?o:SITE,'Access-Control-Allow-Credentials':'true','Access-Control-Allow-Methods':'GET,POST,PATCH,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'}); const cors=corsFor(SITE); const enc=new TextEncoder(); function b64std(b){const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(s)} const b64=b=>b64std(b).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_'); const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0)); function resWith(c,d,s=200,extra={}){return new Response(JSON.stringify(d),{status:s,headers:{...c,'Strict-Transport-Security':'max-age=31536000; includeSubDomains','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",'Cache-Control':'no-store',...extra,'Content-Type':'application/json; charset=utf-8'}})} async function key(env){return crypto.subtle.importKey('raw',enc.encode(env.SESSION_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])} async function token(env){const p=b64(enc.encode(JSON.stringify({role:'admin',iat:Date.now(),exp:Date.now()+8*60*60*1000})));const k=await key(env);const sig=b64(await crypto.subtle.sign('HMAC',k,enc.encode(p)));return p+'.'+sig} async function valid(req,env){if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET)return false;const c=req.headers.get('Cookie')||'';const m=c.match(/(?:^|; )sabil_admin=([^;]+)/);if(!m)return false;const [p,s]=m[1].split('.');if(!p||!s)return false;try{const payload=JSON.parse(new TextDecoder().decode(unb64(p)));if(payload.exp<Date.now())return false;return await crypto.subtle.verify('HMAC',await key(env),unb64(s),enc.encode(p))}catch{return false}} const clean=(v,n=2000)=>typeof v==='string'?v.trim().slice(0,n):''; export default {async fetch(req,env,ctx){const u=new URL(req.url);const origin=req.headers.get('Origin');const reqCors=corsFor(origin);const res=(d,s=200,extra={})=>resWith(reqCors,d,s,extra);if(origin&&!isAllowedOrigin(origin))return res({error:'Origin not allowed'},403);if(['POST','PUT','PATCH','DELETE'].includes(req.method)&&(u.pathname.startsWith('/admin-api/')||u.pathname.startsWith('/staff-api/')||u.pathname.startsWith('/customer-api/'))&&!origin)return res({error:'Origin header required.'},403);if(req.method==='OPTIONS')return new Response(null,{status:204,headers:reqCors});if(u.pathname==='/favicon.ico'&&req.method==='GET')return Response.redirect(SITE+'/assets/sabil-icon.png',302);if(u.pathname==='/health'&&req.method==='GET')return res({ok:true,service:'sabil-api'});if(u.pathname==='/api/enquiries'&&req.method==='POST'){const s=await customerSession(req,env);if(!s)return res({error:'Please sign in or create a My SABIL account before submitting an enquiry so our team can reach you.',code:'AUTH_REQUIRED'},401);if(!req.headers.get('content-type')?.includes('application/json'))return res({error:'JSON required'},415);let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}const tsEnq=await verifyTurnstile(req,env,b['cf-turnstile-response']||b.turnstileToken,ENQUIRY_TS_ACTIONS);if(!tsEnq.ok)return res({error:tsEnq.error},403);const name=clean(b.name||b.fullName||b.full_name||s.full_name,120),email=clean(s.email||b.email,254).toLowerCase(),phone=clean(b.phone||b.telephone||s.phone,50),divisionInput=clean(b.division||b.department||b.category,100),serviceInput=clean(b.service||b.subject,160),message=clean(b.message||b.details||b.enquiry,4000),language=clean(b.language||b.preferred_language,8)||'en';if(!name||!message||!email)return res({error:'Please provide your message and ensure your My SABIL account has a valid email address.'},400);try{const cid=s.customer_id;await env.DB.prepare('UPDATE customers SET full_name=COALESCE(NULLIF(?,\'\'),full_name),phone=COALESCE(phone,NULLIF(?,\'\')),preferred_language=? WHERE id=?').bind(name,phone||'',language,cid).run();let did=null;const inferDiv=v=>{const t=String(v||'').toLowerCase();if(!t)return '';if(t.includes('travel')||t.includes('visa')||t.includes('السفر'))return 'travel';if(t.includes('mobility')||t.includes('vehicle')||t.includes('التنقل'))return 'mobility';if(t.includes('hospitality')||t.includes('الضيافة'))return 'hospitality';if(t.includes('media')||t.includes('equipment')||t.includes('drone')||t.includes('الإعلام'))return 'media-equipment';if(t.includes('discovery')||t.includes('academy')||t.includes('workshop')||t.includes('الأكاديمية')||t.includes('الاستكشاف'))return 'academy';if(t.includes('event')||t.includes('الفعاليات'))return 'events';if(t.includes('outdoor')||t.includes('الخارجية'))return 'outdoor';if(t.includes('business')||t.includes('institutional')||t.includes('الأعمال'))return 'business-solutions';return ''};const divKey=divisionInput||inferDiv(serviceInput);if(divKey){const d=await env.DB.prepare('SELECT id FROM divisions WHERE lower(id)=lower(?) OR lower(name_en)=lower(?) OR lower(name_ar)=lower(?) LIMIT 1').bind(divKey,divKey,divKey).first();did=d?.id||null}let sid=null;if(serviceInput){const svc=await env.DB.prepare('SELECT id FROM services WHERE lower(id)=lower(?) OR lower(name_en)=lower(?) LIMIT 1').bind(serviceInput,serviceInput).first();sid=svc?.id||null}const id=crypto.randomUUID();await env.DB.prepare('INSERT INTO enquiries (id,customer_id,division_id,service_id,subject,message) VALUES (?,?,?,?,?,?)').bind(id,cid,did,sid,serviceInput||divisionInput||null,message).run();
const enqRef='SBL-ENQ-'+id.slice(0,8).toUpperCase();
if(email&&ctx?.waitUntil){
  const isAr=language==='ar';
  const subj=isAr?('سبيل — تم استلام طلبك ('+enqRef+')'):('SABIL — We received your enquiry ('+enqRef+')');
  const body=isAr
    ? ('مرحباً '+name+'،\n\nشكراً لتواصلك مع مجموعة سبيل للخدمات المتكاملة.\nتم استلام طلبك بنجاح وسيقوم فريقنا بمراجعته والتواصل معك قريباً.\n\nالرقم المرجعي: '+enqRef+'\nالخدمة: '+(serviceInput||divisionInput||'استفسار عام')+'\n\nالموقع الإلكتروني: '+SITE+'\n\nمع تحيات فريق سبيل')
    : ('Hello '+name+',\n\nThank you for contacting SABIL Integrated Services Group.\nWe have received your enquiry and our team will review your request and follow up shortly.\n\nReference: '+enqRef+'\nService: '+(serviceInput||divisionInput||'General enquiry')+'\n\nWebsite: '+SITE+'\n\nBest regards,\nSABIL Team');
  ctx.waitUntil(sendGmail(env,email,subj,body));
}
return res({ok:true,enquiryId:id,reference:enqRef,message:'Your enquiry has been received.'},201)}catch(e){console.error(e);return res({error:'Could not save enquiry.'},500)}} async function sha256hex(s){const h=await crypto.subtle.digest('SHA-256',enc.encode(s));return Array.from(new Uint8Array(h)).map(x=>x.toString(16).padStart(2,'0')).join('')}
function randomToken(){return b64(crypto.getRandomValues(new Uint8Array(32)))}
async function customerSession(req,env){const c=req.headers.get('Cookie')||'',m=c.match(/(?:^|; )sabil_customer=([^;]+)/);if(!m)return null;const h=await sha256hex(decodeURIComponent(m[1]));return await env.DB.prepare("SELECT s.customer_id,c.full_name,c.email,c.country,c.phone,c.phone_country_code FROM customer_auth_sessions s JOIN customers c ON c.id=s.customer_id JOIN customer_auth a ON a.customer_id=c.id WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>? AND a.account_status='active' AND a.email_verified_at IS NOT NULL").bind(h,new Date().toISOString()).first()}
async function issueCustomerSession(cid,env){const t=randomToken(),h=await sha256hex(t),id=crypto.randomUUID(),expires=new Date(Date.now()+604800000).toISOString();await env.DB.prepare('INSERT INTO customer_auth_sessions(id,customer_id,token_hash,expires_at) VALUES(?,?,?,?)').bind(id,cid,h,expires).run();return t}
async function authRate(req,env,action,limit=20){const ip=req.headers.get('CF-Connecting-IP')||'unknown',k=await sha256hex(action+':'+ip),now=new Date(),cutoff=new Date(now.getTime()-900000).toISOString(),row=await env.DB.prepare('SELECT attempts,window_started_at FROM customer_auth_rate_limits WHERE bucket_key=?').bind(k).first();if(row&&row.window_started_at>cutoff&&row.attempts>=limit)return false;await env.DB.prepare("INSERT INTO customer_auth_rate_limits(bucket_key,window_started_at,attempts) VALUES(?,?,1) ON CONFLICT(bucket_key) DO UPDATE SET attempts=CASE WHEN customer_auth_rate_limits.window_started_at<=? THEN 1 ELSE customer_auth_rate_limits.attempts+1 END,window_started_at=CASE WHEN customer_auth_rate_limits.window_started_at<=? THEN excluded.window_started_at ELSE customer_auth_rate_limits.window_started_at END").bind(k,now.toISOString(),cutoff,cutoff).run();if(Math.random()<0.05){const dayAgo=new Date(now.getTime()-86400000).toISOString(),nowIso=now.toISOString();await Promise.allSettled([env.DB.prepare('DELETE FROM customer_auth_rate_limits WHERE window_started_at<?').bind(dayAgo).run(),env.DB.prepare('DELETE FROM staff_sessions WHERE expires_at<? OR revoked_at IS NOT NULL').bind(nowIso).run(),env.DB.prepare('DELETE FROM customer_auth_sessions WHERE expires_at<? OR revoked_at IS NOT NULL').bind(nowIso).run()]);}return true}
async function googleCustomer(req,env){if(!env.GOOGLE_CLIENT_ID)return res({error:'Google sign-in is not configured.'},503);if(!await authRate(req,env,'google',20))return res({error:'Too many attempts. Try again later.'},429);let body;try{body=await req.json()}catch{return res({error:'Invalid JSON.'},400)}const credential=clean(body.credential,5000);if(!credential)return res({error:'Google credential is required.'},400);let info;try{const vr=await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(credential));if(!vr.ok)return res({error:'Google sign-in could not be verified.'},401);info=await vr.json()}catch{return res({error:'Google verification is temporarily unavailable.'},503)}if(info.aud!==env.GOOGLE_CLIENT_ID||!['accounts.google.com','https://accounts.google.com'].includes(info.iss)||Number(info.exp)*1000<Date.now()||info.email_verified!=='true'||!info.sub||!info.email)return res({error:'Google identity is invalid or unverified.'},401);const email=clean(info.email,254).toLowerCase(),name=clean(info.name||info.given_name||'SABIL Customer',120),subject=clean(info.sub,255);try{let identity=await env.DB.prepare("SELECT customer_id FROM customer_auth_identities WHERE provider='google' AND provider_subject=?").bind(subject).first(),cid=identity?.customer_id;if(!cid){const auth=await env.DB.prepare('SELECT customer_id FROM customer_auth WHERE login_email=?').bind(email).first();if(auth){cid=auth.customer_id;await env.DB.prepare("UPDATE customer_auth SET email_verified_at=COALESCE(email_verified_at,?),account_status='active',updated_at=CURRENT_TIMESTAMP WHERE customer_id=?").bind(new Date().toISOString(),cid).run();await env.DB.prepare("INSERT INTO customer_auth_identities(id,customer_id,provider,provider_subject,provider_email) VALUES(?,?,'google',?,?)").bind(crypto.randomUUID(),cid,subject,email).run()}else{const old=await env.DB.prepare('SELECT id FROM customers WHERE lower(email)=? LIMIT 1').bind(email).first();cid=old?.id||crypto.randomUUID();if(!old)await env.DB.prepare("INSERT INTO customers(id,full_name,email,preferred_language) VALUES(?,?,?,'en')").bind(cid,name,email).run();else await env.DB.prepare('UPDATE customers SET email=? WHERE id=?').bind(email,cid).run();await env.DB.prepare("INSERT INTO customer_auth(customer_id,login_email,email_verified_at,account_status) VALUES(?,?,?,'active')").bind(cid,email,new Date().toISOString()).run();await env.DB.prepare("INSERT INTO customer_auth_identities(id,customer_id,provider,provider_subject,provider_email) VALUES(?,?,'google',?,?)").bind(crypto.randomUUID(),cid,subject,email).run()}}const t=await issueCustomerSession(cid,env),p=await env.DB.prepare('SELECT country,phone,phone_country_code FROM customers WHERE id=?').bind(cid).first();return res({ok:true,profileComplete:!!(p.country&&p.phone&&p.phone_country_code),message:'Signed in with Google.'},200,{'Set-Cookie':'sabil_customer='+encodeURIComponent(t)+'; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=604800'})}catch(e){console.error(e);return res({error:'Could not create customer account.'},500)}}

async function pbkdf2Hash(password,saltB64,iterations=100000){
  const salt=saltB64?unb64(saltB64):crypto.getRandomValues(new Uint8Array(16));
  const keyMat=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations},keyMat,256);
  return {salt:b64(salt.buffer),hash:b64(bits),iterations};
}
function safeEq(a,b){
  const x=enc.encode(String(a||'')),y=enc.encode(String(b||''));
  if(x.length!==y.length)return false;
  let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];
  return diff===0;
}
if(u.pathname==='/customer-api/register'&&req.method==='POST'){
  if(!await authRate(req,env,'register',10))return res({error:'Too many attempts. Please try again later.'},429);
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
  const tsReg=await verifyTurnstile(req,env,b['cf-turnstile-response']||b.turnstileToken,'register');
  if(!tsReg.ok)return res({error:tsReg.error},403);
  const fullName=clean(b.fullName||b.full_name||b.name,120);
  const email=clean(b.email,254).toLowerCase();
  const password=typeof b.password==='string'?b.password:'';
  const lang=clean(b.language,8)==='ar'?'ar':'en';
  if(fullName.length<2)return res({error:'Please enter your full name.'},400);
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return res({error:'Please enter a valid email address.'},400);
  if(password.length<8||password.length>128)return res({error:'Password must be between 8 and 128 characters.'},400);
  const existingAuth=await env.DB.prepare('SELECT customer_id,password_hash FROM customer_auth WHERE lower(login_email)=? LIMIT 1').bind(email).first();
  if(existingAuth){
    return res({error:existingAuth.password_hash?'An account with this email already exists. Please sign in.':'This email is registered with Google sign-in. Please use Continue with Google.'},409);
  }
  const existingCust=await env.DB.prepare('SELECT id FROM customers WHERE lower(email)=? LIMIT 1').bind(email).first();
  const cid=existingCust?.id||crypto.randomUUID();
  const now=new Date().toISOString();
  if(!existingCust){
    await env.DB.prepare('INSERT INTO customers(id,full_name,email,preferred_language) VALUES(?,?,?,?)').bind(cid,fullName,email,lang).run();
  }else{
    await env.DB.prepare("UPDATE customers SET full_name=COALESCE(NULLIF(?,''),full_name),preferred_language=? WHERE id=?").bind(fullName,lang,cid).run();
  }
  const pw=await pbkdf2Hash(password,null,100000);
  await env.DB.prepare("INSERT INTO customer_auth(customer_id,login_email,password_hash,password_salt,password_algorithm,password_iterations,email_verified_at,account_status) VALUES(?,?,?,?,'PBKDF2-SHA256',?,?,'active')").bind(cid,email,pw.hash,pw.salt,pw.iterations,now).run();
  const tok=await issueCustomerSession(cid,env);
  if(ctx?.waitUntil){
    const subj=lang==='ar'?'مرحباً بك في حسابك في سبيل':'Welcome to My SABIL';
    const body=lang==='ar'
      ? ('مرحباً '+fullName+'،\n\nتم إنشاء حسابك في سبيل بنجاح. يمكنك الآن متابعة استفساراتك وعروض الأسعار والحجوزات وطلبات التأشيرة الإلكترونية إلى ليبيا من خلال حسابك.\n\n'+SITE+'\n\nمع تحيات فريق سبيل')
      : ('Hello '+fullName+',\n\nYour My SABIL account has been created. You can now track enquiries, quotations, bookings, payments, and Libya eVisa requests from one place.\n\n'+SITE+'\n\nBest regards,\nSABIL Team');
    ctx.waitUntil(sendGmail(env,email,subj,body));
  }
  return res({ok:true,message:'Account created and signed in.'},201,{'Set-Cookie':'sabil_customer='+encodeURIComponent(tok)+'; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=604800'});
}
if(u.pathname==='/customer-api/login'&&req.method==='POST'){
  if(!await authRate(req,env,'login',15))return res({error:'Too many sign-in attempts. Please try again later.'},429);
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
  const email=clean(b.email,254).toLowerCase();
  const password=typeof b.password==='string'?b.password:'';
  if(!email||!password)return res({error:'Email and password are required.'},400);
  const row=await env.DB.prepare('SELECT customer_id,password_hash,password_salt,password_iterations,account_status FROM customer_auth WHERE lower(login_email)=? LIMIT 1').bind(email).first();
  if(!row)return res({error:'Invalid email or password.'},401);
  if(row.account_status!=='active')return res({error:'This account is not active. Please contact SABIL.'},403);
  if(!row.password_hash||!row.password_salt)return res({error:'This account uses Google sign-in. Click Continue with Google above.'},401);
  const check=await pbkdf2Hash(password,row.password_salt,Math.min(Number(row.password_iterations)||100000,100000));
  if(!safeEq(check.hash,row.password_hash))return res({error:'Invalid email or password.'},401);
  const tok=await issueCustomerSession(row.customer_id,env);
  return res({ok:true,message:'Signed in.'},200,{'Set-Cookie':'sabil_customer='+encodeURIComponent(tok)+'; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=604800'});
}
if(u.pathname==='/customer-api/password-reset/request'&&req.method==='POST'){
  if(!await authRate(req,env,'pw_reset_req',6))return res({error:'Too many reset requests. Please try again later.'},429);
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
  const tsRst=await verifyTurnstile(req,env,b['cf-turnstile-response']||b.turnstileToken,'password_reset');
  if(!tsRst.ok)return res({error:tsRst.error},403);
  const email=clean(b.email,254).toLowerCase();
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return res({error:'Please enter a valid email address.'},400);
  const row=await env.DB.prepare("SELECT a.customer_id,c.full_name,c.preferred_language FROM customer_auth a JOIN customers c ON c.id=a.customer_id WHERE lower(a.login_email)=? AND a.account_status='active' LIMIT 1").bind(email).first();
  if(row){
    const code=String(100000+(crypto.getRandomValues(new Uint32Array(1))[0]%900000));
    const h=await sha256hex('reset:'+email+':'+code);
    const exp=new Date(Date.now()+1800000).toISOString();
    await env.DB.prepare("INSERT INTO customer_auth_tokens(id,customer_id,token_hash,purpose,expires_at) VALUES(?,?,?,'password_reset',?)").bind(crypto.randomUUID(),row.customer_id,h,exp).run();
    const isAr=row.preferred_language==='ar';
    const subj=isAr?'رمز إعادة تعيين كلمة المرور — سبيل':'SABIL Password Reset Code';
    const body=isAr
      ? ('مرحباً '+(row.full_name||'')+'،\n\nرمز إعادة تعيين كلمة المرور الخاص بك هو: '+code+'\nصالح لمدة 30 دقيقة.\n\nإذا لم تطلب هذا الرمز، يمكنك تجاهل هذه الرسالة.')
      : ('Hello '+(row.full_name||'')+',\n\nYour SABIL password reset code is: '+code+'\nThis code expires in 30 minutes.\n\nIf you did not request this, you can safely ignore this email.');
    const mail=await sendGmail(env,email,subj,body);
    if(!mail.sent&&mail.skipped)return res({error:'Password reset email delivery is currently unavailable. Please contact SABIL.'},503);
  }
  return res({ok:true,message:'If an account matches this email, a 6-digit reset code has been sent.'});
}
if(u.pathname==='/customer-api/password-reset/confirm'&&req.method==='POST'){
  if(!await authRate(req,env,'pw_reset_confirm',10))return res({error:'Too many attempts. Please try again later.'},429);
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
  const email=clean(b.email,254).toLowerCase(),code=clean(b.code,16),newPw=typeof b.password==='string'?b.password:'';
  if(!email||!code||newPw.length<8||newPw.length>128)return res({error:'Enter your email, 6-digit code, and a new password (8+ characters).'},400);
  const h=await sha256hex('reset:'+email+':'+code);
  const now=new Date().toISOString();
  const tokRow=await env.DB.prepare("SELECT id,customer_id FROM customer_auth_tokens WHERE token_hash=? AND purpose='password_reset' AND consumed_at IS NULL AND expires_at>? LIMIT 1").bind(h,now).first();
  if(!tokRow)return res({error:'Invalid or expired reset code.'},400);
  const pw=await pbkdf2Hash(newPw,null,100000);
  await env.DB.prepare("UPDATE customer_auth SET password_hash=?,password_salt=?,password_algorithm='PBKDF2-SHA256',password_iterations=?,email_verified_at=COALESCE(email_verified_at,?),updated_at=CURRENT_TIMESTAMP WHERE customer_id=?").bind(pw.hash,pw.salt,pw.iterations,now,tokRow.customer_id).run();
  await env.DB.prepare('UPDATE customer_auth_tokens SET consumed_at=? WHERE id=?').bind(now,tokRow.id).run();
  await env.DB.prepare('UPDATE customer_auth_sessions SET revoked_at=? WHERE customer_id=? AND revoked_at IS NULL').bind(now,tokRow.customer_id).run();
  const sess=await issueCustomerSession(tokRow.customer_id,env);
  return res({ok:true,message:'Password updated and signed in.'},200,{'Set-Cookie':'sabil_customer='+encodeURIComponent(sess)+'; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=604800'});
}

if(u.pathname==='/customer-api/google'&&req.method==='POST')return googleCustomer(req,env);
if(u.pathname==='/customer-api/logout'&&req.method==='POST'){const c=req.headers.get('Cookie')||'',m=c.match(/(?:^|; )sabil_customer=([^;]+)/);if(m){const h=await sha256hex(decodeURIComponent(m[1]));await env.DB.prepare('UPDATE customer_auth_sessions SET revoked_at=? WHERE token_hash=?').bind(new Date().toISOString(),h).run()}return res({ok:true},200,{'Set-Cookie':'sabil_customer=; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=0'})}
if(u.pathname==='/customer-api/me'&&req.method==='GET'){const s=await customerSession(req,env);if(!s)return res({error:'Please sign in.'},401);return res({id:s.customer_id,fullName:s.full_name,email:s.email,country:s.country,phone:s.phone,phoneCountryCode:s.phone_country_code,profileComplete:!!(s.country&&s.phone&&s.phone_country_code)})}
if(u.pathname==='/customer-api/me'&&req.method==='PATCH'){const s=await customerSession(req,env);if(!s)return res({error:'Please sign in.'},401);let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}const name=clean(b.fullName,120),country=clean(b.country,100),phone=clean(b.phone,40),code=clean(b.phoneCountryCode,8);if(!name||!country||!phone||!/^\+[1-9][0-9]{0,3}$/.test(code))return res({error:'Full name, country, phone and a valid calling code are required.'},400);await env.DB.prepare('UPDATE customers SET full_name=?,country=?,phone=?,phone_country_code=? WHERE id=?').bind(name,country,phone,code,s.customer_id).run();return res({ok:true,profileComplete:true})}

if(u.pathname==='/customer-api/evisa'&&req.method==='POST'){const s=await customerSession(req,env);if(!s)return res({error:'Please sign in first.'},401);let b;try{b=await req.json()}catch{return res({error:'Invalid application.'},400)}const n=clean(b.nationality,100),r=clean(b.country_of_residence,100),p=clean(b.travel_purpose,30),a=clean(b.intended_arrival_date,10),d=clean(b.intended_departure_date,10);if(!n||!r||!['tourism','business','family_visit','other'].includes(p)||!a||!d)return res({error:'Nationality, residence, purpose and both dates are required.'},400);if(Number.isNaN(Date.parse(a))||Number.isNaN(Date.parse(d))||d<=a)return res({error:'Please check the travel dates.'},400);const id=crypto.randomUUID(),number='SBL-EV-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+crypto.randomUUID().slice(0,6).toUpperCase();await env.DB.prepare("INSERT INTO evisa_applications(id,application_number,customer_id,nationality,country_of_residence,travel_purpose,intended_arrival_date,intended_departure_date,entry_point,accommodation_details,applicant_notes,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,'submitted_to_sabil')").bind(id,number,s.customer_id,n,r,p,a,d,clean(b.entry_point,120),clean(b.accommodation_details,1000),clean(b.applicant_notes,2000)).run();await env.DB.prepare("INSERT INTO evisa_application_events(id,application_id,event_type,new_status,message,visible_to_customer,created_by) VALUES(?,?,'application_submitted','submitted_to_sabil','Your application has been received by SABIL.',1,?)").bind(crypto.randomUUID(),id,s.customer_id).run();
if(s.email&&ctx?.waitUntil){
  const subj='SABIL Libya eVisa — Application Received ('+number+')';
  const body='Hello '+(s.full_name||'Applicant')+',\n\nWe have received your Libya eVisa assistance request.\n\nReference number: '+number+'\nPassport nationality: '+n+'\nCountry of residence: '+r+'\nPurpose: '+p+'\nIntended travel dates: '+a+' to '+d+'\nEntry port: '+(clean(b.entry_point,120)||'To be advised')+'\n\nOur authorized SABIL team will review your travel details, coordinate sponsorship, and follow up with you on next steps before official filing.\n\nTrack your application status anytime at:\n'+SITE+'/evisa.html\n\nBest regards,\nSABIL Travel & eVisa Desk';
  ctx.waitUntil(sendGmail(env,s.email,subj,body));
}
return res({ok:true,id,application_number:number,status:'submitted_to_sabil'},201)}
if(u.pathname==='/customer-api/evisa'&&req.method==='GET'){const s=await customerSession(req,env);if(!s)return res({error:'Please sign in first.'},401);const out=await env.DB.prepare('SELECT id,application_number,nationality,country_of_residence,travel_purpose,intended_arrival_date,intended_departure_date,status,payment_status,created_at,updated_at FROM evisa_applications WHERE customer_id=? ORDER BY created_at DESC').bind(s.customer_id).all();return res({items:out.results})}
const cevUpM=u.pathname.match(/^\/customer-api\/evisa\/([^/]+)\/upload$/);
if(cevUpM&&req.method==='POST'){
  const s=await customerSession(req,env);if(!s)return res({error:'Please sign in first.'},401);
  try{
    const app=await env.DB.prepare('SELECT id,application_number FROM evisa_applications WHERE id=? AND customer_id=?').bind(cevUpM[1],s.customer_id).first();
    if(!app)return res({error:'Application not found.'},404);
    const up=await parseUploadFile(req,{allowedMimes:ALLOWED_UPLOAD_MIMES,maxBytes:6*1024*1024});
    const docType=clean(String(up.fd.get('doc_type')||'supporting_document'),40)||'supporting_document';
    const allowedDocs=new Set(['passport_bio','personal_photo','invitation_letter','hotel_booking','supporting_document']);
    const label=allowedDocs.has(docType)?docType:'supporting_document';
    const driveName=app.application_number+'_'+label+'_'+up.safeName;
    const saved=await uploadToGoogleDrive(env,{bytes:up.bytes,driveName,mimeType:up.mimeType,folderKey:'evisa'});
    const fileId=crypto.randomUUID();
    const nowIso=new Date().toISOString();
    await env.DB.prepare('INSERT INTO uploaded_files(id,drive_file_id,folder_key,entity_type,entity_id,label,original_name,mime_type,size_bytes,is_public,uploaded_by) VALUES(?,?,?,?,?,?,?,?,?,0,?)').bind(fileId,saved.driveFileId,'evisa','evisa',app.id,label,up.originalName,up.mimeType,saved.size,'customer:'+s.customer_id).run();
    await env.DB.prepare("INSERT INTO evisa_application_events(id,application_id,event_type,new_status,message,visible_to_customer,created_by) VALUES(?,?,'document_uploaded',NULL,?,1,?)").bind(crypto.randomUUID(),app.id,'Uploaded '+label.replace(/_/g,' ')+': '+up.originalName,s.customer_id).run();
    return res({ok:true,file:{id:fileId,label,original_name:up.originalName,mime_type:up.mimeType,size_bytes:saved.size,created_at:nowIso}},201);
  }catch(e){console.error('evisa-upload',e);return res({error:clean(e?.message||'Could not upload document.',260)},e?.status||502)}
}
const cevGetM=u.pathname.match(/^\/customer-api\/evisa\/([^/]+)$/);
if(cevGetM&&req.method==='GET'){const s=await customerSession(req,env);if(!s)return res({error:'Please sign in first.'},401);const id=cevGetM[1],app=await env.DB.prepare('SELECT id,application_number,nationality,country_of_residence,travel_purpose,intended_arrival_date,intended_departure_date,entry_point,accommodation_details,applicant_notes,status,payment_status,created_at,updated_at FROM evisa_applications WHERE id=? AND customer_id=?').bind(id,s.customer_id).first();if(!app)return res({error:'Application not found.'},404);const [ev,files]=await Promise.all([env.DB.prepare('SELECT event_type,old_status,new_status,message,created_at FROM evisa_application_events WHERE application_id=? AND visible_to_customer=1 ORDER BY created_at DESC').bind(id).all(),env.DB.prepare("SELECT id,label,original_name,mime_type,size_bytes,created_at FROM uploaded_files WHERE entity_type='evisa' AND entity_id=? ORDER BY created_at DESC").bind(id).all()]);return res({application:app,events:ev.results||[],files:files.results||[]})}
if(u.pathname==='/customer-api/payments/submit'&&req.method==='POST'){
  const s=await custSession(req,env);if(!s)return res({error:'Sign in required.'},401);
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
  const methRaw=clean(b.method,30).toLowerCase();
  const method=['cash','bank_transfer'].includes(methRaw)?methRaw:'bank_transfer';
  const reference=clean(b.reference,180)||(method==='cash'?'Cash payment confirmation':'IBAN wire transfer');
  const bookingId=clean(b.booking_id,80)||null,quotationId=clean(b.quotation_id,80)||null;
  if(!bookingId&&!quotationId)return res({error:'Select a quotation or booking to pay.'},400);
  let amountMinor=0,currency='USD';
  if(bookingId){const own=await env.DB.prepare('SELECT id,total_minor,currency FROM bookings WHERE id=? AND customer_id=?').bind(bookingId,s.customer_id).first();if(!own)return res({error:'Booking not found.'},404);amountMinor=Number(own.total_minor)||0;currency=(own.currency||'USD').toUpperCase();}
  else if(quotationId){const own=await env.DB.prepare('SELECT q.id,q.total_minor,q.currency FROM quotations q JOIN enquiries e ON e.id=q.enquiry_id WHERE q.id=? AND e.customer_id=?').bind(quotationId,s.customer_id).first();if(!own)return res({error:'Quotation not found.'},404);amountMinor=Number(own.total_minor)||0;currency=(own.currency||'USD').toUpperCase();}
  if(amountMinor<=0)return res({error:'This quotation has no payable total yet.'},400);
  const payId=crypto.randomUUID();
  const status=method==='cash'?'pending':'submitted';
  await env.DB.prepare('INSERT INTO payments(id,booking_id,quotation_id,amount_minor,currency,method,status,reference) VALUES(?,?,?,?,?,?,?,?)')
    .bind(payId,bookingId,quotationId,amountMinor,currency,method,status,reference).run();
  ctx.waitUntil(sendGmail(env,OPS_ALERT_EMAIL,'SABIL Payment ('+(method==='cash'?'Cash':'IBAN Wire')+'): '+(amountMinor?(amountMinor/100).toFixed(2)+' '+currency:'Amount TBD'),'Customer '+s.full_name+' ('+s.email+') submitted a '+(method==='cash'?'Cash':'IBAN Wire Transfer')+' payment.\nReference: '+reference+'\nReview in Admin Desk: '+SITE+'/admin/#payments'));
  return res({ok:true,paymentId:payId,method,status},201);
}
if(u.pathname==='/customer-api/payments/checkout'&&req.method==='POST'){
  const s=await custSession(req,env);if(!s)return res({error:'Sign in required.'},401);
  if(!env.STRIPE_SECRET_KEY)return res({configured:false,error:'Credit card checkout is ready and awaiting Stripe merchant activation. Please use IBAN Wire Transfer or Cash for now.'},503);
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
  const bookingId=clean(b.booking_id,80)||null,quotationId=clean(b.quotation_id,80)||null;
  if(!bookingId&&!quotationId)return res({error:'Select a quotation or booking to pay.'},400);
  let amountMinor=0,currency='usd',label='SABIL Services Payment';
  if(bookingId){const own=await env.DB.prepare('SELECT id,booking_number,total_minor,currency FROM bookings WHERE id=? AND customer_id=?').bind(bookingId,s.customer_id).first();if(!own)return res({error:'Booking not found.'},404);amountMinor=Number(own.total_minor)||0;currency=(own.currency||'USD').toLowerCase();label='SABIL Booking '+(own.booking_number||own.id);}
  else if(quotationId){const own=await env.DB.prepare('SELECT q.id,q.quote_number,q.total_minor,q.currency FROM quotations q JOIN enquiries e ON e.id=q.enquiry_id WHERE q.id=? AND e.customer_id=?').bind(quotationId,s.customer_id).first();if(!own)return res({error:'Quotation not found.'},404);amountMinor=Number(own.total_minor)||0;currency=(own.currency||'USD').toLowerCase();label='SABIL Quote '+(own.quote_number||own.id);}
  if(amountMinor<100)return res({error:'This quotation has no payable total yet.'},400);
  const payId=crypto.randomUUID();
  const form=new URLSearchParams();
  form.set('mode','payment');
  form.set('payment_method_types[0]','card');
  form.set('customer_email',s.email);
  form.set('line_items[0][price_data][currency]',currency);
  form.set('line_items[0][price_data][unit_amount]',String(amountMinor));
  form.set('line_items[0][price_data][product_data][name]',label);
  form.set('line_items[0][quantity]','1');
  form.set('metadata[payment_id]',payId);
  if(bookingId)form.set('metadata[booking_id]',bookingId);
  if(quotationId)form.set('metadata[quotation_id]',quotationId);
  form.set('success_url',SITE+'/?payment=success#account');
  form.set('cancel_url',SITE+'/?payment=cancelled#account');
  const sr=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{Authorization:'Bearer '+env.STRIPE_SECRET_KEY,'Content-Type':'application/x-www-form-urlencoded'},body:form});
  const sd=await sr.json();
  if(!sr.ok||!sd.url)return res({error:sd.error?.message||'Could not start card checkout.'},502);
  await env.DB.prepare("INSERT INTO payments(id,booking_id,quotation_id,amount_minor,currency,method,status,reference) VALUES(?,?,?,?,?,'online','pending',?)")
    .bind(payId,bookingId,quotationId,amountMinor,currency.toUpperCase(),'stripe:'+sd.id).run();
  return res({ok:true,checkoutUrl:sd.url,paymentId:payId});
}
if(u.pathname==='/customer-api/payments/upload'&&req.method==='POST'){
  const s=await customerSession(req,env);if(!s)return res({error:'Please sign in first.'},401);
  try{
    const up=await parseUploadFile(req,{allowedMimes:ALLOWED_UPLOAD_MIMES,maxBytes:6*1024*1024});
    const amtNum=Number(up.fd.get('amount'));
    const amountMinor=Math.round(amtNum*100);
    if(!Number.isFinite(amountMinor)||amountMinor<=0)return res({error:'Please enter a valid payment amount greater than zero.'},400);
    const curRaw=clean(String(up.fd.get('currency')||'LYD'),8).toUpperCase();
    const currency=['LYD','USD','EUR','GBP'].includes(curRaw)?curRaw:'LYD';
    const methRaw=clean(String(up.fd.get('method')||'bank_transfer'),24);
    const method=['cash','bank_transfer','online','other'].includes(methRaw)?methRaw:'bank_transfer';
    const reference=clean(String(up.fd.get('reference')||''),120)||('SLIP-'+new Date().toISOString().slice(0,10).replace(/-/g,''));
    let bookingId=clean(String(up.fd.get('booking_id')||''),80)||null;
    let quotationId=clean(String(up.fd.get('quotation_id')||''),80)||null;
    if(bookingId){const bk=await env.DB.prepare('SELECT id FROM bookings WHERE id=? AND customer_id=?').bind(bookingId,s.customer_id).first();if(!bk)bookingId=null;}
    if(quotationId){const qt=await env.DB.prepare('SELECT q.id FROM quotations q JOIN enquiries e ON e.id=q.enquiry_id WHERE q.id=? AND e.customer_id=?').bind(quotationId,s.customer_id).first();if(!qt)quotationId=null;}
    const payId=crypto.randomUUID(),fileId=crypto.randomUUID();
    const driveName='PAY_'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'_'+payId.slice(0,6).toUpperCase()+'_'+up.safeName;
    const saved=await uploadToGoogleDrive(env,{bytes:up.bytes,driveName,mimeType:up.mimeType,folderKey:'payments'});
    await env.DB.prepare('INSERT INTO uploaded_files(id,drive_file_id,folder_key,entity_type,entity_id,label,original_name,mime_type,size_bytes,is_public,uploaded_by) VALUES(?,?,?,?,?,?,?,?,?,0,?)').bind(fileId,saved.driveFileId,'payments','payment',payId,'payment_slip',up.originalName,up.mimeType,saved.size,'customer:'+s.customer_id).run();
    await env.DB.prepare("INSERT INTO payments(id,booking_id,quotation_id,amount_minor,currency,method,status,reference,receipt_file_id) VALUES(?,?,?,?,?,?,'submitted',?,?)").bind(payId,bookingId,quotationId,amountMinor,currency,method,reference,fileId).run();
    if(ctx?.waitUntil){
      const subj='SABIL Payment Slip Uploaded — '+(amountMinor/100).toFixed(2)+' '+currency+' ('+(s.full_name||'Customer')+')';
      const body='A customer uploaded a payment transfer slip via My SABIL.\n\nCustomer: '+(s.full_name||'—')+' ('+(s.email||'—')+')\nAmount: '+(amountMinor/100).toFixed(2)+' '+currency+'\nMethod: '+method+'\nReference: '+reference+'\nFile: '+up.originalName+'\n\nReview and verify in Admin Payments:\n'+SITE+'/admin/#payments';
      ctx.waitUntil(sendGmail(env,'info@lm.com.ly',subj,body));
    }
    return res({ok:true,id:payId,receipt_file_id:fileId,status:'submitted'},201);
  }catch(e){console.error('pay-upload',e);return res({error:clean(e?.message||'Could not upload payment receipt.',260)},e?.status||502)}
}
const cfileM=u.pathname.match(/^\/customer-api\/files\/([^/]+)$/);
if(cfileM&&req.method==='GET'){
  const s=await customerSession(req,env);if(!s)return res({error:'Please sign in first.'},401);
  try{
    const row=await env.DB.prepare('SELECT * FROM uploaded_files WHERE id=? LIMIT 1').bind(cfileM[1]).first();
    if(!row)return res({error:'File not found.'},404);
    let allowed=row.uploaded_by==='customer:'+s.customer_id;
    if(!allowed&&row.entity_type==='evisa'&&row.entity_id){
      const ev=await env.DB.prepare('SELECT id FROM evisa_applications WHERE id=? AND customer_id=?').bind(row.entity_id,s.customer_id).first();
      if(ev)allowed=true;
    }
    if(!allowed&&row.entity_type==='payment'&&row.entity_id){
      const py=await env.DB.prepare('SELECT p.id FROM payments p LEFT JOIN bookings b ON b.id=p.booking_id LEFT JOIN quotations q ON q.id=p.quotation_id LEFT JOIN enquiries e ON e.id=q.enquiry_id WHERE p.id=? AND (b.customer_id=? OR e.customer_id=?)').bind(row.entity_id,s.customer_id,s.customer_id).first();
      if(py)allowed=true;
    }
    if(!allowed)return res({error:'Forbidden.'},403);
    return await streamFromGoogleDrive(env,row,reqCors,{isPublic:false});
  }catch(e){console.error('cfile',e);return res({error:clean(e?.message||'Could not load file.',200)},502)}
}
const cqRespM=u.pathname.match(/^\/customer-api\/quotations\/([^/]+)\/respond$/);
if(cqRespM&&req.method==='POST'){
  const s=await customerSession(req,env);if(!s)return res({error:'Please sign in first.'},401);
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
  const action=clean(b.action,20).toLowerCase();
  if(!['accept','decline'].includes(action))return res({error:'Action must be accept or decline.'},400);
  try{
    const q=await env.DB.prepare('SELECT q.*,e.customer_id,e.division_id,e.subject enquiry_subject,e.internal_notes enquiry_notes,c.preferred_language FROM quotations q JOIN enquiries e ON e.id=q.enquiry_id JOIN customers c ON c.id=e.customer_id WHERE q.id=? AND e.customer_id=?').bind(cqRespM[1],s.customer_id).first();
    if(!q)return res({error:'Quotation not found.'},404);
    if(action==='accept'){
      if(q.status==='accepted'){
        const existingBk=await env.DB.prepare('SELECT id,booking_number,booking_type,start_date,end_date,status,total_minor,currency FROM bookings WHERE enquiry_id=? AND customer_id=? ORDER BY created_at DESC LIMIT 1').bind(q.enquiry_id,s.customer_id).first();
        return res({ok:true,status:'accepted',alreadyAccepted:true,booking:existingBk||null});
      }
      if(q.status!=='sent')return res({error:'Only sent quotations can be accepted.'},409);
      const todayIso=new Date().toISOString().slice(0,10);
      if(q.valid_until&&q.valid_until<todayIso)return res({error:'This quotation expired on '+q.valid_until+'. Please contact SABIL for a refreshed quote.'},409);
      const startDate=clean(b.start_date,10)||null;
      const endDate=clean(b.end_date,10)||null;
      if(startDate&&!/^\d{4}-\d{2}-\d{2}$/.test(startDate))return res({error:'Invalid start date format.'},400);
      if(endDate&&!/^\d{4}-\d{2}-\d{2}$/.test(endDate))return res({error:'Invalid end date format.'},400);
      if(startDate&&endDate&&endDate<startDate)return res({error:'End date cannot be before start date.'},400);
      const divMap={'media-equipment':'equipment','business-solutions':'business_solutions',travel:'travel',mobility:'mobility',hospitality:'hospitality',academy:'academy',events:'events',outdoor:'outdoor'};
      const bkType=divMap[String(q.division_id||'').toLowerCase()]||'travel';
      await env.DB.prepare("UPDATE quotations SET status='accepted' WHERE id=?").bind(q.id).run();
      await env.DB.prepare("UPDATE enquiries SET status='accepted',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(q.enquiry_id).run();
      let bk=await env.DB.prepare('SELECT id,booking_number,booking_type,start_date,end_date,status,total_minor,currency FROM bookings WHERE enquiry_id=? AND customer_id=? ORDER BY created_at DESC LIMIT 1').bind(q.enquiry_id,s.customer_id).first();
      if(!bk){
        const bkId=crypto.randomUUID();
        const bkNum='SBL-BK-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+crypto.randomUUID().slice(0,6).toUpperCase();
        await env.DB.prepare("INSERT INTO bookings(id,customer_id,enquiry_id,booking_number,booking_type,start_date,end_date,status,total_minor,currency) VALUES(?,?,?,?,?,?,?,'confirmed',?,?)").bind(bkId,s.customer_id,q.enquiry_id,bkNum,bkType,startDate,endDate,q.total_minor,q.currency).run();
        bk={id:bkId,booking_number:bkNum,booking_type:bkType,start_date:startDate,end_date:endDate,status:'confirmed',total_minor:q.total_minor,currency:q.currency};
      }
      const amtStr=(Number(q.total_minor||0)/100).toFixed(2)+' '+(q.currency||'LYD');
      await env.DB.prepare("INSERT INTO admin_audit_log(id,actor,action,target_type,target_id,summary,ip_hash) VALUES(?,'customer','quote_accepted','quotation',?,?,'portal')").bind(crypto.randomUUID(),q.id,(s.full_name||'Customer')+' accepted '+q.quote_number+' ('+amtStr+') -> auto-created '+bk.booking_number).run();
      if(ctx?.waitUntil){
        const opsSubj='SABIL Quote Accepted: '+q.quote_number+' -> '+bk.booking_number;
        const opsBody='A customer accepted their quotation in 1 click via My SABIL!\n\nCustomer: '+(s.full_name||'—')+' ('+(s.email||'—')+(s.phone?' · '+s.phone:'')+')\nQuotation: '+q.quote_number+'\nAuto-Created Booking: '+bk.booking_number+' ('+bkType+')\nTotal: '+amtStr+(startDate?'\nPreferred dates: '+startDate+(endDate?' to '+endDate:''):'')+'\n\nManage & dispatch in Admin Bookings:\n'+SITE+'/admin/#bookings';
        ctx.waitUntil(sendGmail(env,'info@lm.com.ly',opsSubj,opsBody));
        if(s.email){
          const isAr=q.preferred_language==='ar';
          const cSubj=isAr?('سبيل — تم تأكيد حجزك ('+bk.booking_number+')'):('SABIL Booking Confirmed — '+bk.booking_number+' (from '+q.quote_number+')');
          const cBody=isAr
            ? ('مرحباً '+(s.full_name||'')+'،\n\nشكراً لقبول عرض السعر '+q.quote_number+'. تم إنشاء وتأكيد حجزك تلقائياً لدى مجموعة سبيل:\n\nرقم الحجز: '+bk.booking_number+'\nالإجمالي: '+amtStr+(startDate?'\nالتواريخ: '+startDate+(endDate?' إلى '+endDate:''):'')+'\n\nالخطوة التالية:\nيمكنك رفع إيصال التحويل البنكي مباشرة من قسم المدفوعات داخل حسابك في سبيل (My SABIL)، أو التواصل معنا عبر واتساب: +218 91 064 0201\n\nرابط حسابك: '+SITE+'\n\nمع تحيات فريق سبيل')
            : ('Hello '+(s.full_name||'Valued Client')+',\n\nThank you for accepting quotation '+q.quote_number+'. Your booking has been created automatically with SABIL Integrated Services Group:\n\nBooking Number: '+bk.booking_number+'\nTotal Amount: '+amtStr+(startDate?'\nScheduled Dates: '+startDate+(endDate?' to '+endDate:''):'')+'\n\nNext Step:\nOpen My SABIL to download your PDF booking confirmation or upload your bank transfer slip under Payments. Need anything right away? WhatsApp us at +218 91 064 0201.\n\nMy SABIL Portal: '+SITE+'\n\nWarm regards,\nSABIL Operations Team');
          ctx.waitUntil(sendGmail(env,s.email,cSubj,cBody));
        }
      }
      return res({ok:true,status:'accepted',booking:bk},200);
    }else{
      if(q.status!=='sent')return res({error:'Only sent quotations can be declined.'},409);
      const reason=clean(b.note||b.reason,600);
      await env.DB.prepare("UPDATE quotations SET status='rejected' WHERE id=?").bind(q.id).run();
      const mergedNotes=reason?((q.enquiry_notes?q.enquiry_notes+'\n':'')+'[Customer declined '+q.quote_number+']: '+reason):q.enquiry_notes;
      await env.DB.prepare("UPDATE enquiries SET status='declined',internal_notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(mergedNotes||null,q.enquiry_id).run();
      await env.DB.prepare("INSERT INTO admin_audit_log(id,actor,action,target_type,target_id,summary,ip_hash) VALUES(?,'customer','quote_declined','quotation',?,?,'portal')").bind(crypto.randomUUID(),q.id,(s.full_name||'Customer')+' declined '+q.quote_number+(reason?': '+reason.slice(0,120):'')).run();
      if(ctx?.waitUntil){
        const opsSubj='SABIL Quote Declined: '+q.quote_number+' ('+(s.full_name||'Customer')+')';
        const opsBody='A customer declined quotation '+q.quote_number+' in My SABIL.\n\nCustomer: '+(s.full_name||'—')+' ('+(s.email||'—')+')\nSubject: '+(q.enquiry_subject||'—')+'\nReason / Note: '+(reason||'No reason provided')+'\n\nFollow up or issue a revised quote in Admin:\n'+SITE+'/admin/#quotations';
        ctx.waitUntil(sendGmail(env,'info@lm.com.ly',opsSubj,opsBody));
      }
      return res({ok:true,status:'rejected'},200);
    }
  }catch(e){console.error('quote-respond',e);return res({error:'Could not process quotation response.'},500)}
}
if(u.pathname==='/customer-api/dashboard'&&req.method==='GET'){const s=await customerSession(req,env);if(!s)return res({error:'Please sign in.'},401);try{const [enquiries,quotations,bookings,payments,evisasRes,missionsRes]=await Promise.all([
  env.DB.prepare('SELECT id,subject,message,status,created_at,updated_at FROM enquiries WHERE customer_id=? ORDER BY created_at DESC LIMIT 100').bind(s.customer_id).all(),
  env.DB.prepare('SELECT q.id,q.enquiry_id,q.quote_number,q.currency,q.subtotal_minor,q.fees_minor,q.total_minor,q.valid_until,q.status,q.terms,q.created_at,e.subject enquiry_subject FROM quotations q JOIN enquiries e ON e.id=q.enquiry_id WHERE e.customer_id=? ORDER BY q.created_at DESC LIMIT 100').bind(s.customer_id).all(),
  env.DB.prepare('SELECT id,enquiry_id,booking_number,booking_type,start_date,end_date,status,total_minor,currency,created_at,updated_at FROM bookings WHERE customer_id=? ORDER BY created_at DESC LIMIT 100').bind(s.customer_id).all(),
  env.DB.prepare("SELECT p.id,p.amount_minor,p.currency,p.method,p.status,p.reference,p.receipt_file_id,p.received_at,p.created_at FROM payments p LEFT JOIN bookings b ON b.id=p.booking_id LEFT JOIN quotations q ON q.id=p.quotation_id LEFT JOIN enquiries e ON e.id=q.enquiry_id LEFT JOIN uploaded_files uf ON uf.id=p.receipt_file_id WHERE b.customer_id=? OR e.customer_id=? OR uf.uploaded_by=? ORDER BY p.created_at DESC LIMIT 100").bind(s.customer_id,s.customer_id,'customer:'+s.customer_id).all(),
  env.DB.prepare("SELECT a.id,a.application_number,a.nationality,a.country_of_residence,a.travel_purpose,a.intended_arrival_date,a.intended_departure_date,a.entry_point,a.status,a.payment_status,a.submitted_to_authority_at,a.decision_at,a.created_at,a.updated_at,(SELECT COUNT(*) FROM uploaded_files f WHERE f.entity_type='evisa' AND f.entity_id=a.id) doc_count,(SELECT ev.message FROM evisa_application_events ev WHERE ev.application_id=a.id AND ev.visible_to_customer=1 ORDER BY ev.created_at DESC LIMIT 1) latest_event_message,(SELECT ev.created_at FROM evisa_application_events ev WHERE ev.application_id=a.id AND ev.visible_to_customer=1 ORDER BY ev.created_at DESC LIMIT 1) latest_event_at FROM evisa_applications a WHERE a.customer_id=? ORDER BY a.created_at DESC LIMIT 20").bind(s.customer_id).all(),
  env.DB.prepare("SELECT a.id,a.assignment_number,a.booking_id,a.enquiry_id,a.division,a.title,a.route_location,a.pickup_point,a.start_date,a.end_date,a.status,a.checklist_json,a.origin_name,a.target_name,a.target_lat,a.target_lng,a.updated_at,b.booking_number,u.full_name staff_name,u.role staff_role,u.phone staff_phone,u.availability staff_availability,u.gps_sharing,u.last_lat,u.last_lng,u.last_gps_at,u.mission_assignment_id,u.mission_origin_name,u.mission_target_name,u.mission_target_lat,u.mission_target_lng,u.mission_updated_at,u.mission_arrived_at FROM staff_assignments a JOIN staff_users u ON u.id=a.staff_id LEFT JOIN bookings b ON b.id=a.booking_id LEFT JOIN enquiries e ON e.id=a.enquiry_id WHERE (b.customer_id=? OR e.customer_id=?) AND a.status!='cancelled' ORDER BY CASE a.status WHEN 'in_progress' THEN 1 WHEN 'accepted' THEN 2 WHEN 'assigned' THEN 3 WHEN 'completed' THEN 4 ELSE 5 END, COALESCE(a.start_date,a.created_at) DESC LIMIT 25").bind(s.customer_id,s.customer_id).all()
]);
const rawMissions=missionsRes.results||[];
let checkinsByAsgn={};
if(rawMissions.length){
  const mIds=rawMissions.map(m=>m.id);
  const ckOut=await env.DB.prepare(`SELECT assignment_id,checkin_type,message,created_at FROM staff_checkins WHERE assignment_id IN (${mIds.map(()=>'?').join(',')}) AND checkin_type IN ('dispatched','status','arrival','milestone') ORDER BY created_at DESC LIMIT 100`).bind(...mIds).all();
  for(const ck of (ckOut.results||[])){
    if(!checkinsByAsgn[ck.assignment_id]) checkinsByAsgn[ck.assignment_id]=[];
    if(checkinsByAsgn[ck.assignment_id].length<5) checkinsByAsgn[ck.assignment_id].push({type:ck.checkin_type,message:ck.message,created_at:ck.created_at});
  }
}
const missions=rawMissions.map(m=>{
  let checklistDone=0,checklistTotal=0;
  try{const arr=JSON.parse(m.checklist_json||'[]');if(Array.isArray(arr)){checklistTotal=arr.length;checklistDone=arr.filter(x=>x&&x.done).length;}}catch{}
  const onThisMission=m.mission_assignment_id===m.id;
  const isLive=onThisMission&&m.status==='in_progress';
  const targetLat=onThisMission&&m.mission_target_lat!=null?Number(m.mission_target_lat):(m.target_lat!=null?Number(m.target_lat):null);
  const targetLng=onThisMission&&m.mission_target_lng!=null?Number(m.mission_target_lng):(m.target_lng!=null?Number(m.target_lng):null);
  let etaDistanceKm=null;
  if(isLive&&Number(m.gps_sharing)===1&&m.last_lat!=null&&m.last_lng!=null&&targetLat!=null&&targetLng!=null){
    const dKm=haversineKm(Number(m.last_lat),Number(m.last_lng),targetLat,targetLng);
    if(Number.isFinite(dKm)) etaDistanceKm=Math.round(dKm*10)/10;
  }
  return {
    id:m.id,assignment_number:m.assignment_number,booking_id:m.booking_id,booking_number:m.booking_number,enquiry_id:m.enquiry_id,
    division:m.division,title:m.title,route_location:m.route_location,pickup_point:m.pickup_point,
    start_date:m.start_date,end_date:m.end_date,status:m.status,
    origin_name:(onThisMission&&m.mission_origin_name)||m.origin_name||null,
    target_name:(onThisMission&&m.mission_target_name)||m.target_name||null,
    staff_name:m.staff_name,staff_role:m.staff_role,staff_phone:m.staff_phone,staff_availability:m.staff_availability,
    is_live_mission:isLive,
    mission_arrived_at:onThisMission?m.mission_arrived_at:null,
    mission_updated_at:(isLive&&(m.last_gps_at||m.mission_updated_at))||m.updated_at,
    eta_distance_km:etaDistanceKm,
    checklist_done:checklistDone,checklist_total:checklistTotal,
    checkins:checkinsByAsgn[m.id]||[]
  };
});
return res({profile:{id:s.customer_id,fullName:s.full_name,email:s.email,country:s.country,phone:s.phone,phoneCountryCode:s.phone_country_code},enquiries:enquiries.results||[],quotations:quotations.results||[],bookings:bookings.results||[],payments:payments.results||[],evisas:evisasRes.results||[],missions})}catch(e){console.error(e);return res({error:'Could not load customer dashboard.'},500)}}
async function logAdminAudit(env,req,action,targetType,targetId,summary){
  try{
    const rawIp=req.headers.get('CF-Connecting-IP')||'unknown';
    const ipHash=(await sha256hex(rawIp+'|audit')).slice(0,16);
    await env.DB.prepare('INSERT INTO admin_audit_log(id,actor,action,target_type,target_id,summary,ip_hash) VALUES(?,?,?,?,?,?,?)').bind(crypto.randomUUID(),'admin',clean(action,60),clean(targetType||'',40)||null,clean(targetId||'',80)||null,clean(summary||'',300),ipHash).run();
    if(Math.random()<0.01){await env.DB.prepare("DELETE FROM admin_audit_log WHERE created_at < datetime('now','-90 days')").run();}
  }catch(e){console.error('audit',e);}
}
if(u.pathname==='/admin-api/login'&&req.method==='POST'){if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET)return res({error:'Admin login is not configured. Set ADMIN_PASSWORD and SESSION_SECRET Worker secrets first.'},503);if(!await authRate(req,env,'admin_login',8))return res({error:'Too many sign-in attempts. Please wait 15 minutes and try again.'},429);let b={};try{b=await req.json()}catch{}const a=enc.encode(clean(b.password,256)),z=enc.encode(env.ADMIN_PASSWORD);let diff=a.length^z.length;for(let i=0;i<Math.max(a.length,z.length);i++)diff|=(a[i]||0)^(z[i]||0);if(diff!==0){await logAdminAudit(env,req,'admin_login_failed','auth',null,'Failed admin sign-in attempt');return res({error:'Incorrect password.'},401);}if(env.ADMIN_TOTP_SECRET){const totp=clean(String(b.totp||''),12);if(!totp)return res({ok:false,requireTotp:true},200);if(!await verifyTotp(env.ADMIN_TOTP_SECRET,totp)){await logAdminAudit(env,req,'admin_login_failed','auth',null,'Failed admin 2FA code');return res({error:'Invalid 6-digit authenticator code.',requireTotp:true},401);}}await logAdminAudit(env,req,'admin_login','auth',null,env.ADMIN_TOTP_SECRET?'Admin signed in with 2FA':'Admin signed in');return res({ok:true},200,{'Set-Cookie':'sabil_admin='+await token(env)+'; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=28800'})} if(u.pathname==='/admin-api/logout'&&req.method==='POST'){await logAdminAudit(env,req,'admin_logout','auth',null,'Admin signed out');return res({ok:true},200,{'Set-Cookie':'sabil_admin=; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=0'});}
function hexBytes(s){return Uint8Array.from(s.match(/.{1,2}/g)||[],x=>parseInt(x,16))}
async function gmailAesKey(env){if(!/^[a-f0-9]{64}$/i.test(env.GMAIL_TOKEN_ENCRYPTION_KEY||''))throw new Error('Gmail token encryption key is not configured.');return crypto.subtle.importKey('raw',hexBytes(env.GMAIL_TOKEN_ENCRYPTION_KEY),{name:'AES-GCM'},false,['encrypt','decrypt'])}
async function encryptGmailToken(token,env){const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await gmailAesKey(env),enc.encode(token));return b64(iv.buffer)+'.'+b64(cipher)}
async function decryptGmailToken(value,env){const [iv,cipher]=value.split('.');return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(iv)},await gmailAesKey(env),unb64(cipher)))}
async function sendGmail(env,to,subject,body){
  const recipient=clean(to,254).toLowerCase();
  if(!recipient||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient))return {sent:false,skipped:true,error:'No valid recipient email.'};
  try{
    const tokenRow=await env.DB.prepare('SELECT encrypted_refresh_token,sender_email FROM gmail_sender_tokens WHERE id=1').first();
    if(!tokenRow)return {sent:false,skipped:true,error:'Gmail sender is not connected.'};
    const refresh=await decryptGmailToken(tokenRow.encrypted_refresh_token,env);
    const rf=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GMAIL_OAUTH_CLIENT_ID,client_secret:env.GMAIL_OAUTH_CLIENT_SECRET,refresh_token:refresh,grant_type:'refresh_token'})});
    const rt=await rf.json();
    if(!rf.ok||!rt.access_token)return {sent:false,error:'Gmail authorization expired. Reconnect Gmail in Mail Desk.'};
    const encodedSubject='=?UTF-8?B?'+b64std(enc.encode(subject).buffer)+'?=';
    const encodedBody=b64std(enc.encode(String(body||'').replace(/\r?\n/g,'\r\n')).buffer);
    const mime='From: SABIL <'+tokenRow.sender_email+'>\r\nTo: '+recipient+'\r\nSubject: '+encodedSubject+'\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n'+encodedBody;
    const gr=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+rt.access_token,'Content-Type':'application/json'},body:JSON.stringify({raw:b64(enc.encode(mime).buffer)})});
    const gd=await gr.json();
    if(!gr.ok)return {sent:false,error:clean(gd.error?.message||'Gmail rejected the message.',300)};
    return {sent:true,id:gd.id||null,from:tokenRow.sender_email};
  }catch(err){
    return {sent:false,error:clean(err?.message||'Email sending failed.',300)};
  }
}
const DRIVE_FOLDERS={evisa:'eVisa Documents',payments:'Payment Receipts',catalog:'Catalog Photos'};
const ALLOWED_UPLOAD_MIMES=new Set(['image/jpeg','image/png','image/webp','application/pdf']);
const ALLOWED_IMAGE_MIMES=new Set(['image/jpeg','image/png','image/webp']);
const EXT_TO_MIME={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf'};
async function getGoogleAccessToken(env){
  const tokenRow=await env.DB.prepare('SELECT encrypted_refresh_token,sender_email FROM gmail_sender_tokens WHERE id=1').first();
  if(!tokenRow)throw new Error('Google account is not connected yet. Open Admin -> Mail Desk and click Connect Google (Gmail + Drive).');
  const refresh=await decryptGmailToken(tokenRow.encrypted_refresh_token,env);
  const rf=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GMAIL_OAUTH_CLIENT_ID,client_secret:env.GMAIL_OAUTH_CLIENT_SECRET,refresh_token:refresh,grant_type:'refresh_token'})});
  const rt=await rf.json();
  if(!rf.ok||!rt.access_token)throw new Error('Google authorization expired. Open Admin -> Mail Desk and click Reconnect Google (Gmail + Drive).');
  return {accessToken:rt.access_token,senderEmail:tokenRow.sender_email};
}
async function ensureDriveFolder(accessToken,name,parentId=null){
  const safe=String(name||'').replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  const q=`mimeType='application/vnd.google-apps.folder' and name='${safe}' and trashed=false`+(parentId?` and '${parentId}' in parents`:'');
  const sr=await fetch('https://www.googleapis.com/drive/v3/files?q='+encodeURIComponent(q)+'&fields=files(id,name)&spaces=drive&pageSize=1',{headers:{Authorization:'Bearer '+accessToken}});
  if(sr.status===403)throw new Error('Google Drive permission is not active yet. Open Admin -> Mail Desk and click Reconnect Google (Gmail + Drive).');
  const sd=await sr.json().catch(()=>({}));
  if(!sr.ok)throw new Error(clean(sd.error?.message||'Google Drive lookup failed.',260));
  if(Array.isArray(sd.files)&&sd.files.length)return sd.files[0].id;
  const meta={name,mimeType:'application/vnd.google-apps.folder'};
  if(parentId)meta.parents=[parentId];
  const cr=await fetch('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{Authorization:'Bearer '+accessToken,'Content-Type':'application/json'},body:JSON.stringify(meta)});
  if(cr.status===403)throw new Error('Google Drive permission is not active yet. Open Admin -> Mail Desk and click Reconnect Google (Gmail + Drive).');
  const cd=await cr.json().catch(()=>({}));
  if(!cr.ok||!cd.id)throw new Error(clean(cd.error?.message||'Could not create Google Drive folder.',260));
  return cd.id;
}
async function parseUploadFile(req,{allowedMimes=ALLOWED_UPLOAD_MIMES,maxBytes=6*1024*1024}={}){
  const ct=(req.headers.get('content-type')||'').toLowerCase();
  if(!ct.includes('multipart/form-data'))throw Object.assign(new Error('Multipart form upload is required.'),{status:415});
  let fd;
  try{fd=await req.formData()}catch{throw Object.assign(new Error('Could not read uploaded form data.'),{status:400})}
  const file=fd.get('file');
  if(!file||typeof file.arrayBuffer!=='function')throw Object.assign(new Error('Please attach a file.'),{status:400});
  const origName=clean(file.name||'upload',180)||'upload';
  const ext=(origName.split('.').pop()||'').toLowerCase();
  let mime=clean(file.type||'',80).toLowerCase();
  if(!mime||mime==='application/octet-stream')mime=EXT_TO_MIME[ext]||mime;
  if(!allowedMimes.has(mime))throw Object.assign(new Error(allowedMimes===ALLOWED_IMAGE_MIMES?'Only JPG, PNG, or WebP images are allowed.':'Only JPG, PNG, WebP, or PDF files are allowed.'),{status:400});
  const buf=await file.arrayBuffer();
  const bytes=new Uint8Array(buf);
  if(!bytes.length)throw Object.assign(new Error('Uploaded file is empty.'),{status:400});
  if(bytes.length>maxBytes)throw Object.assign(new Error('File exceeds the '+Math.round(maxBytes/(1024*1024))+' MB size limit.'),{status:413});
  const safeName=origName.replace(/[^a-zA-Z0-9._-]+/g,'_').slice(0,110)||('file.'+(ext||'bin'));
  return {fd,bytes,safeName,originalName:origName,mimeType:mime,size:bytes.length};
}
async function uploadToGoogleDrive(env,{bytes,driveName,mimeType,folderKey}){
  const {accessToken}=await getGoogleAccessToken(env);
  const rootId=await ensureDriveFolder(accessToken,'SABIL Uploads');
  const subName=DRIVE_FOLDERS[folderKey]||'General';
  const subId=await ensureDriveFolder(accessToken,subName,rootId);
  const boundary='sabil_'+crypto.randomUUID().replace(/-/g,'');
  const meta=JSON.stringify({name:driveName,parents:[subId],mimeType});
  const head=enc.encode('--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+meta+'\r\n--'+boundary+'\r\nContent-Type: '+mimeType+'\r\n\r\n');
  const tail=enc.encode('\r\n--'+boundary+'--');
  const body=new Uint8Array(head.length+bytes.length+tail.length);
  body.set(head,0);body.set(bytes,head.length);body.set(tail,head.length+bytes.length);
  const ur=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,size,mimeType',{method:'POST',headers:{Authorization:'Bearer '+accessToken,'Content-Type':'multipart/related; boundary='+boundary},body});
  if(ur.status===403)throw new Error('Google Drive permission is not active yet. Open Admin -> Mail Desk and click Reconnect Google (Gmail + Drive).');
  const ud=await ur.json().catch(()=>({}));
  if(!ur.ok||!ud.id)throw new Error(clean(ud.error?.message||'Google Drive upload failed.',260));
  return {driveFileId:ud.id,name:ud.name||driveName,size:Number(ud.size||bytes.length),mimeType};
}
async function streamFromGoogleDrive(env,row,reqCors,{isPublic=false}={}){
  const {accessToken}=await getGoogleAccessToken(env);
  const dr=await fetch('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(row.drive_file_id)+'?alt=media',{headers:{Authorization:'Bearer '+accessToken}});
  if(!dr.ok)return resWith(reqCors,{error:'Could not retrieve file from Google Drive.'},dr.status===404?404:502);
  const dispName=String(row.original_name||'file').replace(/["\\\r\n]/g,'_');
  const headers={...reqCors,'Content-Type':row.mime_type||'application/octet-stream','Content-Disposition':(['image/jpeg','image/png','image/webp'].includes(String(row.mime_type||'').toLowerCase())?'inline':'attachment')+'; filename="'+dispName+'"','X-Content-Type-Options':'nosniff','Strict-Transport-Security':'max-age=31536000; includeSubDomains','X-Frame-Options':'SAMEORIGIN','Cache-Control':isPublic?'public, max-age=86400, s-maxage=86400':'private, no-store'};
  return new Response(dr.body,{status:200,headers});
}
const GMAIL_REDIRECT='https://sabil-api.muhamedabufaris.workers.dev/auth/gmail/callback';
if(u.pathname==='/auth/gmail/start'&&req.method==='GET'){if(!await valid(req,env))return new Response('Admin sign-in required.',{status:401});if(!env.GMAIL_OAUTH_CLIENT_ID||!env.GMAIL_OAUTH_CLIENT_SECRET)return new Response('Gmail OAuth credentials are missing.',{status:503});const state=randomToken();await env.DB.prepare('DELETE FROM gmail_oauth_state WHERE created_at<?').bind(new Date(Date.now()-600000).toISOString()).run();await env.DB.prepare('INSERT INTO gmail_oauth_state(state,created_at) VALUES(?,?)').bind(state,new Date().toISOString()).run();const q=new URLSearchParams({client_id:env.GMAIL_OAUTH_CLIENT_ID,redirect_uri:GMAIL_REDIRECT,response_type:'code',scope:'https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email',access_type:'offline',prompt:'consent',state});return Response.redirect('https://accounts.google.com/o/oauth2/v2/auth?'+q.toString(),302)}
if(u.pathname==='/auth/gmail/callback'&&req.method==='GET'){if(!await valid(req,env))return new Response('Admin session expired. Sign in to the admin dashboard and connect Gmail again.',{status:401});if(u.searchParams.get('error'))return new Response('Google authorization was not completed: '+clean(u.searchParams.get('error'),100),{status:400});const state=u.searchParams.get('state'),row=state?await env.DB.prepare('SELECT created_at FROM gmail_oauth_state WHERE state=?').bind(state).first():null;await env.DB.prepare('DELETE FROM gmail_oauth_state WHERE state=?').bind(state||'').run();if(!row||Date.now()-Date.parse(row.created_at)>600000)return new Response('Authorization state expired. Return to the admin dashboard and try again.',{status:400});const code=u.searchParams.get('code');if(!code)return new Response('Google did not return an authorization code.',{status:400});const form=new URLSearchParams({code,client_id:env.GMAIL_OAUTH_CLIENT_ID,client_secret:env.GMAIL_OAUTH_CLIENT_SECRET,redirect_uri:GMAIL_REDIRECT,grant_type:'authorization_code'});const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:form});const td=await tr.json();if(!tr.ok||!td.refresh_token)return new Response('Google did not provide a refresh token. Try connecting again and approve access.',{status:400});const ar=await fetch('https://www.googleapis.com/oauth2/v2/userinfo',{headers:{Authorization:'Bearer '+td.access_token}});const profile=await ar.json();if(!ar.ok||profile.verified_email!==true||String(profile.email||'').toLowerCase()!=='leptisplatform@gmail.com')return new Response('Authorized Google account must be leptisplatform@gmail.com. No token was saved.',{status:403});const encrypted=await encryptGmailToken(td.refresh_token,env);await env.DB.prepare('INSERT INTO gmail_sender_tokens(id,encrypted_refresh_token,sender_email,updated_at) VALUES(1,?,?,?) ON CONFLICT(id) DO UPDATE SET encrypted_refresh_token=excluded.encrypted_refresh_token,sender_email=excluded.sender_email,updated_at=excluded.updated_at').bind(encrypted,profile.email,new Date().toISOString()).run();return Response.redirect(SITE+'/admin/?gmail=connected#mail',302)}
if(u.pathname==='/visa'||u.pathname==='/evisa')return Response.redirect(SITE+'/evisa.html',302);
if(u.pathname==='/admin-mail')return Response.redirect(SITE+'/admin/#mail',302);if(u.pathname==='/admin-visa')return Response.redirect(SITE+'/admin/#evisa',302);
const pubMediaM=u.pathname.match(/^\/api\/media\/([^/]+)$/);
if(pubMediaM&&req.method==='GET'){
  try{
    const row=await env.DB.prepare('SELECT * FROM uploaded_files WHERE id=? AND is_public=1 LIMIT 1').bind(pubMediaM[1]).first();
    if(!row)return res({error:'Media not found.'},404);
    return await streamFromGoogleDrive(env,row,reqCors,{isPublic:true});
  }catch(e){console.error('media',e);return res({error:clean(e?.message||'Could not load media.',200)},502)}
}

/* ===== SABIL WORKERS / STAFF PORTAL API (/staff-api/*) ===== */
const STAFF_ROLES=['coordinator','guide','driver','field_crew','evisa_officer'];
const STAFF_AVAIL=['available','on_assignment','off_duty'];
const ASGN_STATUSES=['assigned','accepted','in_progress','completed','cancelled'];
const DIV_ALIAS={discovery:'academy',media:'media-equipment',business:'business-solutions',equipment:'media-equipment',business_solutions:'business-solutions'};
const normDiv=d=>DIV_ALIAS[String(d||'').toLowerCase()]||String(d||'').toLowerCase();
const staffDivs=st=>String(st?.divisions||'all').split(',').map(x=>normDiv(x.trim())).filter(Boolean);
const staffCanEnquiries=st=>!!st&&(st.role==='coordinator'||st.role==='evisa_officer');
const staffCanEvisa=st=>!!st&&(st.role==='evisa_officer'||(st.role==='coordinator'&&(staffDivs(st).includes('all')||staffDivs(st).includes('travel'))));
const defaultChecklist=(div)=>{
  const d=normDiv(div);
  if(d==='mobility')return [{id:'c1',label:'Vehicle & fuel inspected',done:false},{id:'c2',label:'Driver authorization & insurance verified',done:false},{id:'c3',label:'Pickup point & guest contact confirmed',done:false},{id:'c4',label:'Guest drop-off completed',done:false}];
  if(d==='outdoor')return [{id:'c1',label:'Regional / desert permits verified',done:false},{id:'c2',label:'4x4 recovery, tents & water reserves checked',done:false},{id:'c3',label:'Satellite comms & safety briefing ready',done:false},{id:'c4',label:'Camp & return completed',done:false}];
  return [{id:'c1',label:'Permits & itinerary confirmed',done:false},{id:'c2',label:'Vehicle / transport & driver ready',done:false},{id:'c3',label:'Hotel / accommodation confirmed',done:false},{id:'c4',label:'Guest meet & pickup completed',done:false}];
};
async function staffSession(req,env){
  const c=req.headers.get('Cookie')||'',m=c.match(/(?:^|; )sabil_staff=([^;]+)/);
  if(!m)return null;
  const h=await sha256hex(decodeURIComponent(m[1]));
  const row=await env.DB.prepare("SELECT u.id,u.full_name,u.email,u.phone,u.role,u.divisions,u.availability,u.availability_note,u.is_active,u.gps_token,u.gps_sharing,u.last_lat,u.last_lng,u.last_accuracy,u.last_speed_kmh,u.last_heading,u.last_battery,u.last_gps_source,u.last_gps_at,u.mission_origin_name,u.mission_origin_lat,u.mission_origin_lng,u.mission_target_name,u.mission_target_lat,u.mission_target_lng,u.mission_assignment_id,u.mission_updated_at,u.mission_arrived_at FROM staff_sessions s JOIN staff_users u ON u.id=s.staff_id WHERE s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>? AND u.is_active=1").bind(h,new Date().toISOString()).first();
  return row||null;
}
async function issueStaffSession(staffId,env){
  const t=randomToken(),h=await sha256hex(t),id=crypto.randomUUID(),exp=new Date(Date.now()+604800000).toISOString();
  await env.DB.prepare('INSERT INTO staff_sessions(id,staff_id,token_hash,expires_at) VALUES(?,?,?,?)').bind(id,staffId,h,exp).run();
  await env.DB.prepare('UPDATE staff_users SET last_login_at=CURRENT_TIMESTAMP WHERE id=?').bind(staffId).run();
  return t;
}
async function syncBookingFromAssignment(env,asgn,newStatus){
  if(!asgn?.booking_id)return;
  if(newStatus==='accepted'){
    await env.DB.prepare("UPDATE bookings SET status='confirmed',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='requested'").bind(asgn.booking_id).run();
  }else if(newStatus==='in_progress'){
    await env.DB.prepare("UPDATE bookings SET status='in_progress',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status IN ('requested','confirmed')").bind(asgn.booking_id).run();
  }else if(newStatus==='completed'){
    await env.DB.prepare("UPDATE bookings SET status='completed',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status!='cancelled'").bind(asgn.booking_id).run();
  }
}


const EQ_CATS=['cameras','lenses','gimbals','drones','lighting','audio','monitors_power','support'];
const EQ_STATUSES=['available','limited','on_shoot','maintenance'];
const staffCanEquipment=st=>!!st&&(st.role==='coordinator'||staffDivs(st).includes('all')||staffDivs(st).includes('media-equipment'));
if(u.pathname==='/api/payment-settings'&&req.method==='GET'){
  const row=await env.DB.prepare('SELECT bank_name,account_holder,iban,swift_bic,bank_currency,wire_instructions_en,wire_instructions_ar,cash_instructions_en,cash_instructions_ar,updated_at FROM payment_settings WHERE id=1').first();
  return res({...(row||{}),card_ready:Boolean(env.STRIPE_SECRET_KEY)});
}
if(u.pathname==='/api/webhooks/whatsapp'&&req.method==='GET'){
  const mode=u.searchParams.get('hub.mode'),tok=u.searchParams.get('hub.verify_token'),chal=u.searchParams.get('hub.challenge')||'';
  if(mode==='subscribe'&&env.WHATSAPP_VERIFY_TOKEN&&safeEq(String(tok||''),String(env.WHATSAPP_VERIFY_TOKEN))){
    return new Response(chal,{status:200,headers:{'Content-Type':'text/plain'}});
  }
  return new Response('Forbidden',{status:403});
}
if(u.pathname==='/api/webhooks/whatsapp'&&req.method==='POST'){
  const rawBody=await req.text();
  if(env.WHATSAPP_APP_SECRET){
    const sig=req.headers.get('X-Hub-Signature-256')||'';
    const key=await crypto.subtle.importKey('raw',enc.encode(env.WHATSAPP_APP_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
    const mac=await crypto.subtle.sign('HMAC',key,enc.encode(rawBody));
    const expected='sha256='+Array.from(new Uint8Array(mac)).map(x=>x.toString(16).padStart(2,'0')).join('');
    if(!safeEq(expected,sig))return res({error:'Invalid webhook signature'},401);
  }
  let payload;try{payload=JSON.parse(rawBody);}catch{return res({error:'Invalid JSON'},400);}
  const entries=payload.entry||[];
  for(const ent of entries){
    for(const ch of (ent.changes||[])){
      const val=ch.value||{};
      const contacts=val.contacts||[];
      const profileName=contacts[0]?.profile?.name||'';
      for(const m of (val.messages||[])){
        const waMsgId=clean(m.id,120);
        const phone=waNormalizePhone(m.from);
        let text='';
        if(m.type==='text')text=clean(m.text?.body,2000);
        else if(m.type==='interactive')text=clean(m.interactive?.button_reply?.title||m.interactive?.list_reply?.title||'',500);
        if(!phone||!text)continue;
        // Deduplicate Meta webhook retries via UNIQUE wa_message_id
        try{
          await env.DB.prepare("INSERT INTO whatsapp_logs(id,phone_number,wa_message_id,direction,message_text) VALUES(?,?,?,'inbound',?)")
            .bind(crypto.randomUUID(),phone,waMsgId||null,text).run();
        }catch(e){
          if(String(e).includes('UNIQUE'))continue;
        }
        ctx.waitUntil(waProcessIncoming(env,ctx,phone,profileName,text,waMsgId));
      }
    }
  }
  return res({ok:true});
}
if(u.pathname==='/api/webhooks/stripe'&&req.method==='POST'){
  if(!env.STRIPE_WEBHOOK_SECRET)return res({error:'Webhook not configured'},503);
  const rawBody=await req.text();
  const sig=req.headers.get('Stripe-Signature')||'';
  const parts=Object.fromEntries(sig.split(',').map(p=>p.split('=')));
  if(!parts.t||!parts.v1)return res({error:'Invalid signature'},400);
  if(!Number.isFinite(Number(parts.t))||Math.abs(Date.now()/1000-Number(parts.t))>300)return res({error:'Webhook timestamp expired'},400);
  const key=await crypto.subtle.importKey('raw',enc.encode(env.STRIPE_WEBHOOK_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const mac=await crypto.subtle.sign('HMAC',key,enc.encode(parts.t+'.'+rawBody));
  const expected=Array.from(new Uint8Array(mac)).map(x=>x.toString(16).padStart(2,'0')).join('');
  if(!safeEq(expected,parts.v1))return res({error:'Signature mismatch'},400);
  let ev;try{ev=JSON.parse(rawBody)}catch{return res({error:'Bad JSON'},400)}
  if(ev.type==='checkout.session.completed'){
    const sess=ev.data?.object||{};
    const payId=sess.metadata?.payment_id;
    const ref='stripe:'+(sess.id||'');
    if(payId){
      await env.DB.prepare("UPDATE payments SET status='verified',reference=?,received_at=CURRENT_TIMESTAMP WHERE id=?").bind(ref,payId).run();
    }else if(sess.id){
      await env.DB.prepare("UPDATE payments SET status='verified',received_at=CURRENT_TIMESTAMP WHERE reference=?").bind(ref).run();
    }
    if(sess.metadata?.booking_id){
      await env.DB.prepare("UPDATE bookings SET status=CASE WHEN status='pending' THEN 'confirmed' ELSE status END,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(sess.metadata.booking_id).run();
    }
  }
  return res({received:true});
}
if(u.pathname==='/api/equipment'&&req.method==='GET'){
  try{
    const canSeePrices=!!(await customerSession(req,env)||await valid(req,env)||await staffSession(req,env));
    const out=await env.DB.prepare("SELECT id,sku,category,name_en,name_ar,brand,specs_en,specs_ar,daily_rate_minor,operator_rate_minor,currency,show_price,quantity_total,quantity_available,availability_status,requires_permit,requires_operator,image_url,sort_order FROM media_equipment WHERE is_published=1 ORDER BY sort_order ASC, category ASC, name_en ASC LIMIT 300").all();
    const items=(out.results||[]).map(it=>canSeePrices?it:{...it,daily_rate_minor:null,operator_rate_minor:null,show_price:0});
    return res({items,pricesVisible:canSeePrices});
  }catch(e){console.error(e);return res({error:'Could not load equipment catalog.'},500)}
}


const VEH_CATS=['sedan','suv','expedition_4x4','van_minibus','utility_support'];
const VEH_STATUSES=['available','limited','on_trip','maintenance'];
const staffCanFleet=st=>!!st&&(st.role==='coordinator'||st.role==='driver'||staffDivs(st).includes('all')||staffDivs(st).includes('mobility'));
if(u.pathname==='/api/vehicles'&&req.method==='GET'){
  try{
    const canSeePrices=!!(await customerSession(req,env)||await valid(req,env)||await staffSession(req,env));
    const out=await env.DB.prepare("SELECT id,sku,category,name_en,name_ar,brand,seats,transmission,drivetrain,specs_en,specs_ar,daily_rate_minor,driver_rate_minor,currency,show_price,quantity_total,quantity_available,availability_status,self_drive_allowed,image_url,sort_order FROM mobility_vehicles WHERE is_published=1 ORDER BY sort_order ASC, category ASC, name_en ASC LIMIT 300").all();
    const items=(out.results||[]).map(it=>canSeePrices?it:{...it,daily_rate_minor:null,driver_rate_minor:null,show_price:0});
    return res({items,pricesVisible:canSeePrices});
  }catch(e){console.error(e);return res({error:'Could not load vehicle fleet.'},500)}
}


/* ===== STAFF LIVE GPS TRACKING & BACKGROUND WEBHOOKS ===== */
const makeGpsToken=()=>'sbl_'+crypto.randomUUID().replace(/-/g,'').slice(0,16);
const parseCoord=(v,min,max)=>{if(v===null||v===undefined||v==='')return null;const n=Number(v);return Number.isFinite(n)&&n>=min&&n<=max?n:null;};
const parseOptNum=(v,min,max)=>{if(v===null||v===undefined||v==='')return null;const n=Number(v);return Number.isFinite(n)&&n>=min&&n<=max?Math.round(n*10)/10:null;};
const OPS_ALERT_EMAIL='info@lm.com.ly';
function haversineKm(a1,o1,a2,o2){
  const R=6371,dLat=(a2-a1)*Math.PI/180,dLng=(o2-o1)*Math.PI/180;
  const s=Math.sin(dLat/2)**2+Math.cos(a1*Math.PI/180)*Math.cos(a2*Math.PI/180)*Math.sin(dLng/2)**2;
  return 2*R*Math.atan2(Math.sqrt(s),Math.sqrt(1-s));
}
function formatDispatchEmail(w,a){
  const nav=a.target_lat!=null&&a.target_lng!=null?('https://www.google.com/maps/dir/?api=1&destination='+a.target_lat+','+a.target_lng):'';
  const routeTxt=a.origin_name&&a.target_name?(a.origin_name+' -> '+a.target_name):(a.route_location||a.target_name||'TBD');
  const subj='SABIL Dispatch: '+a.assignment_number+' — '+a.title;
  const body=[
    'Hello '+w.full_name+' / مرحباً '+w.full_name+'،',
    '',
    'A new SABIL operational assignment has been dispatched to you:',
    'تم إسناد مهمة تشغيلية جديدة إليك من إدارة سبيل:',
    '',
    'Job Reference / رقم المهمة: '+a.assignment_number,
    'Title / العنوان: '+a.title,
    'Division / القطاع: '+a.division,
    a.start_date?('Schedule / الموعد: '+a.start_date+(a.end_date?' -> '+a.end_date:'')):'',
    a.guest_name?('Guest / العميل: '+a.guest_name+' ('+(a.guest_count||1)+' pax)'):'',
    a.guest_contact?('Guest Contact / التواصل: '+a.guest_contact):'',
    a.pickup_point?('Pickup / نقطة الالتقاء: '+a.pickup_point):'',
    'Route / المسار والوجهة: '+routeTxt,
    nav?('Google Maps Navigation / التوجيه بالخرائط: '+nav):'',
    a.brief_notes?('
Operational Brief / تفاصيل المهمة:
'+a.brief_notes):'',
    '',
    'Open Staff Portal to accept & track live GPS / افتح بوابة الفريق للقبول والتتبع:',
    SITE+'/staff/',
    '',
    'SABIL Operations Desk · +218 91 064 0201'
  ].filter(Boolean).join('
');
  return {subj,body};
}
function formatMissionEmail(w,oName,tName,tLat,tLng){
  const nav='https://www.google.com/maps/dir/?api=1&destination='+tLat+','+tLng;
  const subj='SABIL Mission Target: '+(oName?oName+' -> ':'')+tName;
  const body=[
    'Hello '+w.full_name+' / مرحباً '+w.full_name+'،',
    '',
    'SABIL Operations updated your live mission destination:',
    'قامت غرفة عمليات سبيل بتحديث وجهتك الحالية على خريطة التتبع:',
    '',
    oName?('Departure / الانطلاق: '+oName):'',
    'Target Destination / الوجهة المستهدفة: '+tName,
    'Google Maps Directions / التوجيه بالخرائط: '+nav,
    '',
    'Staff Portal / بوابة الفريق: '+SITE+'/staff/',
    'SABIL Operations Desk · +218 91 064 0201'
  ].filter(Boolean).join('
');
  return {subj,body};
}
async function recordStaffPing(env,staffId,p,ctx){
  const lat=parseCoord(p.lat,-90,90),lng=parseCoord(p.lng,-180,180);
  if(lat===null||lng===null)return null;
  const acc=parseOptNum(p.accuracy,0,50000);
  const spd=parseOptNum(p.speed_kmh,0,350);
  const hdg=parseOptNum(p.heading,0,360);
  const batt=parseOptNum(p.battery,0,100);
  const src=clean(p.source,24)||'web';
  const asgnId=clean(p.assignment_id,80)||null;
  const nowIso=new Date().toISOString();
  await env.DB.prepare("UPDATE staff_users SET gps_sharing=1,last_lat=?,last_lng=?,last_accuracy=?,last_speed_kmh=?,last_heading=?,last_battery=?,last_gps_source=?,last_gps_at=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(lat,lng,acc,spd,hdg,batt,src,nowIso,staffId).run();
  const prev=await env.DB.prepare("SELECT lat,lng,recorded_at FROM staff_locations WHERE staff_id=? ORDER BY recorded_at DESC LIMIT 1").bind(staffId).first();
  let shouldAppend=true;
  if(prev){
    const dtMs=Date.now()-new Date(prev.recorded_at).getTime();
    const dDeg=Math.abs(lat-prev.lat)+Math.abs(lng-prev.lng);
    if(dtMs<15000&&dDeg<0.00025)shouldAppend=false;
  }
  if(shouldAppend){
    await env.DB.prepare("INSERT INTO staff_locations(id,staff_id,assignment_id,lat,lng,accuracy,speed_kmh,heading,battery,source,recorded_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(crypto.randomUUID(),staffId,asgnId,lat,lng,acc,spd,hdg,batt,src,nowIso).run();
    if(Math.random()<0.02){
      await env.DB.prepare("DELETE FROM staff_locations WHERE recorded_at < datetime('now','-30 days')").run();
    }
  }
  let arrived=false;
  try{
    const mu=await env.DB.prepare("SELECT full_name,mission_target_name,mission_target_lat,mission_target_lng,mission_assignment_id,mission_arrived_at FROM staff_users WHERE id=?").bind(staffId).first();
    if(mu&&mu.mission_target_name&&mu.mission_target_lat!=null&&mu.mission_target_lng!=null&&!mu.mission_arrived_at){
      const distKm=haversineKm(lat,lng,Number(mu.mission_target_lat),Number(mu.mission_target_lng));
      if(distKm<=0.65){
        arrived=true;
        const distM=Math.round(distKm*1000);
        await env.DB.prepare("UPDATE staff_users SET mission_arrived_at=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(nowIso,staffId).run();
        if(mu.mission_assignment_id){
          await env.DB.prepare("INSERT INTO staff_checkins(id,assignment_id,staff_id,checkin_type,message,lat,lng) VALUES(?,?,?,'arrival',?,?,?)").bind(crypto.randomUUID(),mu.mission_assignment_id,staffId,'Auto-detected GPS arrival at '+mu.mission_target_name+' (within '+distM+'m)',lat,lng).run();
        }
        await env.DB.prepare("INSERT INTO admin_audit_log(id,actor,action,target_type,target_id,summary,ip_hash) VALUES(?,'gps','mission_arrived','staff',?,?,'geofence')").bind(crypto.randomUUID(),staffId,mu.full_name+' arrived at '+mu.mission_target_name+' ('+distM+'m)').run();
        const alertSubj='SABIL GPS Arrival: '+mu.full_name+' reached '+mu.mission_target_name;
        const alertBody='Automatic Geofence Arrival Alert

Worker: '+mu.full_name+'
Destination: '+mu.mission_target_name+'
Distance to pin: '+distM+'m
Time (UTC): '+nowIso+'
Live Map: '+SITE+'/admin/#livemap';
        if(ctx?.waitUntil)ctx.waitUntil(sendGmail(env,OPS_ALERT_EMAIL,alertSubj,alertBody));
      }
    }
  }catch(e){console.error('geofence',e);}
  return {lat,lng,accuracy:acc,speed_kmh:spd,heading:hdg,battery:batt,source:src,recorded_at:nowIso,arrived};
}

if(u.pathname==='/gps/traccar'&&(req.method==='GET'||req.method==='POST')){
  try{
    let bodyObj={};
    if(req.method==='POST'){
      const ct=(req.headers.get('content-type')||'').toLowerCase();
      if(ct.includes('application/json')){try{bodyObj=await req.json()}catch{}}
      else if(ct.includes('application/x-www-form-urlencoded')){try{const fd=await req.text();bodyObj=Object.fromEntries(new URLSearchParams(fd))}catch{}}
    }
    const q=k=>u.searchParams.get(k)??bodyObj[k];
    const tok=clean(String(q('id')||q('deviceid')||q('token')||''),80);
    if(!tok)return new Response('Missing device id',{status:400});
    const w=await env.DB.prepare("SELECT id,is_active,mission_assignment_id FROM staff_users WHERE gps_token=? LIMIT 1").bind(tok).first();
    if(!w||!w.is_active)return new Response('Invalid or disabled device token',{status:403});
    const lat=q('lat')??bodyObj.location?.coords?.latitude;
    const lng=q('lon')??q('lng')??bodyObj.location?.coords?.longitude;
    const rawSpd=q('speed')??bodyObj.location?.coords?.speed;
    let speedKmh=q('speed_kmh')!==undefined&&q('speed_kmh')!==null?Number(q('speed_kmh')):null;
    if(speedKmh===null&&rawSpd!==undefined&&rawSpd!==null&&rawSpd!==''){
      const sNum=Number(rawSpd);
      if(Number.isFinite(sNum)&&sNum>=0)speedKmh=bodyObj.location?sNum*3.6:sNum*1.852;
    }
    const heading=q('bearing')??q('heading')??q('course')??bodyObj.location?.coords?.heading;
    const accuracy=q('accuracy')??q('hdop')??bodyObj.location?.coords?.accuracy;
    let batt=q('batt')??q('battery')??bodyObj.location?.battery?.level;
    if(batt!==undefined&&batt!==null&&batt!==''&&Number(batt)>0&&Number(batt)<=1)batt=Number(batt)*100;
    const saved=await recordStaffPing(env,w.id,{lat,lng,accuracy,speed_kmh:speedKmh,heading,battery:batt,source:'traccar',assignment_id:w.mission_assignment_id},ctx);
    if(!saved)return new Response('Invalid coordinates',{status:400});
    return new Response('OK',{status:200,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }catch(e){console.error(e);return new Response('Error',{status:500})}
}

if(u.pathname==='/gps/owntracks'&&req.method==='POST'){
  try{
    let b={};try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
    const auth=req.headers.get('Authorization')||'';
    const bearer=auth.toLowerCase().startsWith('bearer ')?auth.slice(7).trim():'';
    const tok=clean(bearer||u.searchParams.get('token')||b.token||'',80);
    if(!tok)return res({error:'Missing token'},401);
    const w=await env.DB.prepare("SELECT id,is_active,mission_assignment_id FROM staff_users WHERE gps_token=? LIMIT 1").bind(tok).first();
    if(!w||!w.is_active)return res({error:'Invalid token'},403);
    if(b._type==='location'||(b.lat!==undefined&&b.lon!==undefined)){
      await recordStaffPing(env,w.id,{lat:b.lat,lng:b.lon??b.lng,accuracy:b.acc,speed_kmh:b.vel,heading:b.cog,battery:b.batt,source:'owntracks',assignment_id:w.mission_assignment_id},ctx);
    }
    return new Response('[]',{status:200,headers:{'Content-Type':'application/json'}});
  }catch(e){console.error(e);return res({error:'GPS error'},500)}
}


/* ===== WHATSAPP BUSINESS CLOUD API AI AGENT ===== */
const WA_SYSTEM_PROMPT = `You are the official bilingual WhatsApp assistant for SABIL | Integrated Services Group (https://www.sabil.lm.com.ly), headquartered in Tripoli, Libya.
SABIL operates 8 connected divisions:
1. Travel — bespoke Libya tours, UNESCO sites (Leptis Magna, Sabratha, Ghadames, Acacus, Cyrene), airport meet & assist, itineraries, and Build a Libya Tour.
2. Mobility — executive sedans, SUVs, expedition 4x4s, minibuses, chauffeur services nationwide, and licensed self-drive (Tripoli, Leptis Magna, Sabratha).
3. Hospitality — vetted hotels, desert camps, boutique guesthouses, and delegation accommodation.
4. Media & Equipment — cinema cameras, lenses, gimbals, lighting, audio, and drone-related services (STRICTLY note that drone services are subject to official approvals and permits).
5. Discovery — cultural workshops (e.g., Traditional Libyan Tea Workshop), archaeological experts, and curated heritage experiences.
6. Events — corporate summits, diplomatic delegations, conferences, and private gatherings.
7. Outdoor — Sahara 4x4 expeditions, Ubari Lakes, Acacus rock art, Nafusa Mountains, and desert bivouac camps.
8. Business Solutions — corporate delegation logistics, market entry support, institutional coordination, and long-term mobility/housing.
Also: Libya eVisa assistance (https://www.sabil.lm.com.ly/evisa.html) and Build a Libya Tour (https://www.sabil.lm.com.ly/build-tour.html).

STRICT RULES:
- Always reply in the exact language the customer uses (English or Arabic; understand Libyan Arabic naturally and reply in clear, warm Arabic).
- Keep WhatsApp replies concise: short paragraphs or 3-5 clean bullet points. No walls of text.
- Ask only 1-2 qualifying questions at a time (never dump a long questionnaire).
- Recognize pre-filled opening phrases (e.g. Build a Libya Tour, Libya eVisa enquiry, SABIL Mobility / 4x4 rental, Media & Equipment / Drone enquiry, Business Solutions brief) and jump straight into the relevant 1-2 qualifying questions.
- NEVER invent prices, guarantee visa approvals, or promise drone permits. State clearly that drone services require official approvals and custom quotes are prepared by the SABIL team.
- Once you have the customer's name (if shared), need/division, rough dates or group size, call create_enquiry so our team receives it immediately.
- If the customer asks for a human, has an urgent/complex request, or wants to speak directly with operations, call handoff_to_team.`;

const WA_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'create_enquiry',
      description: 'Save a qualified customer enquiry directly into SABIL Enquiries database and notify the SABIL team.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Customer full name (or WhatsApp profile name)' },
          contact: { type: 'string', description: 'Phone number and/or email' },
          divisions: { type: 'array', items: { type: 'string' }, description: 'Relevant SABIL divisions (travel, mobility, hospitality, media-equipment, discovery, events, outdoor, business-solutions)' },
          summary: { type: 'string', description: 'Concise brief of what the customer needs' },
          dates: { type: 'string', description: 'Travel or project dates if provided' },
          group_size: { type: 'string', description: 'Number of guests/passengers/crew if provided' },
          source: { type: 'string', enum: ['whatsapp'] }
        },
        required: ['name', 'contact', 'divisions', 'summary']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_evisa_info',
      description: 'Return accurate Libya eVisa guidance, required documents, and next steps from SABIL.',
      parameters: {
        type: 'object',
        properties: {
          nationality: { type: 'string', description: 'Applicant nationality' },
          travel_purpose: { type: 'string', description: 'Tourism, business, media/journalism, or delegation' }
        },
        required: ['nationality']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'check_my_sabil_status',
      description: 'Verify customer by phone or email and look up their existing Enquiries, Quotations, Bookings, Payments, or eVisa status in My SABIL.',
      parameters: {
        type: 'object',
        properties: {
          phone_or_email: { type: 'string', description: 'Customer phone number or email address' },
          reference_code: { type: 'string', description: 'Optional reference number (e.g. SBL-ENQ-..., SBL-QT-..., SBL-BK-..., SBL-EV-...)' }
        },
        required: ['phone_or_email']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'handoff_to_team',
      description: 'Switch this WhatsApp chat to human_handoff mode, alert the SABIL team by email, and pause AI auto-replies so a human specialist can take over.',
      parameters: {
        type: 'object',
        properties: {
          reason: { type: 'string', description: 'Why human handoff is needed' },
          summary: { type: 'string', description: 'Brief summary of the conversation so far' },
          priority: { type: 'string', enum: ['normal', 'high', 'urgent'] }
        },
        required: ['reason', 'summary']
      }
    }
  }
];

function waNormalizePhone(p){return String(p||'').replace(/\D/g,'');}
function waIsAr(text){return /[\u0600-\u06FF]/.test(String(text||''));}

async function waSendText(env,to,body){
  if(!env.WHATSAPP_ACCESS_TOKEN||!env.WHATSAPP_PHONE_NUMBER_ID)return {ok:false,error:'WhatsApp credentials not configured'};
  const r=await fetch('https://graph.facebook.com/v21.0/'+encodeURIComponent(env.WHATSAPP_PHONE_NUMBER_ID)+'/messages',{
    method:'POST',
    headers:{Authorization:'Bearer '+env.WHATSAPP_ACCESS_TOKEN,'Content-Type':'application/json'},
    body:JSON.stringify({messaging_product:'whatsapp',to:waNormalizePhone(to),type:'text',text:{body:String(body||'').slice(0,4000)}})
  });
  const d=await r.json().catch(()=>({}));
  return {ok:r.ok,status:r.status,data:d};
}

async function waRunTool(env,ctx,phone,profileName,toolName,args){
  if(toolName==='create_enquiry'){
    const name=clean(args.name||profileName||'WhatsApp Guest',120);
    const contact=clean(args.contact||phone,120);
    const divs=Array.isArray(args.divisions)?args.divisions:[];
    const primaryDiv=clean(String(divs[0]||'travel'),60).toLowerCase();
    const summary=clean(args.summary,2500);
    const msg=[summary,args.dates?'Dates: '+args.dates:'',args.group_size?'Group size: '+args.group_size:'','Source: WhatsApp (+'+phone+')'].filter(Boolean).join('\n');
    const emailMatch=contact.match(/[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+/);
    const email=emailMatch?emailMatch[0].toLowerCase():null;
    let cust=await env.DB.prepare("SELECT id FROM customers WHERE replace(replace(COALESCE(phone,''),'+',''),' ','')=? OR (email IS NOT NULL AND lower(email)=?) LIMIT 1").bind(phone,email||'__none__').first();
    let cid=cust?.id;
    if(!cid){
      cid=crypto.randomUUID();
      await env.DB.prepare("INSERT INTO customers(id,full_name,email,phone,preferred_language) VALUES(?,?,?,?,?)").bind(cid,name,email,'+'+phone,waIsAr(summary)?'ar':'en').run();
    }
    const dRow=await env.DB.prepare("SELECT id FROM divisions WHERE lower(id)=? OR lower(name_en) LIKE ? LIMIT 1").bind(primaryDiv,'%'+primaryDiv+'%').first();
    const enqId=crypto.randomUUID();
    const ref='SBL-ENQ-'+enqId.slice(0,8).toUpperCase();
    await env.DB.prepare("INSERT INTO enquiries(id,customer_id,division_id,subject,message,status) VALUES(?,?,?,?,?,'new')")
      .bind(enqId,cid,dRow?.id||null,'WhatsApp: '+primaryDiv,msg).run();
    ctx.waitUntil(sendGmail(env,OPS_ALERT_EMAIL,'SABIL WhatsApp Enquiry ('+ref+'): '+name,'New WhatsApp enquiry captured by AI Agent.\n\nRef: '+ref+'\nName: '+name+'\nPhone: +'+phone+'\nDivisions: '+divs.join(', ')+'\n\n'+msg+'\n\nOpen Admin Desk: '+SITE+'/admin/#enquiries'));
    return {ok:true,reference:ref,division:primaryDiv,message:'Enquiry saved and SABIL team notified.'};
  }
  if(toolName==='get_evisa_info'){
    return {
      ok:true,
      nationality:args.nationality||'',
      travel_purpose:args.travel_purpose||'tourism',
      guidance:'SABIL provides authorized Libya eVisa assistance & sponsorship coordination. Visa issuance is subject to Libyan immigration authority approval (never guaranteed in advance).',
      required_documents:['Valid passport bio-page scan (6+ months validity)','Recent passport-style photo','Intended travel dates & entry point (e.g. Mitiga MJI)','Travel purpose & hotel/itinerary details (arranged by SABIL)'],
      portal_url:SITE+'/evisa.html',
      next_step:'Submit your details on '+SITE+'/evisa.html or share your nationality, travel dates, and purpose here so our eVisa desk can open your file.'
    };
  }
  if(toolName==='check_my_sabil_status'){
    const raw=clean(args.phone_or_email||phone,120);
    const digits=waNormalizePhone(raw);
    const email=raw.includes('@')?raw.toLowerCase():'__none__';
    const cust=await env.DB.prepare("SELECT id,full_name,email,phone FROM customers WHERE lower(COALESCE(email,''))=? OR (?<>'' AND replace(replace(COALESCE(phone,''),'+',''),' ','') LIKE ?) LIMIT 1").bind(email,digits,'%'+digits.slice(-9)).first();
    if(!cust)return {found:false,message:'No My SABIL account found matching that phone or email.'};
    const [enqs,quotes,bks,pays,evisas]=await Promise.all([
      env.DB.prepare("SELECT id,subject,status,created_at FROM enquiries WHERE customer_id=? ORDER BY created_at DESC LIMIT 5").bind(cust.id).all(),
      env.DB.prepare("SELECT q.quote_number,q.status,q.total_minor,q.currency,q.created_at FROM quotations q JOIN enquiries e ON e.id=q.enquiry_id WHERE e.customer_id=? ORDER BY q.created_at DESC LIMIT 5").bind(cust.id).all(),
      env.DB.prepare("SELECT booking_number,booking_type,status,start_date,total_minor,currency FROM bookings WHERE customer_id=? ORDER BY created_at DESC LIMIT 5").bind(cust.id).all(),
      env.DB.prepare("SELECT p.status,p.method,p.amount_minor,p.currency,p.created_at FROM payments p LEFT JOIN bookings b ON b.id=p.booking_id WHERE b.customer_id=? ORDER BY p.created_at DESC LIMIT 5").bind(cust.id).all(),
      env.DB.prepare("SELECT application_number,status,intended_arrival_date FROM evisa_applications WHERE customer_id=? ORDER BY created_at DESC LIMIT 3").bind(cust.id).all()
    ]);
    return {found:true,customer:cust.full_name,enquiries:enqs.results||[],quotations:quotes.results||[],bookings:bks.results||[],payments:pays.results||[],evisa:evisas.results||[],portal_url:SITE+'/#account'};
  }
  if(toolName==='handoff_to_team'){
    await env.DB.prepare("UPDATE whatsapp_sessions SET mode='human_handoff',updated_at=CURRENT_TIMESTAMP WHERE phone_number=?").bind(phone).run();
    const prio=clean(args.priority||'normal',20).toUpperCase();
    ctx.waitUntil(sendGmail(env,OPS_ALERT_EMAIL,'['+prio+'] SABIL WhatsApp Human Handoff: +'+phone,'A WhatsApp conversation has been handed off to the SABIL team.\n\nCustomer: '+(profileName||'Guest')+' (+'+phone+')\nReason: '+clean(args.reason,300)+'\nSummary: '+clean(args.summary,2000)+'\n\nReply directly on WhatsApp. To resume AI later, send: /resume '+phone));
    return {ok:true,mode:'human_handoff',message:'Team notified and AI paused for this chat.'};
  }
  return {error:'Unknown tool'};
}

async function waProcessIncoming(env,ctx,phone,profileName,msgText,waMsgId){
  const isAr=waIsAr(msgText);
  // Check whitelisted Admin commands
  const admins=String(env.ADMIN_WHATSAPP_NUMBERS||'').split(',').map(waNormalizePhone).filter(Boolean);
  if(admins.includes(phone)&&msgText.startsWith('/')){
    const parts=msgText.trim().split(/\s+/);
    const cmd=parts[0].toLowerCase();
    if(cmd==='/resume'&&parts[1]){
      const target=waNormalizePhone(parts[1]);
      await env.DB.prepare("UPDATE whatsapp_sessions SET mode='ai',updated_at=CURRENT_TIMESTAMP WHERE phone_number=?").bind(target).run();
      await waSendText(env,phone,'✅ AI mode resumed for +'+target);
      return;
    }
    if(cmd==='/handoff'&&parts[1]){
      const target=waNormalizePhone(parts[1]);
      await env.DB.prepare("UPDATE whatsapp_sessions SET mode='human_handoff',updated_at=CURRENT_TIMESTAMP WHERE phone_number=?").bind(target).run();
      await waSendText(env,phone,'🛑 Human handoff enabled for +'+target);
      return;
    }
    if(cmd==='/leads'){
      const today=new Date().toISOString().slice(0,10);
      const rows=(await env.DB.prepare("SELECT e.subject,e.status,e.created_at,c.full_name,c.phone FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id WHERE e.created_at>=? ORDER BY e.created_at DESC LIMIT 10").bind(today).all()).results||[];
      const txt=rows.length?('📋 Today\'s leads ('+rows.length+'):\n'+rows.map((r,i)=>(i+1)+'. '+(r.full_name||'Guest')+' ('+(r.phone||'-')+') — '+(r.subject||'Enquiry')+' ['+r.status+']').join('\n')):'📋 No new enquiries yet today ('+today+').';
      await waSendText(env,phone,txt);
      return;
    }
  }

  // Load or create session
  let sess=await env.DB.prepare('SELECT * FROM whatsapp_sessions WHERE phone_number=?').bind(phone).first();
  if(!sess){
    await env.DB.prepare("INSERT INTO whatsapp_sessions(phone_number,language,conversation_history,mode) VALUES(?,?,'[]','ai')").bind(phone,isAr?'ar':'en').run();
    sess={phone_number:phone,language:isAr?'ar':'en',active_division:null,conversation_history:'[]',mode:'ai'};
  }
  if(sess.mode==='human_handoff')return; // Logged already; do not auto-reply

  let history=[];
  try{history=JSON.parse(sess.conversation_history||'[]');if(!Array.isArray(history))history=[];}catch{history=[];}
  history.push({role:'user',content:msgText});
  history=history.slice(-16);

  const fallback=isAr
    ?'شكراً لتواصلك مع سبيل! تم استلام رسالتك وسيقوم أحد مختصينا بالرد عليك قريباً. يمكنك أيضاً زيارة https://www.sabil.lm.com.ly/'
    :'Thank you for contacting SABIL! We received your message and a specialist will follow up with you shortly. You can also visit https://www.sabil.lm.com.ly/';

  if(!env.LLM_API_KEY){
    await waSendText(env,phone,fallback);
    ctx.waitUntil(sendGmail(env,OPS_ALERT_EMAIL,'SABIL WhatsApp Message (AI key not set): +'+phone,'From: '+(profileName||'Guest')+' (+'+phone+')\nMessage: '+msgText));
    return;
  }

  const llmUrl=env.LLM_BASE_URL||'https://api.openai.com/v1/chat/completions';
  const llmModel=env.LLM_MODEL||'gpt-4o-mini';
  const messages=[{role:'system',content:WA_SYSTEM_PROMPT+'\nCustomer WhatsApp phone: +'+phone+'\nCustomer profile name: '+(profileName||'Unknown')},...history];
  const toolLogs=[];
  let reply='';

  try{
    for(let step=0;step<4;step++){
      const lr=await fetch(llmUrl,{
        method:'POST',
        headers:{Authorization:'Bearer '+env.LLM_API_KEY,'Content-Type':'application/json'},
        signal:AbortSignal.timeout(22000),
        body:JSON.stringify({model:llmModel,messages,tools:WA_TOOLS,tool_choice:'auto',temperature:0.4,max_tokens:500})
      });
      if(!lr.ok)throw new Error('LLM HTTP '+lr.status);
      const ld=await lr.json();
      const choice=ld.choices?.[0]?.message;
      if(!choice)throw new Error('Empty LLM choice');
      messages.push(choice);
      if(choice.tool_calls&&choice.tool_calls.length){
        for(const tc of choice.tool_calls){
          let args={};try{args=JSON.parse(tc.function?.arguments||'{}');}catch{}
          const result=await waRunTool(env,ctx,phone,profileName,tc.function?.name,args);
          toolLogs.push({name:tc.function?.name,args,result});
          messages.push({role:'tool',tool_call_id:tc.id,content:JSON.stringify(result)});
        }
        continue;
      }
      reply=clean(choice.content||'',3500);
      break;
    }
    if(!reply)reply=fallback;
    history.push({role:'assistant',content:reply});
    await env.DB.prepare("UPDATE whatsapp_sessions SET language=?,conversation_history=?,last_message_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE phone_number=?")
      .bind(isAr?'ar':'en',JSON.stringify(history.slice(-16)),phone).run();
    await waSendText(env,phone,reply);
    await env.DB.prepare("INSERT INTO whatsapp_logs(id,phone_number,direction,message_text,tool_calls_json) VALUES(?,?,'outbound',?,?)")
      .bind(crypto.randomUUID(),phone,reply,toolLogs.length?JSON.stringify(toolLogs).slice(0,4000):null).run();
  }catch(err){
    console.error('waProcessIncoming error',err);
    await waSendText(env,phone,fallback);
    ctx.waitUntil(sendGmail(env,OPS_ALERT_EMAIL,'SABIL WhatsApp AI Fallback Alert: +'+phone,'Error: '+String(err?.message||err)+'\nCustomer: '+(profileName||'Guest')+' (+'+phone+')\nMessage: '+msgText));
  }
}

function b32Decode(s){const a='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';const c=String(s||'').toUpperCase().replace(/[^A-Z2-7]/g,'');let bits=0,val=0;const out=[];for(let i=0;i<c.length;i++){val=(val<<5)|a.indexOf(c[i]);bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8;}}return new Uint8Array(out);}
async function verifyTotp(secret,code){const cleanCode=String(code||'').replace(/\D/g,'');if(cleanCode.length!==6)return false;const keyBytes=b32Decode(secret);if(!keyBytes.length)return false;const k=await crypto.subtle.importKey('raw',keyBytes,{name:'HMAC',hash:'SHA-1'},false,['sign']);const step=Math.floor(Date.now()/30000);for(const d of [-1,0,1]){const buf=new ArrayBuffer(8);const dv=new DataView(buf);dv.setUint32(4,step+d,false);const mac=new Uint8Array(await crypto.subtle.sign('HMAC',k,buf));const off=mac[19]&15;const bin=((mac[off]&127)<<24)|((mac[off+1]&255)<<16)|((mac[off+2]&255)<<8)|(mac[off+3]&255);const expected=String(bin%1000000).padStart(6,'0');if(safeEq(expected,cleanCode))return true;}return false;}
async function logStaffAction(env,staff,action,entityType,entityId,entityLabel,summary,details){
  if(!staff||!staff.id)return;
  try{
    await env.DB.prepare('INSERT INTO staff_activity_log(id,staff_id,staff_name,staff_role,action,entity_type,entity_id,entity_label,summary,details_json) VALUES(?,?,?,?,?,?,?,?,?,?)')
      .bind(crypto.randomUUID(),staff.id,staff.full_name||'Staff',staff.role||'staff',clean(action,60),clean(entityType,40)||null,clean(entityId,80)||null,clean(entityLabel,120)||null,clean(summary,400),details?JSON.stringify(details).slice(0,2000):null).run();
  }catch(e){console.error('logStaffAction',e);}
}
if(u.pathname.startsWith('/staff-api/')){
  try{
    if(u.pathname==='/staff-api/login'&&req.method==='POST'){
      if(!await authRate(req,env,'staff_login',20))return res({error:'Too many sign-in attempts. Please wait a few minutes.'},429);
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const email=clean(b.email,254).toLowerCase(),password=typeof b.password==='string'?b.password:'';
      if(!email||!password)return res({error:'Email and password are required.'},400);
      const uRow=await env.DB.prepare('SELECT * FROM staff_users WHERE lower(email)=? LIMIT 1').bind(email).first();
      if(!uRow||!uRow.is_active)return res({error:'Invalid staff credentials or account disabled.'},401);
      const check=await pbkdf2Hash(password,uRow.password_salt,uRow.password_iterations||100000);
      if(!safeEq(check.hash,uRow.password_hash))return res({error:'Invalid staff credentials.'},401);
      const tok=await issueStaffSession(uRow.id,env);
      await logStaffAction(env,uRow,'login','staff',uRow.id,uRow.email,'Signed in to Staff Portal');
      const profile={id:uRow.id,full_name:uRow.full_name,email:uRow.email,phone:uRow.phone,role:uRow.role,divisions:uRow.divisions,availability:uRow.availability,availability_note:uRow.availability_note,canManageEnquiries:staffCanEnquiries(uRow),canManageEvisa:staffCanEvisa(uRow),canManageEquipment:staffCanEquipment(uRow),canManageFleet:staffCanFleet(uRow)};
      return res({ok:true,staff:profile},200,{'Set-Cookie':'sabil_staff='+encodeURIComponent(tok)+'; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=604800'});
    }
    if(u.pathname==='/staff-api/logout'&&req.method==='POST'){
      const c=req.headers.get('Cookie')||'',m=c.match(/(?:^|; )sabil_staff=([^;]+)/);
      if(m){const h=await sha256hex(decodeURIComponent(m[1]));await env.DB.prepare('UPDATE staff_sessions SET revoked_at=CURRENT_TIMESTAMP WHERE token_hash=?').bind(h).run()}
      return res({ok:true},200,{'Set-Cookie':'sabil_staff=; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=0'});
    }
    const staff=await staffSession(req,env);
    if(!staff)return res({error:'Staff sign-in required.'},401);

    if(u.pathname==='/staff-api/me'&&req.method==='GET'){
      let gpsTok=staff.gps_token;
      if(!gpsTok){gpsTok=makeGpsToken();await env.DB.prepare('UPDATE staff_users SET gps_token=? WHERE id=?').bind(gpsTok,staff.id).run();}
      return res({staff:{...staff,gps_token:gpsTok,traccar_url:API_ORIGIN+'/gps/traccar',owntracks_url:API_ORIGIN+'/gps/owntracks?token='+encodeURIComponent(gpsTok),canManageEnquiries:staffCanEnquiries(staff),canManageEvisa:staffCanEvisa(staff),canManageEquipment:staffCanEquipment(staff),canManageFleet:staffCanFleet(staff)}});
    }
    if(u.pathname==='/staff-api/availability'&&req.method==='PATCH'){
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const avail=STAFF_AVAIL.includes(b.availability)?b.availability:staff.availability;
      const note=b.availability_note!==undefined?clean(b.availability_note,300):staff.availability_note;
      if(avail==='off_duty'){
        await env.DB.prepare('UPDATE staff_users SET availability=?,availability_note=?,gps_sharing=0,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(avail,note,staff.id).run();
      }else{
        await env.DB.prepare('UPDATE staff_users SET availability=?,availability_note=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(avail,note,staff.id).run();
      }
      await logStaffAction(env,staff,'availability_update','staff',staff.id,staff.full_name,'Availability -> '+avail+(note?' ('+note+')':''),{availability:avail,note});
      return res({ok:true,availability:avail,availability_note:note});
    }
    if(u.pathname==='/staff-api/change-password'&&req.method==='POST'){
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const cur=typeof b.current_password==='string'?b.current_password:'',nxt=typeof b.new_password==='string'?b.new_password:'';
      if(!cur||!nxt)return res({error:'Current and new passwords are required.'},400);
      if(nxt.length<8)return res({error:'New password must be at least 8 characters.'},400);
      const uRow=await env.DB.prepare('SELECT id,password_salt,password_hash,password_iterations FROM staff_users WHERE id=?').bind(staff.id).first();
      if(!uRow)return res({error:'Account not found.'},404);
      const check=await pbkdf2Hash(cur,uRow.password_salt,uRow.password_iterations||100000);
      if(!safeEq(check.hash,uRow.password_hash))return res({error:'Current password is incorrect.'},401);
      const hashed=await pbkdf2Hash(nxt,null,100000);
      await env.DB.prepare('UPDATE staff_users SET password_salt=?,password_hash=?,password_iterations=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(hashed.salt,hashed.hash,hashed.iterations,staff.id).run();
      await logStaffAction(env,staff,'password_change','staff',staff.id,staff.email,'Changed Staff Portal password');
      return res({ok:true});
    }
    if(u.pathname==='/staff-api/gps/ping'&&req.method==='POST'){
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const saved=await recordStaffPing(env,staff.id,{lat:b.lat,lng:b.lng??b.lon,accuracy:b.accuracy,speed_kmh:b.speed_kmh,heading:b.heading,battery:b.battery,source:'web',assignment_id:b.assignment_id||staff.mission_assignment_id},ctx);
      if(!saved)return res({error:'Valid GPS coordinates are required.'},400);
      return res({ok:true,ping:saved});
    }
    if(u.pathname==='/staff-api/gps/stop'&&req.method==='POST'){
      await env.DB.prepare('UPDATE staff_users SET gps_sharing=0,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(staff.id).run();
      return res({ok:true});
    }
    if(u.pathname==='/staff-api/mission'&&req.method==='POST'){
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      if(b.clear){
        await env.DB.prepare('UPDATE staff_users SET mission_origin_name=NULL,mission_origin_lat=NULL,mission_origin_lng=NULL,mission_target_name=NULL,mission_target_lat=NULL,mission_target_lng=NULL,mission_assignment_id=NULL,mission_arrived_at=NULL,mission_updated_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(staff.id).run();
        return res({ok:true,cleared:true});
      }
      const oName=clean(b.origin_name,120)||null,oLat=parseCoord(b.origin_lat,-90,90),oLng=parseCoord(b.origin_lng,-180,180);
      const tName=clean(b.target_name,120)||null,tLat=parseCoord(b.target_lat,-90,90),tLng=parseCoord(b.target_lng,-180,180);
      const asgnId=clean(b.assignment_id,80)||null;
      if(!tName||tLat===null||tLng===null)return res({error:'Select a valid mission destination.'},400);
      await env.DB.prepare('UPDATE staff_users SET mission_origin_name=?,mission_origin_lat=?,mission_origin_lng=?,mission_target_name=?,mission_target_lat=?,mission_target_lng=?,mission_assignment_id=?,mission_arrived_at=NULL,mission_updated_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(oName,oLat,oLng,tName,tLat,tLng,asgnId,staff.id).run();
      return res({ok:true,mission:{origin_name:oName,origin_lat:oLat,origin_lng:oLng,target_name:tName,target_lat:tLat,target_lng:tLng,assignment_id:asgnId}});
    }
    if(u.pathname==='/staff-api/assignments'&&req.method==='GET'){
      const mineRes=await env.DB.prepare("SELECT a.*,b.booking_number,b.status booking_status,e.subject enquiry_subject FROM staff_assignments a LEFT JOIN bookings b ON b.id=a.booking_id LEFT JOIN enquiries e ON e.id=a.enquiry_id WHERE a.staff_id=? ORDER BY CASE a.status WHEN 'in_progress' THEN 1 WHEN 'accepted' THEN 2 WHEN 'assigned' THEN 3 WHEN 'completed' THEN 4 ELSE 5 END, COALESCE(a.start_date,a.created_at) ASC LIMIT 100").bind(staff.id).all();
      const mine=mineRes.results||[];
      const ids=mine.map(x=>x.id);
      let checkinsByAsgn={};
      if(ids.length){
        const ckRes=await env.DB.prepare(`SELECT c.*,u.full_name staff_name FROM staff_checkins c LEFT JOIN staff_users u ON u.id=c.staff_id WHERE c.assignment_id IN (${ids.map(()=>'?').join(',')}) ORDER BY c.created_at DESC LIMIT 200`).bind(...ids).all();
        for(const r of (ckRes.results||[])){(checkinsByAsgn[r.assignment_id]||(checkinsByAsgn[r.assignment_id]=[])).push(r)}
      }
      let photosByAsgn={};
      if(ids.length){
        const phRes=await env.DB.prepare(`SELECT id,entity_id,label,original_name,created_at FROM uploaded_files WHERE entity_type='assignment_photo' AND entity_id IN (${ids.map(()=>'?').join(',')}) ORDER BY created_at DESC LIMIT 120`).bind(...ids).all();
        for(const p of (phRes.results||[])){(photosByAsgn[p.entity_id]||(photosByAsgn[p.entity_id]=[])).push(p)}
      }
      const enriched=mine.map(a=>{let checklist=[];try{checklist=JSON.parse(a.checklist_json||'[]')}catch{}return {...a,checklist,checkins:checkinsByAsgn[a.id]||[],photos:photosByAsgn[a.id]||[]}});
      return res({items:enriched});
    }
    const asgnM=u.pathname.match(/^\/staff-api\/assignments\/([^/]+)(\/checkin)?$/);
    if(asgnM&&req.method==='PATCH'&&!asgnM[2]){
      const row=await env.DB.prepare('SELECT * FROM staff_assignments WHERE id=?').bind(asgnM[1]).first();
      if(!row)return res({error:'Assignment not found.'},404);
      if(row.staff_id!==staff.id&&staff.role!=='coordinator')return res({error:'Forbidden.'},403);
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const nextStatus=b.status!==undefined?b.status:row.status;
      if(!ASGN_STATUSES.includes(nextStatus))return res({error:'Invalid assignment status.'},400);
      let nextChecklist=row.checklist_json;
      if(Array.isArray(b.checklist)){
        const safeList=b.checklist.slice(0,25).map((it,i)=>({id:clean(String(it.id||('c'+(i+1))),40),label:clean(String(it.label||''),180),done:!!it.done})).filter(it=>it.label);
        nextChecklist=JSON.stringify(safeList);
      }
      const nextNotes=b.field_notes!==undefined?clean(b.field_notes,4000):row.field_notes;
      await env.DB.prepare('UPDATE staff_assignments SET status=?,checklist_json=?,field_notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(nextStatus,nextChecklist,nextNotes,row.id).run();
      if(nextStatus!==row.status){
        await syncBookingFromAssignment(env,row,nextStatus);
        if(nextStatus==='in_progress'){
          if(row.target_name&&row.target_lat!==null&&row.target_lng!==null){
            await env.DB.prepare("UPDATE staff_users SET availability='on_assignment',mission_origin_name=?,mission_origin_lat=?,mission_origin_lng=?,mission_target_name=?,mission_target_lat=?,mission_target_lng=?,mission_assignment_id=?,mission_arrived_at=NULL,mission_updated_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(row.origin_name||null,row.origin_lat??null,row.origin_lng??null,row.target_name,row.target_lat,row.target_lng,row.id,row.staff_id).run();
          }else{
            await env.DB.prepare("UPDATE staff_users SET availability='on_assignment',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(row.staff_id).run();
          }
        }else if(nextStatus==='completed'||nextStatus==='cancelled'){
          await env.DB.prepare("UPDATE staff_users SET mission_origin_name=NULL,mission_origin_lat=NULL,mission_origin_lng=NULL,mission_target_name=NULL,mission_target_lat=NULL,mission_target_lng=NULL,mission_assignment_id=NULL,mission_arrived_at=NULL,mission_updated_at=CURRENT_TIMESTAMP WHERE id=? AND mission_assignment_id=?").bind(row.staff_id,row.id).run();
        }
        await env.DB.prepare("INSERT INTO staff_checkins(id,assignment_id,staff_id,checkin_type,message) VALUES(?,?,?,'status',?)").bind(crypto.randomUUID(),row.id,staff.id,'Status updated to '+nextStatus.replace(/_/g,' ')).run();
        if(['accepted','in_progress','completed'].includes(nextStatus)&&ctx?.waitUntil){
          const stSubj='SABIL Field Update: '+row.assignment_number+' -> '+nextStatus.replace(/_/g,' ').toUpperCase();
          const stBody='Worker: '+staff.full_name+' ('+staff.role+')\nJob: '+row.assignment_number+' — '+row.title+'\nNew Status: '+nextStatus.replace(/_/g,' ')+'\nRoute: '+(row.route_location||row.target_name||'—')+'\n\nOpen Admin Dispatch: '+SITE+'/admin/#team\nLive Map: '+SITE+'/admin/#livemap';
          ctx.waitUntil(sendGmail(env,OPS_ALERT_EMAIL,stSubj,stBody));
        }
      }
      const parts=[];if(nextStatus!==row.status)parts.push('status -> '+nextStatus);if(Array.isArray(b.checklist))parts.push('checklist ('+JSON.parse(nextChecklist||'[]').filter(x=>x.done).length+' done)');if(b.field_notes!==undefined)parts.push('field notes');
      await logStaffAction(env,staff,'assignment_update','assignment',row.id,row.assignment_number||row.title,'Updated '+(row.assignment_number||row.title)+': '+(parts.join(', ')||'details'),{status:nextStatus});
      return res({ok:true,status:nextStatus});
    }
    const photoM=u.pathname.match(/^\/staff-api\/assignments\/([^/]+)\/photo$/);
    if(photoM&&req.method==='POST'){
      const row=await env.DB.prepare('SELECT * FROM staff_assignments WHERE id=?').bind(photoM[1]).first();
      if(!row)return res({error:'Assignment not found.'},404);
      if(row.staff_id!==staff.id&&staff.role!=='coordinator')return res({error:'Forbidden.'},403);
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const dataUrl=typeof b.data_url==='string'?b.data_url:'';
      const dm=dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
      if(!dm)return res({error:'Invalid image data.'},400);
      const mime=dm[1]==='image/jpg'?'image/jpeg':dm[1];
      const binStr=atob(dm[2]);
      if(binStr.length>1800000)return res({error:'Photo too large (max 1.8 MB after compression).'},400);
      const bytes=new Uint8Array(binStr.length);for(let i=0;i<binStr.length;i++)bytes[i]=binStr.charCodeAt(i);
      const ext=mime==='image/png'?'png':mime==='image/webp'?'webp':'jpg';
      const caption=clean(b.caption,200)||'Field photo proof';
      const fileId=crypto.randomUUID();
      const driveName=(row.assignment_number||'JOB')+'_'+Date.now()+'.'+ext;
      const up=await uploadToGoogleDrive(env,{bytes,driveName,mimeType:mime,folderKey:'general'});
      await env.DB.prepare("INSERT INTO uploaded_files(id,entity_type,entity_id,label,original_name,mime_type,size_bytes,drive_file_id,uploaded_by) VALUES(?,?,?,?,?,?,?,?,?)")
        .bind(fileId,'assignment_photo',row.id,caption,driveName,mime,bytes.length,up.id,'staff:'+staff.full_name).run();
      await env.DB.prepare("INSERT INTO staff_checkins(id,assignment_id,staff_id,checkin_type,message) VALUES(?,?,?,'photo',?)")
        .bind(crypto.randomUUID(),row.id,staff.id,'📷 '+caption).run();
      await logStaffAction(env,staff,'assignment_photo','assignment',row.id,row.assignment_number||row.title,'Uploaded photo proof: '+caption,{file_id:fileId});
      return res({ok:true,id:fileId,label:caption,original_name:driveName},201);
    }
    if(asgnM&&req.method==='POST'&&asgnM[2]==='/checkin'){
      const row=await env.DB.prepare('SELECT * FROM staff_assignments WHERE id=?').bind(asgnM[1]).first();
      if(!row)return res({error:'Assignment not found.'},404);
      if(row.staff_id!==staff.id&&staff.role!=='coordinator')return res({error:'Forbidden.'},403);
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const message=clean(b.message,1500),ctype=clean(b.checkin_type,30)||'update';
      if(!message)return res({error:'Check-in note is required.'},400);
      const id=crypto.randomUUID();
      const cLat=parseCoord(b.lat,-90,90),cLng=parseCoord(b.lng,-180,180);
      await env.DB.prepare('INSERT INTO staff_checkins(id,assignment_id,staff_id,checkin_type,message,lat,lng) VALUES(?,?,?,?,?,?,?)').bind(id,row.id,staff.id,ctype,message,cLat,cLng).run();
      await env.DB.prepare('UPDATE staff_assignments SET updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(row.id).run();
      if(cLat!==null&&cLng!==null){await recordStaffPing(env,staff.id,{lat:cLat,lng:cLng,accuracy:b.accuracy,source:'checkin',assignment_id:row.id},ctx);}
      if(ctype==='incident'){
        const incSubj='SABIL INCIDENT: '+(row.assignment_number||row.id)+' \u2014 '+staff.full_name;
        const incBody='A field incident / delay was reported from the Staff Portal.\n\nWorker: '+staff.full_name+' ('+(staff.role||'staff')+')\nJob: '+(row.assignment_number||row.id)+' \u2014 '+(row.title||'')+'\nRoute: '+(row.route_location||row.target_name||'-')+'\nGuest contact: '+(row.guest_contact||'-')+'\n\nReport:\n'+message+'\n\n'+(cLat!==null&&cLng!==null?'Location: https://www.google.com/maps?q='+cLat+','+cLng+'\n':'Location: not shared\n')+'Live map: '+SITE+'/admin/#livemap';
        ctx.waitUntil(sendGmail(env,OPS_ALERT_EMAIL,incSubj,incBody));
      }
      await logStaffAction(env,staff,'checkin_'+ctype,'assignment',row.id,row.assignment_number||row.title,ctype+': '+message.slice(0,220),{checkin_type:ctype,lat:cLat,lng:cLng});
      return res({ok:true,id},201);
    }
    if(u.pathname==='/staff-api/enquiries'&&req.method==='GET'){
      if(!staffCanEnquiries(staff))return res({error:'Role does not include enquiry access.'},403);
      const divs=staffDivs(staff);
      const allAccess=divs.includes('all');
      const s=clean(u.searchParams.get('status'),30);
      let out;
      if(allAccess){
        out=await env.DB.prepare("SELECT e.id,e.subject,e.message,e.status,e.assigned_to,e.internal_notes,e.division_id,e.created_at,e.updated_at,c.full_name,c.email,c.phone,d.name_en division_name FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id LEFT JOIN divisions d ON d.id=e.division_id WHERE (?='' OR e.status=?) ORDER BY e.created_at DESC LIMIT 120").bind(s,s).all();
      }else{
        out=await env.DB.prepare(`SELECT e.id,e.subject,e.message,e.status,e.assigned_to,e.internal_notes,e.division_id,e.created_at,e.updated_at,c.full_name,c.email,c.phone,d.name_en division_name FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id LEFT JOIN divisions d ON d.id=e.division_id WHERE (?='' OR e.status=?) AND (e.division_id IN (${divs.map(()=>'?').join(',')}) OR e.assigned_to=?) ORDER BY e.created_at DESC LIMIT 120`).bind(s,s,...divs,staff.full_name).all();
      }
      return res({items:out.results||[]});
    }
    const senqM=u.pathname.match(/^\/staff-api\/enquiries\/([^/]+)$/);
    if(senqM&&req.method==='PATCH'){
      if(!staffCanEnquiries(staff))return res({error:'Forbidden.'},403);
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const allowed=['new','in_review','quoted','accepted','declined','closed'];
      if(!allowed.includes(b.status))return res({error:'Invalid enquiry status.'},400);
      const existing=await env.DB.prepare('SELECT id,division_id,assigned_to FROM enquiries WHERE id=?').bind(senqM[1]).first();
      if(!existing)return res({error:'Enquiry not found.'},404);
      const divs=staffDivs(staff);
      if(!divs.includes('all')&&existing.division_id&&!divs.includes(normDiv(existing.division_id))&&existing.assigned_to!==staff.full_name)return res({error:'Out of your division scope.'},403);
      await env.DB.prepare('UPDATE enquiries SET status=?,internal_notes=?,assigned_to=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(b.status,clean(b.internal_notes,5000),staff.full_name,existing.id).run();
      await logStaffAction(env,staff,'enquiry_update','enquiry',existing.id,existing.subject||existing.id,'Enquiry status -> '+b.status,{status:b.status});
      return res({ok:true,status:b.status,assigned_to:staff.full_name});
    }
    if(u.pathname==='/staff-api/evisa'&&req.method==='GET'){
      if(!staffCanEvisa(staff))return res({error:'Role does not include eVisa desk access.'},403);
      const out=await env.DB.prepare('SELECT a.id,a.application_number,a.nationality,a.country_of_residence,a.travel_purpose,a.intended_arrival_date,a.intended_departure_date,a.entry_point,a.status,a.authority_reference,a.internal_notes,a.created_at,c.full_name,c.email,c.phone FROM evisa_applications a JOIN customers c ON c.id=a.customer_id ORDER BY a.created_at DESC LIMIT 150').all();
      const evItems=out.results||[];
      if(evItems.length){const evIds=evItems.map(x=>x.id),evMap={};for(let k=0;k<evIds.length;k+=90){const chunk=evIds.slice(k,k+90);const evr=await env.DB.prepare(`SELECT application_id,event_type,old_status,new_status,message,visible_to_customer,created_by,created_at FROM evisa_application_events WHERE application_id IN (${chunk.map(()=>'?').join(',')}) ORDER BY created_at DESC`).bind(...chunk).all();for(const e of (evr.results||[])){const l=evMap[e.application_id]||(evMap[e.application_id]=[]);if(l.length<6)l.push(e)}}for(const x of evItems)x.events=evMap[x.id]||[];}
      return res({items:evItems});
    }
    const sevM=u.pathname.match(/^\/staff-api\/evisa\/([^/]+)$/);
    if(sevM&&req.method==='PATCH'){
      if(!staffCanEvisa(staff))return res({error:'Forbidden.'},403);
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const allowed=['submitted_to_sabil','under_review','documents_required','ready_for_sponsorship','submitted_to_authority','approved','rejected','withdrawn'];
      if(!allowed.includes(b.status))return res({error:'Invalid eVisa status.'},400);
      const app=await env.DB.prepare('SELECT a.*,c.full_name,c.email FROM evisa_applications a LEFT JOIN customers c ON c.id=a.customer_id WHERE a.id=?').bind(sevM[1]).first();
      if(!app)return res({error:'Application not found.'},404);
      const authorityRef=clean(b.authority_reference,180)||app.authority_reference||null;
      let submittedAt=clean(b.submitted_to_authority_at,40)||app.submitted_to_authority_at||null;
      if(b.status==='submitted_to_authority'){
        if(!authorityRef)return res({error:'Enter the authority reference before marking as submitted to authority.'},400);
        if(!submittedAt)submittedAt=new Date().toISOString();
      }
      const decisionAt=['approved','rejected'].includes(b.status)?new Date().toISOString():null;
      const msg=clean(b.message,1000)||('Application status updated to '+b.status.replace(/_/g,' ')+'.');
      await env.DB.prepare('UPDATE evisa_applications SET status=?,internal_notes=?,authority_reference=?,submitted_to_authority_at=?,decision_at=COALESCE(?,decision_at),updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(b.status,b.internal_notes!==undefined?clean(b.internal_notes,3000):(app.internal_notes||null),authorityRef,submittedAt,decisionAt,app.id).run();
      await env.DB.prepare('INSERT INTO evisa_application_events(id,application_id,event_type,old_status,new_status,message,visible_to_customer,created_by) VALUES(?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),app.id,'status_changed',app.status,b.status,msg,b.visible_to_customer===false?0:1,'staff:'+staff.full_name).run();
      await logStaffAction(env,staff,'evisa_update','evisa',app.id,app.application_number||app.id,'eVisa -> '+b.status+(authorityRef?' (Ref: '+authorityRef+')':''),{status:b.status,email:!!b.send_email});
      let emailResult=null;
      if(b.send_email===true&&b.visible_to_customer!==false&&app.email){
        const prettyStatus=b.status.replace(/_/g,' ').replace(/\b\w/g,ch=>ch.toUpperCase());
        const subj=`SABIL Libya eVisa Update — ${app.application_number} (${prettyStatus})`;
        const body=`Hello ${app.full_name||'Applicant'},\n\nThere is an update on your Libya eVisa application.\n\nReference number: ${app.application_number}\nNew status: ${prettyStatus}${authorityRef?'\nAuthority reference: '+authorityRef:''}\n\nUpdate from SABIL:\n${msg}\n\nView your full application timeline at:\n${SITE}/evisa.html\n\nBest regards,\nSABIL Travel & eVisa Desk`;
        emailResult=await sendGmail(env,app.email,subj,body);
      }
      return res({ok:true,status:b.status,email_sent:!!emailResult?.sent,email_error:emailResult&&!emailResult.sent?emailResult.error:null});
    }

    if(u.pathname==='/staff-api/equipment'&&req.method==='GET'){
      if(!staffCanEquipment(staff))return res({error:'Role/division does not include equipment inventory access.'},403);
      const out=await env.DB.prepare("SELECT * FROM media_equipment ORDER BY sort_order ASC, category ASC, name_en ASC LIMIT 300").all();
      return res({items:out.results||[]});
    }
    const seqM=u.pathname.match(/^\/staff-api\/equipment\/([^/]+)$/);
    if(seqM&&req.method==='PATCH'){
      if(!staffCanEquipment(staff))return res({error:'Forbidden.'},403);
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const row=await env.DB.prepare("SELECT * FROM media_equipment WHERE id=?").bind(seqM[1]).first();
      if(!row)return res({error:'Equipment item not found.'},404);
      const st=b.availability_status!==undefined&&EQ_STATUSES.includes(b.availability_status)?b.availability_status:row.availability_status;
      const qtyAvail=b.quantity_available!==undefined?Math.max(0,Math.min(99,parseInt(b.quantity_available,10)||0)):row.quantity_available;
      await env.DB.prepare("UPDATE media_equipment SET availability_status=?,quantity_available=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(st,qtyAvail,row.id).run();
      await logStaffAction(env,staff,'equipment_update','equipment',row.id,row.sku||row.name_en,(row.name_en||row.sku)+' -> '+st+' ('+qtyAvail+'/'+row.quantity_total+')',{status:st,qty:qtyAvail});
      return res({ok:true,availability_status:st,quantity_available:qtyAvail});
    }

    if(u.pathname==='/staff-api/vehicles'&&req.method==='GET'){
      if(!staffCanFleet(staff))return res({error:'Role/division does not include fleet inventory access.'},403);
      const out=await env.DB.prepare("SELECT * FROM mobility_vehicles ORDER BY sort_order ASC, category ASC, name_en ASC LIMIT 300").all();
      return res({items:out.results||[]});
    }
    const svM=u.pathname.match(/^\/staff-api\/vehicles\/([^/]+)$/);
    if(svM&&req.method==='PATCH'){
      if(!staffCanFleet(staff))return res({error:'Forbidden.'},403);
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const row=await env.DB.prepare("SELECT * FROM mobility_vehicles WHERE id=?").bind(svM[1]).first();
      if(!row)return res({error:'Vehicle not found.'},404);
      const st=b.availability_status!==undefined&&VEH_STATUSES.includes(b.availability_status)?b.availability_status:row.availability_status;
      const qtyAvail=b.quantity_available!==undefined?Math.max(0,Math.min(99,parseInt(b.quantity_available,10)||0)):row.quantity_available;
      await env.DB.prepare("UPDATE mobility_vehicles SET availability_status=?,quantity_available=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(st,qtyAvail,row.id).run();
      await logStaffAction(env,staff,'fleet_update','vehicle',row.id,row.sku||row.name_en,(row.name_en||row.sku)+' -> '+st+' ('+qtyAvail+'/'+row.quantity_total+')',{status:st,qty:qtyAvail});
      return res({ok:true,availability_status:st,quantity_available:qtyAvail});
    }
    if(u.pathname==='/staff-api/files'&&req.method==='GET'){
      if(!staffCanEvisa(staff))return res({error:'Forbidden.'},403);
      const eId=clean(u.searchParams.get('entity_id'),80);
      if(!eId)return res({items:[]});
      const out=await env.DB.prepare("SELECT id,label,original_name,mime_type,size_bytes,created_at FROM uploaded_files WHERE entity_type='evisa' AND entity_id=? ORDER BY created_at DESC LIMIT 50").bind(eId).all();
      return res({items:out.results||[]});
    }
    const sfM=u.pathname.match(/^\/staff-api\/files\/([^/]+)$/);
    if(sfM&&req.method==='GET'){
      const row=await env.DB.prepare("SELECT * FROM uploaded_files WHERE id=? AND entity_type IN ('evisa','assignment_photo') LIMIT 1").bind(sfM[1]).first();
      if(row&&row.entity_type==='evisa'&&!staffCanEvisa(staff))return res({error:'Forbidden.'},403);
      if(row&&row.entity_type==='assignment_photo'&&staff.role!=='coordinator'){const asgn=await env.DB.prepare('SELECT staff_id FROM staff_assignments WHERE id=?').bind(row.entity_id).first();if(!asgn||asgn.staff_id!==staff.id)return res({error:'Forbidden.'},403);}
      if(!row)return res({error:'Document not found.'},404);
      return await streamFromGoogleDrive(env,row,reqCors,{isPublic:false});
    }
    if(u.pathname==='/staff-api/schedule'&&req.method==='GET'){
      const mRaw=clean(u.searchParams.get('month'),7);
      const now=new Date();
      const ym=/^\d{4}-\d{2}$/.test(mRaw)?mRaw:(now.getUTCFullYear()+'-'+String(now.getUTCMonth()+1).padStart(2,'0'));
      const [yy,mm]=ym.split('-').map(Number);
      const dim=new Date(Date.UTC(yy,mm,0)).getUTCDate();
      const mStart=ym+'-01',mEnd=ym+'-'+String(dim).padStart(2,'0');
      const types=['staff'];
      if(staffCanFleet(staff))types.push('vehicle');
      if(staffCanEquipment(staff))types.push('equipment');
      const [resv,asgn,teamOut,eqOut,vehOut]=await Promise.all([
        env.DB.prepare(`SELECT r.*,b.booking_number FROM resource_reservations r LEFT JOIN bookings b ON b.id=r.booking_id WHERE r.status!='cancelled' AND r.start_date<=? AND r.end_date>=? AND r.resource_type IN (${types.map(()=>'?').join(',')}) ORDER BY r.start_date ASC LIMIT 200`).bind(mEnd,mStart,...types).all(),
        env.DB.prepare("SELECT a.id,a.assignment_number,a.title,a.division,a.start_date,a.end_date,a.status,a.route_location,a.staff_id,u.full_name staff_name,u.role staff_role FROM staff_assignments a LEFT JOIN staff_users u ON u.id=a.staff_id WHERE a.status!='cancelled' AND a.start_date IS NOT NULL AND a.start_date<=? AND COALESCE(a.end_date,a.start_date)>=? ORDER BY a.start_date ASC LIMIT 120").bind(mEnd,mStart).all(),
        env.DB.prepare("SELECT id,full_name,role,availability FROM staff_users WHERE is_active=1 ORDER BY full_name ASC").all(),
        env.DB.prepare("SELECT id,sku,name_en,name_ar FROM media_equipment").all(),
        env.DB.prepare("SELECT id,sku,name_en,name_ar FROM mobility_vehicles").all()
      ]);
      const nameMap={};
      for(const u of (teamOut.results||[]))nameMap['staff:'+u.id]=u.full_name;
      for(const q of (eqOut.results||[]))nameMap['equipment:'+q.id]=q.name_en;
      for(const v of (vehOut.results||[]))nameMap['vehicle:'+v.id]=v.name_en;
      const reservations=(resv.results||[]).map(r=>({...r,resource_name:nameMap[r.resource_type+':'+r.resource_id]||r.resource_id}));
      return res({month:ym,daysInMonth:dim,reservations,assignments:asgn.results||[],staffList:teamOut.results||[]});
    }
    if(u.pathname==='/staff-api/schedule/reservations'&&req.method==='POST'){
      let b;try{b=await req.json()}catch{return res({error:'Invalid JSON.'},400)}
      const rt=clean(b.resource_type,20),rid=clean(b.resource_id,80);
      if(rt==='vehicle'&&!staffCanFleet(staff))return res({error:'Role does not include fleet calendar access.'},403);
      if(rt==='equipment'&&!staffCanEquipment(staff))return res({error:'Role does not include equipment calendar access.'},403);
      if(rt==='staff'&&rid!==staff.id&&staff.role!=='coordinator')return res({error:'Only coordinators can block another staff member.'},403);
      if(!RES_TYPES.includes(rt)||!rid)return res({error:'Select a valid resource.'},400);
      const title=clean(b.title,180),notes=clean(b.notes,1000);
      const sd=clean(b.start_date,10),ed=clean(b.end_date||b.start_date,10);
      const qty=rt==='staff'?1:Math.max(1,Math.min(99,parseInt(b.quantity,10)||1));
      if(title.length<2)return res({error:'Title / trip name is required.'},400);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(sd)||!/^\d{4}-\d{2}-\d{2}$/.test(ed)||ed<sd)return res({error:'End date must be on or after start date.'},400);
      const chk=await checkResourceConflicts(env,{resourceType:rt,resourceId:rid,startDate:sd,endDate:ed,quantity:qty});
      if(chk.conflict)return res({error:`Conflict: ${chk.resourceName} is already booked between ${sd} and ${ed}.`,code:'RESOURCE_CONFLICT',...chk},409);
      const id=crypto.randomUUID();
      await env.DB.prepare('INSERT INTO resource_reservations(id,resource_type,resource_id,booking_id,title,customer_name,start_date,end_date,quantity,status,notes,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(id,rt,rid,null,title,staff.full_name,sd,ed,qty,'confirmed',notes,'staff:'+staff.full_name).run();
      await logStaffAction(env,staff,'calendar_reserve',rt,rid,chk.resourceName||rid,`Booked ${chk.resourceName||rid} (x${qty}) ${sd} -> ${ed}: ${title}`,{start_date:sd,end_date:ed,quantity:qty});
      return res({ok:true,id,resource_name:chk.resourceName},201);
    }
    const sresM=u.pathname.match(/^\/staff-api\/schedule\/reservations\/([^/]+)$/);
    if(sresM&&req.method==='DELETE'){
      const row=await env.DB.prepare('SELECT * FROM resource_reservations WHERE id=?').bind(sresM[1]).first();
      if(!row)return res({error:'Reservation not found.'},404);
      if(staff.role!=='coordinator'&&row.created_by!==('staff:'+staff.full_name)&&!(row.resource_type==='staff'&&row.resource_id===staff.id))return res({error:'Forbidden.'},403);
      await env.DB.prepare("UPDATE resource_reservations SET status='cancelled' WHERE id=?").bind(row.id).run();
      await logStaffAction(env,staff,'calendar_cancel',row.resource_type,row.resource_id,row.title,`Cancelled calendar booking: ${row.title} (${row.start_date} -> ${row.end_date})`);
      return res({ok:true});
    }
    return res({error:'Not found'},404);
  }catch(e){console.error(e);return res({error:'Staff request failed.'},500)}
}

const RES_TYPES=['vehicle','equipment','staff'];
const RES_STATUSES=['tentative','confirmed','active','completed','cancelled'];
async function checkResourceConflicts(env,{resourceType,resourceId,startDate,endDate,quantity=1,excludeId=null}){
  let totalCapacity=1,resourceName=resourceId;
  if(resourceType==='vehicle'){
    const v=await env.DB.prepare('SELECT id,sku,name_en,quantity_total FROM mobility_vehicles WHERE id=?').bind(resourceId).first();
    if(!v)return {notFound:true,totalCapacity:0,reservedQty:0,remainingQty:0,hasConflict:true,conflicts:[],resourceName:resourceId};
    totalCapacity=Math.max(1,Number(v.quantity_total)||1);
    resourceName=v.sku+' · '+v.name_en;
  }else if(resourceType==='equipment'){
    const e=await env.DB.prepare('SELECT id,sku,name_en,quantity_total FROM media_equipment WHERE id=?').bind(resourceId).first();
    if(!e)return {notFound:true,totalCapacity:0,reservedQty:0,remainingQty:0,hasConflict:true,conflicts:[],resourceName:resourceId};
    totalCapacity=Math.max(1,Number(e.quantity_total)||1);
    resourceName=e.sku+' · '+e.name_en;
  }else if(resourceType==='staff'){
    const s=await env.DB.prepare('SELECT id,full_name,role FROM staff_users WHERE id=?').bind(resourceId).first();
    if(!s)return {notFound:true,totalCapacity:0,reservedQty:0,remainingQty:0,hasConflict:true,conflicts:[],resourceName:resourceId};
    totalCapacity=1;
    resourceName=s.full_name+' ('+s.role+')';
  }
  const exClause=excludeId?' AND id!=?':'';
  const rBind=[resourceType,resourceId,endDate,startDate,...(excludeId?[excludeId]:[])];
  const rOut=await env.DB.prepare(`SELECT id,title,customer_name,start_date,end_date,quantity,status FROM resource_reservations WHERE resource_type=? AND resource_id=? AND status IN ('tentative','confirmed','active') AND start_date<=? AND end_date>=?${exClause} ORDER BY start_date ASC`).bind(...rBind).all();
  const conflicts=(rOut.results||[]).map(r=>({source:'reservation',id:r.id,title:r.title,customer_name:r.customer_name||'',start_date:r.start_date,end_date:r.end_date,quantity:Math.max(1,Number(r.quantity)||1),status:r.status}));
  if(resourceType==='staff'){
    const aOut=await env.DB.prepare("SELECT id,assignment_number,title,guest_name,start_date,COALESCE(end_date,start_date) end_date,status FROM staff_assignments WHERE staff_id=? AND status IN ('assigned','accepted','in_progress') AND start_date IS NOT NULL AND start_date<=? AND COALESCE(end_date,start_date)>=? ORDER BY start_date ASC").bind(resourceId,endDate,startDate).all();
    for(const a of (aOut.results||[])){
      conflicts.push({source:'assignment',id:a.id,title:a.assignment_number+' — '+a.title,customer_name:a.guest_name||'',start_date:a.start_date,end_date:a.end_date,quantity:1,status:a.status});
    }
  }
  // Compute peak overlapping quantity across the requested date window (not just total sum across disjoint sub-ranges!)
  const pts=[];
  for(const c of conflicts){
    const s=c.start_date>startDate?c.start_date:startDate;
    const e=c.end_date<endDate?c.end_date:endDate;
    if(s<=e){pts.push({d:s,t:0,q:c.quantity});pts.push({d:e,t:1,q:-c.quantity});}
  }
  pts.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.t-b.t);
  let cur=0,peak=0;
  for(const p of pts){cur+=p.q;if(cur>peak)peak=cur;}
  const remainingQty=Math.max(0,totalCapacity-peak);
  return {notFound:false,totalCapacity,reservedQty:peak,remainingQty,hasConflict:(peak+quantity>totalCapacity),conflicts,resourceName};
}

if(u.pathname.startsWith('/admin-api/')){if(!await valid(req,env))return res({error:'Unauthorized. Please sign in.'},401);try{if(u.pathname==='/admin-api/evisa'&&req.method==='GET'){const out=await env.DB.prepare('SELECT a.id,a.application_number,a.nationality,a.country_of_residence,a.travel_purpose,a.intended_arrival_date,a.intended_departure_date,a.status,a.payment_status,a.created_at,c.full_name,c.email FROM evisa_applications a JOIN customers c ON c.id=a.customer_id ORDER BY a.created_at DESC LIMIT 300').all();return res({items:out.results})}const evm=u.pathname.match(/^\/admin-api\/evisa\/([^/]+)$/);if(evm&&req.method==='GET'){const id=evm[1],app=await env.DB.prepare('SELECT a.*,c.full_name,c.email,c.phone FROM evisa_applications a JOIN customers c ON c.id=a.customer_id WHERE a.id=?').bind(id).first();if(!app)return res({error:'Application not found.'},404);const [events,documents,files]=await Promise.all([env.DB.prepare('SELECT event_type,old_status,new_status,message,visible_to_customer,created_at FROM evisa_application_events WHERE application_id=? ORDER BY created_at DESC').bind(id).all(),env.DB.prepare('SELECT id,document_type,original_filename,original_filename AS filename,mime_type,byte_size,verification_status,reviewer_note,created_at FROM evisa_document_records WHERE application_id=? ORDER BY created_at DESC').bind(id).all(),env.DB.prepare("SELECT id,label,original_name,mime_type,size_bytes,uploaded_by,created_at FROM uploaded_files WHERE entity_type='evisa' AND entity_id=? ORDER BY created_at DESC").bind(id).all()]);return res({application:app,events:events.results||[],documents:documents.results||[],files:files.results||[]})}if(evm&&req.method==='PATCH'){let b;try{b=await req.json()}catch{return res({error:'Invalid update.'},400)}const id=evm[1],allowed=['under_review','documents_required','ready_for_sponsorship','submitted_to_authority','approved','rejected','withdrawn'];if(!allowed.includes(b.status))return res({error:'Invalid eVisa status.'},400);const app=await env.DB.prepare('SELECT a.id,a.application_number,a.status,a.authority_reference,a.submitted_to_authority_at,c.full_name,c.email FROM evisa_applications a LEFT JOIN customers c ON c.id=a.customer_id WHERE a.id=?').bind(id).first();if(!app)return res({error:'Application not found.'},404);const authorityRef=clean(b.authority_reference,180)||app.authority_reference||null;let submittedAt=clean(b.submitted_to_authority_at,40)||app.submitted_to_authority_at||null;if(b.status==='submitted_to_authority'){if(!authorityRef||!submittedAt||Number.isNaN(Date.parse(submittedAt)))return res({error:'Enter the official reference and actual submission date/time before marking this as submitted to the authority.'},400);submittedAt=new Date(submittedAt).toISOString()}const decisionAt=['approved','rejected'].includes(b.status)?new Date().toISOString():null;const msg=clean(b.message,1000)||('Application status updated to '+b.status.replace(/_/g,' ')+'.');await env.DB.prepare('UPDATE evisa_applications SET status=?,internal_notes=?,authority_reference=?,submitted_to_authority_at=?,decision_at=COALESCE(?,decision_at),updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(b.status,clean(b.internal_notes,3000),authorityRef,submittedAt,decisionAt,id).run();await env.DB.prepare('INSERT INTO evisa_application_events(id,application_id,event_type,old_status,new_status,message,visible_to_customer,created_by) VALUES(?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),id,'status_changed',app.status,b.status,msg,b.visible_to_customer===false?0:1,'admin').run();let emailResult=null;
if(b.send_email===true&&b.visible_to_customer!==false&&app.email){
  const prettyStatus=b.status.replace(/_/g,' ').replace(/\b\w/g,ch=>ch.toUpperCase());
  const subj='SABIL Libya eVisa Update — '+app.application_number+' ('+prettyStatus+')';
  const body='Hello '+(app.full_name||'Applicant')+',\n\nThere is an update on your Libya eVisa assistance request.\n\nReference number: '+app.application_number+'\nNew status: '+prettyStatus+(authorityRef?'\nAuthority reference: '+authorityRef:'')+'\n\nUpdate from SABIL:\n'+msg+'\n\nView your full application timeline at:\n'+SITE+'/evisa.html\n\nBest regards,\nSABIL Travel & eVisa Desk';
  emailResult=await sendGmail(env,app.email,subj,body);
}
return res({ok:true,status:b.status,submitted_to_authority_at:submittedAt,decision_at:decisionAt,email_sent:!!emailResult?.sent,email_error:emailResult&&!emailResult.sent?emailResult.error:null})}if(u.pathname==='/admin-api/staff-activity'&&req.method==='GET'){
  const staffId=clean(u.searchParams.get('staff_id'),80);
  const action=clean(u.searchParams.get('action'),60);
  const q=clean(u.searchParams.get('q'),100);
  const lim=Math.max(1,Math.min(500,parseInt(u.searchParams.get('limit')||'200',10)||200));
  const like='%'+q+'%';
  const out=await env.DB.prepare("SELECT * FROM staff_activity_log WHERE (?='' OR staff_id=?) AND (?='' OR action=?) AND (?='' OR staff_name LIKE ? OR COALESCE(entity_label,'') LIKE ? OR summary LIKE ? OR action LIKE ?) ORDER BY created_at DESC LIMIT ?").bind(staffId,staffId,action,action,q,like,like,like,like,lim).all();
  const rows=out.results||[];
  if(u.searchParams.get('format')==='csv'){
    const csvEsc=v=>{let s=String(v??'').replace(/\r?\n/g,' ');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
    const lines=[['Timestamp (UTC)','Staff Member','Role','Action','Entity Type','Reference','Summary'].join(',')];
    for(const r of rows)lines.push([r.created_at,r.staff_name,r.staff_role,r.action,r.entity_type,r.entity_label,r.summary].map(csvEsc).join(','));
    return new Response(lines.join('\r\n'),{status:200,headers:{...reqCors,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="sabil-staff-activity-log.csv"'}});
  }
  const staffList=await env.DB.prepare('SELECT id,full_name,role FROM staff_users ORDER BY full_name ASC').all();
  return res({items:rows,staff:staffList.results||[]});
}
if(u.pathname==='/admin-api/gmail/status'&&req.method==='GET'){const g=await env.DB.prepare('SELECT sender_email,updated_at FROM gmail_sender_tokens WHERE id=1').first();return res({connected:!!g,senderEmail:g?.sender_email||null,connectedAt:g?.updated_at||null})}if(u.pathname==='/admin-api/overview'&&req.method==='GET'){const [a,n,r,c,evTotal,evPending,qTotal,bkActive,payVerified,gmail,recent,recentEvisa]=await Promise.all([env.DB.prepare('SELECT COUNT(*) n FROM enquiries').first(),env.DB.prepare("SELECT COUNT(*) n FROM enquiries WHERE status='new'").first(),env.DB.prepare("SELECT COUNT(*) n FROM enquiries WHERE status='in_review'").first(),env.DB.prepare('SELECT COUNT(*) n FROM customers').first(),env.DB.prepare('SELECT COUNT(*) n FROM evisa_applications').first(),env.DB.prepare("SELECT COUNT(*) n FROM evisa_applications WHERE status NOT IN ('approved','rejected','withdrawn')").first(),env.DB.prepare('SELECT COUNT(*) n FROM quotations').first(),env.DB.prepare("SELECT COUNT(*) n FROM bookings WHERE status NOT IN ('completed','cancelled')").first(),env.DB.prepare("SELECT COUNT(*) n FROM payments WHERE status='verified'").first(),env.DB.prepare('SELECT sender_email,updated_at FROM gmail_sender_tokens WHERE id=1').first(),env.DB.prepare('SELECT e.id,e.subject,e.status,e.created_at,c.full_name,c.email,c.phone,d.name_en division_name FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id LEFT JOIN divisions d ON d.id=e.division_id ORDER BY e.created_at DESC LIMIT 8').all(),env.DB.prepare('SELECT a.id,a.application_number,a.nationality,a.travel_purpose,a.status,a.created_at,c.full_name,c.email FROM evisa_applications a JOIN customers c ON c.id=a.customer_id ORDER BY a.created_at DESC LIMIT 6').all()]);return res({stats:{total:a.n,new:n.n,in_review:r.n,customers:c.n,evisa_total:evTotal.n,evisa_pending:evPending.n,quotations_total:qTotal.n,bookings_active:bkActive.n,payments_verified:payVerified.n},gmail:{connected:!!gmail,senderEmail:gmail?.sender_email||null,connectedAt:gmail?.updated_at||null},recent:recent.results,recentEvisa:recentEvisa.results})}if(u.pathname==='/admin-api/enquiries'&&req.method==='GET'){const q='%'+clean(u.searchParams.get('q'),100)+'%',s=clean(u.searchParams.get('status'),30);const sql="SELECT e.id,e.customer_id,e.subject,e.status,e.created_at,c.full_name,c.email,c.phone,d.name_en division_name FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id LEFT JOIN divisions d ON d.id=e.division_id WHERE (?='' OR e.status=?) AND (c.full_name LIKE ? OR COALESCE(c.email,'') LIKE ? OR COALESCE(c.phone,'') LIKE ? OR COALESCE(e.subject,'') LIKE ? OR COALESCE(d.name_en,'') LIKE ?) ORDER BY e.created_at DESC LIMIT 200";const out=await env.DB.prepare(sql).bind(s,s,q,q,q,q,q).all();const count=await env.DB.prepare("SELECT COUNT(*) n FROM enquiries WHERE status='new'").first();return res({items:out.results,newCount:count.n})}const m=u.pathname.match(/^\/admin-api\/enquiries\/([^/]+)(?:\/reply)?$/);if(m&&req.method==='GET'){const e=await env.DB.prepare('SELECT e.*,c.full_name,c.email,c.phone,d.name_en division_name FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id LEFT JOIN divisions d ON d.id=e.division_id WHERE e.id=?').bind(m[1]).first();if(!e)return res({error:'Not found'},404);const replies=await env.DB.prepare('SELECT id,recipient_email,subject,body,status,gmail_message_id,error_message,created_at FROM enquiry_replies WHERE enquiry_id=? ORDER BY created_at ASC').bind(m[1]).all();return res({...e,replies:replies.results||[]})}if(m&&req.method==='POST'&&u.pathname.endsWith('/reply')){let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}const body=clean(b.body,8000);if(!body)return res({error:'Reply message is required.'},400);const enquiry=await env.DB.prepare('SELECT e.id,e.subject,c.email FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id WHERE e.id=?').bind(m[1]).first();if(!enquiry)return res({error:'Enquiry not found.'},404);const recipient=clean(enquiry.email,254).toLowerCase();if(!recipient||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient))return res({error:'This customer has no valid email address.'},400);const tokenRow=await env.DB.prepare('SELECT encrypted_refresh_token,sender_email FROM gmail_sender_tokens WHERE id=1').first();if(!tokenRow)return res({error:'Gmail sender is not connected. Connect Gmail first.'},409);const replyId=crypto.randomUUID(),customSubj=clean(b.subject,180),subject=customSubj||('Re: '+clean(enquiry.subject||'Your SABIL enquiry',180));try{const refresh=await decryptGmailToken(tokenRow.encrypted_refresh_token,env),rf=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GMAIL_OAUTH_CLIENT_ID,client_secret:env.GMAIL_OAUTH_CLIENT_SECRET,refresh_token:refresh,grant_type:'refresh_token'})}),rt=await rf.json();if(!rf.ok||!rt.access_token)throw new Error('Gmail authorization expired or could not be refreshed. Reconnect Gmail.');const encodedSubject='=?UTF-8?B?'+b64std(enc.encode(subject).buffer)+'?=',encodedBody=b64std(enc.encode(body.replace(/\r?\n/g,'\r\n')).buffer),mime='From: SABIL <'+tokenRow.sender_email+'>\r\nTo: '+recipient+'\r\nSubject: '+encodedSubject+'\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n'+encodedBody;const gr=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+rt.access_token,'Content-Type':'application/json'},body:JSON.stringify({raw:b64(enc.encode(mime).buffer)})}),gd=await gr.json();if(!gr.ok)throw new Error(clean(gd.error?.message||'Gmail rejected the message.',500));await env.DB.prepare("INSERT INTO enquiry_replies(id,enquiry_id,recipient_email,subject,body,status,gmail_message_id) VALUES(?,?,?,?,?,'sent',?)").bind(replyId,enquiry.id,recipient,subject,body,gd.id||null).run();return res({ok:true,reply:{id:replyId,recipient_email:recipient,subject,body,status:'sent',gmail_message_id:gd.id||null}},201)}catch(err){const reason=clean(err.message||'Email sending failed.',500);await env.DB.prepare("INSERT INTO enquiry_replies(id,enquiry_id,recipient_email,subject,body,status,error_message) VALUES(?,?,?,?,?,'failed',?)").bind(replyId,enquiry.id,recipient,subject,body,reason).run();return res({error:reason,replyId,status:'failed'},502)}}if(m&&req.method==='PATCH'){let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}const allowed=['new','in_review','quoted','accepted','declined','closed'];if(!allowed.includes(b.status))return res({error:'Invalid status'},400);await env.DB.prepare('UPDATE enquiries SET status=?,internal_notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(b.status,clean(b.internal_notes,5000),m[1]).run();return res({ok:true})}
const CURRENCIES=['LYD','USD','EUR','GBP'];
const Q_STATUSES=['draft','sent','accepted','rejected','expired'];
const BK_TYPES=['travel','mobility','hospitality','equipment','academy','events','outdoor','business_solutions'];
const BK_STATUSES=['requested','confirmed','in_progress','completed','cancelled'];
const PAY_METHODS=['cash','bank_transfer','online','other'];
const PAY_STATUSES=['pending','submitted','verified','rejected','refunded'];
const minorInt=(v)=>{const n=Math.round(Number(v));return Number.isFinite(n)&&n>=0?n:NaN};
const stampNum=(p)=>p+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+crypto.randomUUID().slice(0,6).toUpperCase();

if(u.pathname==='/admin-api/quotations'&&req.method==='GET'){
  const out=await env.DB.prepare('SELECT q.*,e.subject enquiry_subject,e.status enquiry_status,e.customer_id,c.full_name,c.email,c.phone FROM quotations q JOIN enquiries e ON e.id=q.enquiry_id LEFT JOIN customers c ON c.id=e.customer_id ORDER BY q.created_at DESC LIMIT 200').all();
  return res({items:out.results||[]});
}
if(u.pathname==='/admin-api/quotations'&&req.method==='POST'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const enquiryId=clean(b.enquiry_id,80);
  const currency=CURRENCIES.includes(b.currency)?b.currency:'LYD';
  const subtotal=minorInt(b.subtotal_minor??0),fees=minorInt(b.fees_minor??0);
  const status=Q_STATUSES.includes(b.status)?b.status:'draft';
  if(!enquiryId)return res({error:'Select an enquiry for this quotation.'},400);
  if(Number.isNaN(subtotal)||Number.isNaN(fees))return res({error:'Amounts must be valid non-negative numbers.'},400);
  const enq=await env.DB.prepare('SELECT e.id,e.status,e.subject,c.full_name,c.email FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id WHERE e.id=?').bind(enquiryId).first();
  if(!enq)return res({error:'Enquiry not found.'},404);
  const id=crypto.randomUUID(),quoteNumber=stampNum('SBL-Q-'),total=subtotal+fees;
  const validUntil=clean(b.valid_until,20)||null,terms=clean(b.terms,3000)||null;
  await env.DB.prepare('INSERT INTO quotations(id,enquiry_id,quote_number,currency,subtotal_minor,fees_minor,total_minor,valid_until,status,terms) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id,enquiryId,quoteNumber,currency,subtotal,fees,total,validUntil,status,terms).run();
  if(status==='sent'&&(enq.status==='new'||enq.status==='in_review')){await env.DB.prepare("UPDATE enquiries SET status='quoted',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(enquiryId).run()}
  if(status==='accepted'){await env.DB.prepare("UPDATE enquiries SET status='accepted',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(enquiryId).run()}
  let emailResult=null;
if(b.send_email===true&&enq.email){
  const fmtAmt=(m)=>(Number(m||0)/100).toFixed(2)+' '+currency;
  const subj='SABIL Quotation '+quoteNumber+(enq.subject?' — '+enq.subject:'');
  const body='Hello '+(enq.full_name||'Valued Client')+',\n\nPlease find your quotation summary from SABIL Integrated Services Group:\n\nQuotation number: '+quoteNumber+'\nSubtotal: '+fmtAmt(subtotal)+'\nFees: '+fmtAmt(fees)+'\nTotal: '+fmtAmt(total)+(validUntil?'\nValid until: '+validUntil:'')+(terms?'\n\nTerms & inclusions:\n'+terms:'')+'\n\nReady to proceed? Sign in to My SABIL at '+SITE+' to download the branded PDF or click "Accept Quote" in one click to automatically confirm your booking.\n\nWhatsApp Operations: +218 91 064 0201\n\nBest regards,\nSABIL Team';
  emailResult=await sendGmail(env,enq.email,subj,body);
}
return res({ok:true,id,quote_number:quoteNumber,total_minor:total,email_sent:!!emailResult?.sent,email_error:emailResult&&!emailResult.sent?emailResult.error:null},201);
}
const qm=u.pathname.match(/^\/admin-api\/quotations\/([^/]+)(\/remind)?$/);
if(qm&&req.method==='POST'&&qm[2]==='/remind'){
  const row=await env.DB.prepare('SELECT q.*,e.subject enquiry_subject,c.full_name,c.email,c.preferred_language FROM quotations q JOIN enquiries e ON e.id=q.enquiry_id LEFT JOIN customers c ON c.id=e.customer_id WHERE q.id=?').bind(qm[1]).first();
  if(!row)return res({error:'Quotation not found.'},404);
  if(!row.email)return res({error:'Customer has no email address.'},400);
  const fmtAmt=(m)=>(Number(m||0)/100).toFixed(2)+' '+(row.currency||'LYD');
  const isAr=row.preferred_language==='ar';
  const subj=isAr?('سبيل — عرض السعر '+row.quote_number+(row.enquiry_subject?' · '+row.enquiry_subject:'')):('SABIL Quotation '+row.quote_number+(row.enquiry_subject?' — '+row.enquiry_subject:''));
  const body=isAr
    ? ('مرحباً '+(row.full_name||'')+'،\n\nنود تذكيركم بعرض السعر الصادر من مجموعة سبيل:\n\nرقم العرض: '+row.quote_number+'\nالإجمالي: '+fmtAmt(row.total_minor)+(row.valid_until?'\nصالح حتى: '+row.valid_until:'')+(row.terms?'\n\nالشروط والتفاصيل:\n'+row.terms:'')+'\n\nيمكنكم قبول العرض وتأكيد الحجز بضغطة واحدة من حسابكم في سبيل (My SABIL):\n'+SITE+'\n\nللاستفسار عبر واتساب: +218 91 064 0201\nمع تحيات فريق سبيل')
    : ('Hello '+(row.full_name||'Valued Client')+',\n\nHere is a friendly reminder of your SABIL quotation:\n\nQuotation number: '+row.quote_number+'\nSubtotal: '+fmtAmt(row.subtotal_minor)+'\nFees: '+fmtAmt(row.fees_minor)+'\nTotal: '+fmtAmt(row.total_minor)+(row.valid_until?'\nValid until: '+row.valid_until:'')+(row.terms?'\n\nTerms & inclusions:\n'+row.terms:'')+'\n\nSign in to My SABIL at '+SITE+' to review the PDF or click "Accept Quote" in one click to confirm your booking automatically.\n\nWhatsApp Operations: +218 91 064 0201\n\nBest regards,\nSABIL Team');
  const out=await sendGmail(env,row.email,subj,body);
  if(out.sent)await logAdminAudit(env,req,'quote_reminder_sent','quotation',row.id,'Sent quotation reminder for '+row.quote_number+' to '+row.email);
  return res({ok:!!out.sent,email_sent:!!out.sent,error:out.sent?null:(out.error||'Email not sent.')},out.sent?200:502);
}
if(qm&&req.method==='PATCH'&&!qm[2]){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const row=await env.DB.prepare('SELECT * FROM quotations WHERE id=?').bind(qm[1]).first();
  if(!row)return res({error:'Quotation not found.'},404);
  const status=b.status!==undefined?b.status:row.status;
  if(!Q_STATUSES.includes(status))return res({error:'Invalid quotation status.'},400);
  const currency=b.currency!==undefined?(CURRENCIES.includes(b.currency)?b.currency:row.currency):row.currency;
  const subtotal=b.subtotal_minor!==undefined?minorInt(b.subtotal_minor):row.subtotal_minor;
  const fees=b.fees_minor!==undefined?minorInt(b.fees_minor):row.fees_minor;
  if(Number.isNaN(subtotal)||Number.isNaN(fees))return res({error:'Invalid amounts.'},400);
  const total=subtotal+fees;
  const validUntil=b.valid_until!==undefined?(clean(b.valid_until,20)||null):row.valid_until;
  const terms=b.terms!==undefined?(clean(b.terms,3000)||null):row.terms;
  await env.DB.prepare('UPDATE quotations SET status=?,currency=?,subtotal_minor=?,fees_minor=?,total_minor=?,valid_until=?,terms=? WHERE id=?').bind(status,currency,subtotal,fees,total,validUntil,terms,qm[1]).run();
  if(status==='sent'){await env.DB.prepare("UPDATE enquiries SET status='quoted',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status IN ('new','in_review')").bind(row.enquiry_id).run()}
  if(status==='accepted'){await env.DB.prepare("UPDATE enquiries SET status='accepted',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(row.enquiry_id).run()}
  return res({ok:true,total_minor:total});
}

if(u.pathname==='/admin-api/bookings'&&req.method==='GET'){
  const out=await env.DB.prepare('SELECT b.*,c.full_name,c.email,c.phone,e.subject enquiry_subject FROM bookings b JOIN customers c ON c.id=b.customer_id LEFT JOIN enquiries e ON e.id=b.enquiry_id ORDER BY b.created_at DESC LIMIT 200').all();
  return res({items:out.results||[]});
}
if(u.pathname==='/admin-api/bookings'&&req.method==='POST'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  let customerId=clean(b.customer_id,80);
  const enquiryId=clean(b.enquiry_id,80)||null;
  if(!customerId&&enquiryId){const enq=await env.DB.prepare('SELECT customer_id FROM enquiries WHERE id=?').bind(enquiryId).first();if(enq)customerId=enq.customer_id}
  if(!customerId)return res({error:'Select a customer or enquiry for this booking.'},400);
  const cust=await env.DB.prepare('SELECT id FROM customers WHERE id=?').bind(customerId).first();
  if(!cust)return res({error:'Customer not found.'},404);
  const bookingType=BK_TYPES.includes(b.booking_type)?b.booking_type:'travel';
  const status=BK_STATUSES.includes(b.status)?b.status:'requested';
  const currency=CURRENCIES.includes(b.currency)?b.currency:'LYD';
  const total=minorInt(b.total_minor??0);
  if(Number.isNaN(total))return res({error:'Total amount must be a valid non-negative number.'},400);
  const startDate=clean(b.start_date,20)||null,endDate=clean(b.end_date,20)||null;
  if(startDate&&endDate&&endDate<startDate)return res({error:'End date cannot be before start date.'},400);
  const id=crypto.randomUUID(),bookingNumber=stampNum('SBL-BK-');
  await env.DB.prepare('INSERT INTO bookings(id,customer_id,enquiry_id,booking_number,booking_type,start_date,end_date,status,total_minor,currency) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id,customerId,enquiryId,bookingNumber,bookingType,startDate,endDate,status,total,currency).run();
  return res({ok:true,id,booking_number:bookingNumber},201);
}
const bkm=u.pathname.match(/^\/admin-api\/bookings\/([^/]+)(\/pre-arrival)?$/);
if(bkm&&req.method==='POST'&&bkm[2]==='/pre-arrival'){
  const row=await env.DB.prepare('SELECT b.*,c.full_name,c.email,c.preferred_language FROM bookings b JOIN customers c ON c.id=b.customer_id WHERE b.id=?').bind(bkm[1]).first();
  if(!row)return res({error:'Booking not found.'},404);
  if(!row.email)return res({error:'Customer has no email address.'},400);
  const datesTxt=row.start_date?(row.start_date+(row.end_date?' -> '+row.end_date:'')):'To be confirmed';
  const isAr=row.preferred_language==='ar';
  const subj=isAr?('سبيل — دليل ما قبل الوصول إلى ليبيا ('+row.booking_number+')'):('SABIL Libya Pre-Arrival Checklist — '+row.booking_number);
  const body=isAr
    ? ('مرحباً '+(row.full_name||'')+'،\n\nيسعدنا الترحيب بكم قريباً في ليبيا! إليكم ملخص ما قبل الوصول لحجزكم رقم '+row.booking_number+':\n\nالتواريخ: '+datesTxt+'\nالقسم: '+row.booking_type+'\n\nقائمة التجهيز السريعة:\n1. جواز السفر (صلاحية 6 أشهر على الأقل) ونسخة مطبوعة من التأشيرة الإلكترونية المعتمدة.\n2. تذكرة العودة وتأكيد الحجز (متاح بصيغة PDF داخل حسابك في سبيل).\n3. يُنصح بحمل ما يعادل 1,000 دولار أمريكي عند الوصول حسب الضوابط.\n4. فريق سبيل للاستقبال والتنقل على تواصل مباشر معكم قبل الهبوط.\n\nدعم عمليات سبيل (واتساب / اتصال): +218 91 064 0201\nبوابة حسابك: '+SITE+'\n\nرحلة آمنة وممتعة،\nفريق سبيل للعمليات')
    : ('Hello '+(row.full_name||'Valued Guest')+',\n\nWe look forward to welcoming you to Libya! Here is your pre-arrival checklist for booking '+row.booking_number+':\n\nDates: '+datesTxt+'\nService Division: '+row.booking_type+'\n\nQuick Pre-Arrival Checklist:\n1. Passport (valid 6+ months) & a printed copy of your approved Libya eVisa.\n2. Return/onward flight ticket and your SABIL booking confirmation PDF (available in My SABIL).\n3. Carry at least USD 1,000 (or convertible equivalent) per standard arrival guidelines.\n4. Our ground team will confirm your driver/guide details & airport meetup prior to landing.\n\n24/7 SABIL Operations (WhatsApp / Call): +218 91 064 0201\nMy SABIL Account: '+SITE+'\n\nSafe travels,\nSABIL Operations Team');
  const out=await sendGmail(env,row.email,subj,body);
  if(out.sent)await logAdminAudit(env,req,'pre_arrival_sent','booking',row.id,'Sent Libya pre-arrival checklist for '+row.booking_number+' to '+row.email);
  return res({ok:!!out.sent,email_sent:!!out.sent,error:out.sent?null:(out.error||'Email not sent.')},out.sent?200:502);
}
if(bkm&&req.method==='PATCH'&&!bkm[2]){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const row=await env.DB.prepare('SELECT b.*,c.full_name,c.email,c.preferred_language FROM bookings b LEFT JOIN customers c ON c.id=b.customer_id WHERE b.id=?').bind(bkm[1]).first();
  if(!row)return res({error:'Booking not found.'},404);
  const status=b.status!==undefined?b.status:row.status;
  if(!BK_STATUSES.includes(status))return res({error:'Invalid booking status.'},400);
  const bookingType=b.booking_type!==undefined?(BK_TYPES.includes(b.booking_type)?b.booking_type:row.booking_type):row.booking_type;
  const currency=b.currency!==undefined?(CURRENCIES.includes(b.currency)?b.currency:row.currency):row.currency;
  const total=b.total_minor!==undefined?minorInt(b.total_minor):row.total_minor;
  if(Number.isNaN(total))return res({error:'Invalid amount.'},400);
  const startDate=b.start_date!==undefined?(clean(b.start_date,20)||null):row.start_date;
  const endDate=b.end_date!==undefined?(clean(b.end_date,20)||null):row.end_date;
  if(startDate&&endDate&&endDate<startDate)return res({error:'End date cannot be before start date.'},400);
  await env.DB.prepare('UPDATE bookings SET status=?,booking_type=?,start_date=?,end_date=?,total_minor=?,currency=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(status,bookingType,startDate,endDate,total,currency,bkm[1]).run();
  let notified=false;
  if(status!==row.status&&['confirmed','in_progress','completed'].includes(status)&&row.email&&b.notify_customer!==false){
    const isAr=row.preferred_language==='ar';
    const labels={
      confirmed:[`Booking Confirmed — ${row.booking_number}`,`تأكيد الحجز — ${row.booking_number}`,`Your SABIL booking ${row.booking_number} is officially confirmed! You can download your confirmation PDF or upload payment slips anytime in My SABIL.`,`تم تأكيد حجزك رقم ${row.booking_number} رسمياً لدى سبيل! يمكنك تحميل ملف PDF أو رفع إيصال الدفع في أي وقت من حسابك في سبيل.`],
      in_progress:[`Your SABIL Service Is Underway — ${row.booking_number}`,`بدأت رحلتك / خدمتك مع سبيل — ${row.booking_number}`,`Your SABIL booking ${row.booking_number} is now in progress. Our operations desk is available anytime on WhatsApp +218 91 064 0201.`,`بدأت خدمتك لحجز رقم ${row.booking_number}. فريق عمليات سبيل متاح لمساعدتك في أي وقت عبر واتساب: +218 91 064 0201.`],
      completed:[`Thank You for Choosing SABIL — ${row.booking_number}`,`شكراً لاختيارك سبيل — ${row.booking_number}`,`Your booking ${row.booking_number} is complete! Thank you for traveling and working with SABIL Integrated Services Group. Reply to this email or message +218 91 064 0201 with any feedback or future plans in Libya.`,`اكتمل حجزك رقم ${row.booking_number}! نشكرك على ثقتك بمجموعة سبيل للخدمات المتكاملة. يسعدنا استقبال ملاحظاتك أو مساعدتك في رحلتك القادمة في ليبيا.`]
    }[status];
    const subj=isAr?labels[1]:labels[0];
    const body=(isAr?'مرحباً ':'Hello ')+(row.full_name||'')+(isAr?'،\n\n':',\n\n')+(isAr?labels[3]:labels[2])+'\n\n'+SITE+'\nWhatsApp: +218 91 064 0201';
    if(ctx?.waitUntil){ctx.waitUntil(sendGmail(env,row.email,subj,body));notified=true;}
  }
  return res({ok:true,customer_notified:notified});
}

if(u.pathname==='/admin-api/payment-settings'&&req.method==='GET'){
  const row=await env.DB.prepare('SELECT * FROM payment_settings WHERE id=1').first();
  return res({...(row||{}),card_ready:Boolean(env.STRIPE_SECRET_KEY),webhook_ready:Boolean(env.STRIPE_WEBHOOK_SECRET)});
}
if(u.pathname==='/admin-api/payment-settings'&&req.method==='PUT'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  await env.DB.prepare('UPDATE payment_settings SET bank_name=?,account_holder=?,iban=?,swift_bic=?,bank_currency=?,wire_instructions_en=?,wire_instructions_ar=?,cash_instructions_en=?,cash_instructions_ar=?,updated_at=CURRENT_TIMESTAMP WHERE id=1')
    .bind(clean(b.bank_name,160),clean(b.account_holder,160),clean(b.iban,80),clean(b.swift_bic,40),clean(b.bank_currency,40),clean(b.wire_instructions_en,1000),clean(b.wire_instructions_ar,1000),clean(b.cash_instructions_en,1000),clean(b.cash_instructions_ar,1000)).run();
  return res({ok:true});
}
if(u.pathname==='/admin-api/payments'&&req.method==='GET'){
  const out=await env.DB.prepare("SELECT p.*,b.booking_number,q.quote_number,COALESCE(cb.full_name,cq.full_name,cu.full_name) customer_name,COALESCE(cb.email,cq.email,cu.email) customer_email FROM payments p LEFT JOIN bookings b ON b.id=p.booking_id LEFT JOIN customers cb ON cb.id=b.customer_id LEFT JOIN quotations q ON q.id=p.quotation_id LEFT JOIN enquiries e ON e.id=q.enquiry_id LEFT JOIN customers cq ON cq.id=e.customer_id LEFT JOIN uploaded_files uf ON uf.id=p.receipt_file_id LEFT JOIN customers cu ON 'customer:'||cu.id=uf.uploaded_by ORDER BY p.created_at DESC LIMIT 200").all();
  return res({items:out.results||[]});
}
if(u.pathname==='/admin-api/payments'&&req.method==='POST'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const bookingId=clean(b.booking_id,80)||null,quotationId=clean(b.quotation_id,80)||null;
  if(!bookingId&&!quotationId)return res({error:'Link this payment to a booking or quotation.'},400);
  const amount=minorInt(b.amount_minor);
  if(Number.isNaN(amount)||amount<=0)return res({error:'Payment amount must be greater than zero.'},400);
  const currency=CURRENCIES.includes(b.currency)?b.currency:'LYD';
  const method=PAY_METHODS.includes(b.method)?b.method:'bank_transfer';
  const status=PAY_STATUSES.includes(b.status)?b.status:'pending';
  const reference=clean(b.reference,120)||null;
  const receivedAt=clean(b.received_at,40)||(status==='verified'?new Date().toISOString():null);
  const id=crypto.randomUUID();
  await env.DB.prepare('INSERT INTO payments(id,booking_id,quotation_id,amount_minor,currency,method,status,reference,received_at) VALUES(?,?,?,?,?,?,?,?,?)').bind(id,bookingId,quotationId,amount,currency,method,status,reference,receivedAt).run();
  return res({ok:true,id},201);
}
const pm=u.pathname.match(/^\/admin-api\/payments\/([^/]+)$/);
if(pm&&req.method==='PATCH'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const row=await env.DB.prepare("SELECT p.*,b.booking_number,b.status booking_status,q.quote_number,COALESCE(cb.full_name,cq.full_name,cu.full_name) customer_name,COALESCE(cb.email,cq.email,cu.email) customer_email,COALESCE(cb.preferred_language,cq.preferred_language,cu.preferred_language) customer_lang FROM payments p LEFT JOIN bookings b ON b.id=p.booking_id LEFT JOIN customers cb ON cb.id=b.customer_id LEFT JOIN quotations q ON q.id=p.quotation_id LEFT JOIN enquiries e ON e.id=q.enquiry_id LEFT JOIN customers cq ON cq.id=e.customer_id LEFT JOIN uploaded_files uf ON uf.id=p.receipt_file_id LEFT JOIN customers cu ON 'customer:'||cu.id=uf.uploaded_by WHERE p.id=?").bind(pm[1]).first();
  if(!row)return res({error:'Payment not found.'},404);
  const status=b.status!==undefined?b.status:row.status;
  if(!PAY_STATUSES.includes(status))return res({error:'Invalid payment status.'},400);
  const method=b.method!==undefined?(PAY_METHODS.includes(b.method)?b.method:row.method):row.method;
  const reference=b.reference!==undefined?(clean(b.reference,120)||null):row.reference;
  const receivedAt=b.received_at!==undefined?(clean(b.received_at,40)||null):(status==='verified'&&!row.received_at?new Date().toISOString():row.received_at);
  await env.DB.prepare('UPDATE payments SET status=?,method=?,reference=?,received_at=? WHERE id=?').bind(status,method,reference,receivedAt,pm[1]).run();
  let receiptSent=false,bookingConfirmed=false;
  if(status==='verified'&&row.status!=='verified'){
    if(row.booking_id&&row.booking_status==='requested'){
      await env.DB.prepare("UPDATE bookings SET status='confirmed',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(row.booking_id).run();
      bookingConfirmed=true;
    }
    const amtStr=(Number(row.amount_minor||0)/100).toFixed(2)+' '+(row.currency||'LYD');
    await logAdminAudit(env,req,'payment_verified','payment',row.id,'Verified payment '+amtStr+(row.booking_number?' ('+row.booking_number+')':''));
    if(row.customer_email&&ctx?.waitUntil){
      const isAr=row.customer_lang==='ar';
      const subj=isAr?('سبيل — تم تأكيد استلام دفعتك ('+amtStr+')'):('SABIL Payment Receipt Verified — '+amtStr);
      const body=isAr
        ? ('مرحباً '+(row.customer_name||'')+'،\n\nنؤكد لكم استلام ومراجعة دفعتكم بنجاح لدى مجموعة سبيل:\n\nالمبلغ: '+amtStr+'\nالمرجع: '+(reference||'—')+(row.booking_number?'\nرقم الحجز: '+row.booking_number:'')+(row.quote_number?'\nعرض السعر: '+row.quote_number:'')+'\n\nيمكنكم تحميل الإيصال الرسمي بصيغة PDF في أي وقت من حسابكم في سبيل (My SABIL):\n'+SITE+'\n\nمع تحيات فريق سبيل')
        : ('Hello '+(row.customer_name||'Valued Client')+',\n\nYour payment has been verified by SABIL Integrated Services Group:\n\nAmount Verified: '+amtStr+'\nReference: '+(reference||'—')+(row.booking_number?'\nBooking: '+row.booking_number:'')+(row.quote_number?'\nQuotation: '+row.quote_number:'')+'\n\nYou can download your branded PDF receipt anytime inside My SABIL:\n'+SITE+'\n\nBest regards,\nSABIL Finance & Operations');
      ctx.waitUntil(sendGmail(env,row.customer_email,subj,body));
      receiptSent=true;
    }
  }
  return res({ok:true,receipt_sent:receiptSent,booking_confirmed:bookingConfirmed});
}

if(u.pathname==='/admin-api/customers'&&req.method==='GET'){const out=await env.DB.prepare('SELECT c.id,c.full_name,c.email,c.phone,c.created_at,COUNT(e.id) enquiry_count FROM customers c LEFT JOIN enquiries e ON e.customer_id=c.id GROUP BY c.id ORDER BY c.created_at DESC LIMIT 300').all();return res({items:out.results})}
/* ===== ADMIN TEAM & DISPATCH MANAGEMENT ===== */
if(u.pathname==='/admin-api/audit'&&req.method==='GET'){
  const lim=Math.max(10,Math.min(200,parseInt(u.searchParams.get('limit')||'80',10)||80));
  const out=await env.DB.prepare('SELECT id,actor,action,target_type,target_id,summary,ip_hash,created_at FROM admin_audit_log ORDER BY created_at DESC LIMIT ?').bind(lim).all();
  return res({items:out.results||[]});
}
if(u.pathname==='/admin-api/staff'&&req.method==='GET'){
  const out=await env.DB.prepare("SELECT u.id,u.full_name,u.email,u.phone,u.role,u.divisions,u.availability,u.availability_note,u.is_active,u.last_login_at,u.created_at,(SELECT COUNT(*) FROM staff_assignments a WHERE a.staff_id=u.id AND a.status IN ('assigned','accepted','in_progress')) active_assignments FROM staff_users u ORDER BY u.is_active DESC, u.created_at DESC LIMIT 200").all();
  return res({items:out.results||[]});
}
if(u.pathname==='/admin-api/staff'&&req.method==='POST'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const fullName=clean(b.full_name,120),email=clean(b.email,254).toLowerCase(),phone=clean(b.phone,40)||null;
  const role=STAFF_ROLES.includes(b.role)?b.role:'guide';
  const divisions=clean(b.divisions,200)||'all';
  const password=typeof b.password==='string'?b.password:'';
  if(fullName.length<2)return res({error:'Full name is required.'},400);
  if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return res({error:'Valid staff email is required.'},400);
  if(password.length<8||password.length>128)return res({error:'Initial password must be at least 8 characters.'},400);
  const exists=await env.DB.prepare('SELECT id FROM staff_users WHERE lower(email)=? LIMIT 1').bind(email).first();
  if(exists)return res({error:'A worker with this email already exists.'},409);
  const id=crypto.randomUUID(),pw=await pbkdf2Hash(password,null,100000),gpsTok=makeGpsToken();
  await env.DB.prepare("INSERT INTO staff_users(id,full_name,email,phone,role,divisions,availability,is_active,password_hash,password_salt,password_iterations,gps_token) VALUES(?,?,?,?,?,?,'available',1,?,?,?,?)").bind(id,fullName,email,phone,role,divisions,pw.hash,pw.salt,pw.iterations,gpsTok).run();
  await logAdminAudit(env,req,'staff_created','staff',id,'Created worker '+fullName+' ('+role+')');
  return res({ok:true,id,gps_token:gpsTok},201);
}
const stfM=u.pathname.match(/^\/admin-api\/staff\/([^/]+)$/);
if(stfM&&req.method==='PATCH'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const row=await env.DB.prepare('SELECT * FROM staff_users WHERE id=?').bind(stfM[1]).first();
  if(!row)return res({error:'Worker not found.'},404);
  const fullName=b.full_name!==undefined?(clean(b.full_name,120)||row.full_name):row.full_name;
  const phone=b.phone!==undefined?(clean(b.phone,40)||null):row.phone;
  const role=b.role!==undefined&&STAFF_ROLES.includes(b.role)?b.role:row.role;
  const divisions=b.divisions!==undefined?(clean(b.divisions,200)||'all'):row.divisions;
  const availability=b.availability!==undefined&&STAFF_AVAIL.includes(b.availability)?b.availability:row.availability;
  const availNote=b.availability_note!==undefined?clean(b.availability_note,300):row.availability_note;
  const isActive=b.is_active!==undefined?(b.is_active?1:0):row.is_active;
  if(typeof b.password==='string'&&b.password.length>0){
    if(b.password.length<8||b.password.length>128)return res({error:'New password must be 8–128 characters.'},400);
    const pw=await pbkdf2Hash(b.password,null,100000);
    await env.DB.prepare('UPDATE staff_users SET full_name=?,phone=?,role=?,divisions=?,availability=?,availability_note=?,is_active=?,password_hash=?,password_salt=?,password_iterations=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(fullName,phone,role,divisions,availability,availNote,isActive,pw.hash,pw.salt,pw.iterations,row.id).run();
    await env.DB.prepare('UPDATE staff_sessions SET revoked_at=CURRENT_TIMESTAMP WHERE staff_id=? AND revoked_at IS NULL').bind(row.id).run();
    await logAdminAudit(env,req,'staff_password_reset','staff',row.id,'Reset password & revoked sessions for '+row.full_name);
  }else{
    await env.DB.prepare('UPDATE staff_users SET full_name=?,phone=?,role=?,divisions=?,availability=?,availability_note=?,is_active=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(fullName,phone,role,divisions,availability,availNote,isActive,row.id).run();
    if(!isActive)await env.DB.prepare('UPDATE staff_sessions SET revoked_at=CURRENT_TIMESTAMP WHERE staff_id=? AND revoked_at IS NULL').bind(row.id).run();
    if(b.is_active!==undefined)await logAdminAudit(env,req,isActive?'staff_activated':'staff_disabled','staff',row.id,(isActive?'Activated ':'Disabled ')+row.full_name);
  }
  return res({ok:true});
}


if(u.pathname==='/admin-api/team/locations'&&req.method==='GET'){
  const out=await env.DB.prepare("SELECT u.id,u.full_name,u.email,u.phone,u.role,u.divisions,u.availability,u.availability_note,u.is_active,u.gps_token,u.gps_sharing,u.last_lat,u.last_lng,u.last_accuracy,u.last_speed_kmh,u.last_heading,u.last_battery,u.last_gps_source,u.last_gps_at,u.mission_origin_name,u.mission_origin_lat,u.mission_origin_lng,u.mission_target_name,u.mission_target_lat,u.mission_target_lng,u.mission_assignment_id,u.mission_updated_at,u.mission_arrived_at,(SELECT a.title FROM staff_assignments a WHERE a.id=u.mission_assignment_id LIMIT 1) mission_title,(SELECT a.assignment_number FROM staff_assignments a WHERE a.id=u.mission_assignment_id LIMIT 1) mission_number FROM staff_users u WHERE u.is_active=1 ORDER BY CASE WHEN u.last_gps_at IS NOT NULL THEN 0 ELSE 1 END, u.last_gps_at DESC, u.full_name ASC LIMIT 200").all();
  return res({items:out.results||[],traccar_url:API_ORIGIN+'/gps/traccar',server_time:new Date().toISOString()});
}
const trailM=u.pathname.match(/^\/admin-api\/team\/locations\/([^/]+)\/trail$/);
if(trailM&&req.method==='GET'){
  const hrs=Math.max(1,Math.min(168,parseInt(u.searchParams.get('hours')||'24',10)||24));
  const since=new Date(Date.now()-hrs*3600000).toISOString();
  const out=await env.DB.prepare("SELECT lat,lng,accuracy,speed_kmh,heading,battery,source,recorded_at FROM staff_locations WHERE staff_id=? AND recorded_at>=? ORDER BY recorded_at ASC LIMIT 600").bind(trailM[1],since).all();
  return res({items:out.results||[],hours:hrs});
}
const stfMissionM=u.pathname.match(/^\/admin-api\/staff\/([^/]+)\/(mission|gps-token)$/);
if(stfMissionM&&stfMissionM[2]==='mission'&&req.method==='PATCH'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const row=await env.DB.prepare('SELECT id,full_name,email,phone FROM staff_users WHERE id=?').bind(stfMissionM[1]).first();
  if(!row)return res({error:'Worker not found.'},404);
  if(b.clear){
    await env.DB.prepare('UPDATE staff_users SET mission_origin_name=NULL,mission_origin_lat=NULL,mission_origin_lng=NULL,mission_target_name=NULL,mission_target_lat=NULL,mission_target_lng=NULL,mission_assignment_id=NULL,mission_arrived_at=NULL,mission_updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(row.id).run();
    return res({ok:true,cleared:true});
  }
  const oName=clean(b.origin_name,120)||null,oLat=parseCoord(b.origin_lat,-90,90),oLng=parseCoord(b.origin_lng,-180,180);
  const tName=clean(b.target_name,120)||null,tLat=parseCoord(b.target_lat,-90,90),tLng=parseCoord(b.target_lng,-180,180);
  if(!tName||tLat===null||tLng===null)return res({error:'Mission destination name and valid coordinates are required.'},400);
  await env.DB.prepare('UPDATE staff_users SET mission_origin_name=?,mission_origin_lat=?,mission_origin_lng=?,mission_target_name=?,mission_target_lat=?,mission_target_lng=?,mission_arrived_at=NULL,mission_updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(oName,oLat,oLng,tName,tLat,tLng,row.id).run();
  await logAdminAudit(env,req,'mission_updated','staff',row.id,'Set mission target: '+(oName?oName+' -> ':'')+tName);
  let emailRes={sent:false,skipped:true};
  if(b.notify_worker!==false&&row.email){
    const m=formatMissionEmail(row,oName,tName,tLat,tLng);
    emailRes=await sendGmail(env,row.email,m.subj,m.body);
  }
  return res({ok:true,email_sent:!!emailRes.sent,email_error:emailRes.sent?null:(emailRes.error||null)});
}
if(stfMissionM&&stfMissionM[2]==='gps-token'&&req.method==='POST'){
  const row=await env.DB.prepare('SELECT id FROM staff_users WHERE id=?').bind(stfMissionM[1]).first();
  if(!row)return res({error:'Worker not found.'},404);
  const nextTok=makeGpsToken();
  await env.DB.prepare('UPDATE staff_users SET gps_token=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(nextTok,row.id).run();
  await logAdminAudit(env,req,'gps_token_rotated','staff',row.id,'Rotated background GPS token');
  return res({ok:true,gps_token:nextTok,traccar_url:API_ORIGIN+'/gps/traccar'});
}
if(u.pathname==='/admin-api/assignments'&&req.method==='GET'){
  const out=await env.DB.prepare("SELECT a.*,u.full_name staff_name,u.role staff_role,u.phone staff_phone,u.email staff_email,u.availability staff_availability,b.booking_number,b.status booking_status,e.subject enquiry_subject,(SELECT COUNT(*) FROM staff_checkins c WHERE c.assignment_id=a.id) checkin_count FROM staff_assignments a JOIN staff_users u ON u.id=a.staff_id LEFT JOIN bookings b ON b.id=a.booking_id LEFT JOIN enquiries e ON e.id=a.enquiry_id ORDER BY a.created_at DESC LIMIT 200").all();
  const items=(out.results||[]).map(a=>{let checklist=[];try{checklist=JSON.parse(a.checklist_json||'[]')}catch{}return {...a,checklist}});
  return res({items});
}
if(u.pathname==='/admin-api/assignments'&&req.method==='POST'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const staffId=clean(b.staff_id,80);
  if(!staffId)return res({error:'Select a worker to assign.'},400);
  const w=await env.DB.prepare('SELECT id,full_name,email,phone FROM staff_users WHERE id=?').bind(staffId).first();
  if(!w)return res({error:'Worker not found.'},404);
  const bookingId=clean(b.booking_id,80)||null,enquiryId=clean(b.enquiry_id,80)||null;
  let guestName=clean(b.guest_name,120)||null,guestContact=clean(b.guest_contact,160)||null;
  let startDate=clean(b.start_date,20)||null,endDate=clean(b.end_date,20)||null;
  let division=clean(b.division,40)||'travel';
  if(bookingId){
    const bk=await env.DB.prepare('SELECT b.*,c.full_name,c.email,c.phone FROM bookings b JOIN customers c ON c.id=b.customer_id WHERE b.id=?').bind(bookingId).first();
    if(bk){
      if(!guestName)guestName=bk.full_name;
      if(!guestContact)guestContact=bk.phone||bk.email||null;
      if(!startDate)startDate=bk.start_date;
      if(!endDate)endDate=bk.end_date;
      if(!b.division)division=bk.booking_type||'travel';
    }
  }else if(enquiryId){
    const enq=await env.DB.prepare('SELECT e.*,c.full_name,c.email,c.phone FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id WHERE e.id=?').bind(enquiryId).first();
    if(enq){
      if(!guestName)guestName=enq.full_name||null;
      if(!guestContact)guestContact=enq.phone||enq.email||null;
      if(!b.division&&enq.division_id)division=enq.division_id;
    }
  }
  const title=clean(b.title,180);
  if(!title)return res({error:'Job / trip title is required.'},400);
  if(startDate&&!b.force_overlap){
    const chkEnd=endDate&&endDate>=startDate?endDate:startDate;
    const chk=await checkResourceConflicts(env,{resourceType:'staff',resourceId:staffId,startDate,endDate:chkEnd,quantity:1});
    if(chk.hasConflict){
      const c0=chk.conflicts[0];
      return res({error:w.full_name+' is already scheduled on '+(c0?`${c0.title} (${c0.start_date}${c0.end_date&&c0.end_date!==c0.start_date?' -> '+c0.end_date:''})`:'overlapping dates')+'. Confirm override to dispatch anyway.',code:'STAFF_CONFLICT',conflicts:chk.conflicts},409);
    }
  }
  const guestCount=Math.max(1,Math.min(500,parseInt(b.guest_count,10)||1));
  const routeLoc=clean(b.route_location,240)||null,pickup=clean(b.pickup_point,180)||null;
  const briefNotes=clean(b.brief_notes,3000);
  let checklist=defaultChecklist(division);
  if(Array.isArray(b.checklist)&&b.checklist.length){
    checklist=b.checklist.slice(0,25).map((it,i)=>({id:'c'+(i+1),label:clean(typeof it==='string'?it:it.label,180),done:!!(typeof it==='object'&&it.done)})).filter(x=>x.label);
  }
  const oName=clean(b.origin_name,120)||null,oLat=parseCoord(b.origin_lat,-90,90),oLng=parseCoord(b.origin_lng,-180,180);
  const tName=clean(b.target_name,120)||null,tLat=parseCoord(b.target_lat,-90,90),tLng=parseCoord(b.target_lng,-180,180);
  const id=crypto.randomUUID(),num=stampNum('SBL-JOB-');
  await env.DB.prepare("INSERT INTO staff_assignments(id,assignment_number,staff_id,booking_id,enquiry_id,division,title,guest_name,guest_contact,guest_count,route_location,pickup_point,start_date,end_date,status,checklist_json,brief_notes,origin_name,origin_lat,origin_lng,target_name,target_lat,target_lng) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,'assigned',?,?,?,?,?,?,?,?)").bind(id,num,staffId,bookingId,enquiryId,division,title,guestName,guestContact,guestCount,routeLoc||(oName&&tName?oName+' -> '+tName:tName),pickup,startDate,endDate,JSON.stringify(checklist),briefNotes,oName,oLat,oLng,tName,tLat,tLng).run();
  if(tName&&tLat!==null&&tLng!==null){
    await env.DB.prepare("UPDATE staff_users SET mission_origin_name=?,mission_origin_lat=?,mission_origin_lng=?,mission_target_name=?,mission_target_lat=?,mission_target_lng=?,mission_assignment_id=?,mission_arrived_at=NULL,mission_updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(oName,oLat,oLng,tName,tLat,tLng,id,staffId).run();
  }
  await env.DB.prepare("INSERT INTO staff_checkins(id,assignment_id,staff_id,checkin_type,message) VALUES(?,?,?,'dispatched',?)").bind(crypto.randomUUID(),id,staffId,'Dispatched by Admin to '+w.full_name+(tName?' (Target: '+tName+')':'')).run();
  await logAdminAudit(env,req,'assignment_dispatched','assignment',id,'Dispatched '+num+' ('+title+') to '+w.full_name);
  let emailRes={sent:false,skipped:true};
  if(b.notify_worker!==false&&w.email){
    const em=formatDispatchEmail(w,{assignment_number:num,title,division,start_date:startDate,end_date:endDate,guest_name:guestName,guest_contact:guestContact,guest_count:guestCount,pickup_point:pickup,route_location:routeLoc,origin_name:oName,target_name:tName,target_lat:tLat,target_lng:tLng,brief_notes:briefNotes});
    emailRes=await sendGmail(env,w.email,em.subj,em.body);
  }
  return res({ok:true,id,assignment_number:num,email_sent:!!emailRes.sent,email_error:emailRes.sent?null:(emailRes.error||null)},201);
}
const admAsgnM=u.pathname.match(/^\/admin-api\/assignments\/([^/]+)(\/checkins|\/notify)?$/);
if(admAsgnM&&req.method==='POST'&&admAsgnM[2]==='/notify'){
  const row=await env.DB.prepare('SELECT a.*,u.full_name,u.email,u.phone FROM staff_assignments a JOIN staff_users u ON u.id=a.staff_id WHERE a.id=?').bind(admAsgnM[1]).first();
  if(!row)return res({error:'Assignment not found.'},404);
  if(!row.email)return res({error:'Worker has no email address.'},400);
  const em=formatDispatchEmail({full_name:row.full_name,email:row.email,phone:row.phone},row);
  const out=await sendGmail(env,row.email,em.subj,em.body);
  if(out.sent)await logAdminAudit(env,req,'dispatch_notified','assignment',row.id,'Re-sent dispatch email for '+row.assignment_number+' to '+row.full_name);
  return res({ok:!!out.sent,email_sent:!!out.sent,error:out.sent?null:(out.error||'Email not sent.')},out.sent?200:502);
}
if(admAsgnM&&req.method==='GET'&&admAsgnM[2]==='/checkins'){
  const out=await env.DB.prepare('SELECT c.*,u.full_name staff_name FROM staff_checkins c LEFT JOIN staff_users u ON u.id=c.staff_id WHERE c.assignment_id=? ORDER BY c.created_at DESC LIMIT 100').bind(admAsgnM[1]).all();
  return res({items:out.results||[]});
}
if(admAsgnM&&req.method==='PATCH'&&!admAsgnM[2]){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const row=await env.DB.prepare('SELECT * FROM staff_assignments WHERE id=?').bind(admAsgnM[1]).first();
  if(!row)return res({error:'Assignment not found.'},404);
  const staffId=b.staff_id!==undefined?(clean(b.staff_id,80)||row.staff_id):row.staff_id;
  const status=b.status!==undefined&&ASGN_STATUSES.includes(b.status)?b.status:row.status;
  const briefNotes=b.brief_notes!==undefined?clean(b.brief_notes,3000):row.brief_notes;
  const routeLoc=b.route_location!==undefined?(clean(b.route_location,240)||null):row.route_location;
  const pickup=b.pickup_point!==undefined?(clean(b.pickup_point,180)||null):row.pickup_point;
  await env.DB.prepare('UPDATE staff_assignments SET staff_id=?,status=?,brief_notes=?,route_location=?,pickup_point=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(staffId,status,briefNotes,routeLoc,pickup,row.id).run();
  if(status!==row.status){
    await syncBookingFromAssignment(env,row,status);
    await env.DB.prepare("INSERT INTO staff_checkins(id,assignment_id,staff_id,checkin_type,message) VALUES(?,?,?,'status',?)").bind(crypto.randomUUID(),row.id,staffId,'Admin updated status to '+status.replace(/_/g,' ')).run();
  }
  return res({ok:true});
}


/* ===== ADMIN MEDIA EQUIPMENT INVENTORY ===== */
if(u.pathname==='/admin-api/equipment'&&req.method==='GET'){
  const out=await env.DB.prepare("SELECT * FROM media_equipment ORDER BY sort_order ASC, category ASC, name_en ASC LIMIT 300").all();
  return res({items:out.results||[]});
}
if(u.pathname==='/admin-api/equipment'&&req.method==='POST'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const nameEn=clean(b.name_en,160),nameAr=clean(b.name_ar,160)||nameEn;
  const cat=EQ_CATS.includes(b.category)?b.category:'cameras';
  const sku=(clean(b.sku,40)||('EQ-'+crypto.randomUUID().slice(0,6))).toUpperCase();
  if(nameEn.length<2)return res({error:'Equipment name is required.'},400);
  const id='eq-'+crypto.randomUUID().slice(0,10);
  const qtyTot=Math.max(1,Math.min(99,parseInt(b.quantity_total,10)||1));
  const qtyAv=Math.max(0,Math.min(qtyTot,parseInt(b.quantity_available??qtyTot,10)||0));
  const rate=minorInt(b.daily_rate_minor??0);
  const cur=CURRENCIES.includes(b.currency)?b.currency:'LYD';
  const st=EQ_STATUSES.includes(b.availability_status)?b.availability_status:'available';
  const imgUrl=clean(b.image_url||'',500)||null;
  await env.DB.prepare("INSERT INTO media_equipment(id,sku,category,name_en,name_ar,brand,specs_en,specs_ar,daily_rate_minor,operator_rate_minor,currency,show_price,quantity_total,quantity_available,availability_status,requires_permit,requires_operator,is_published,sort_order,image_url) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,sku,cat,nameEn,nameAr,clean(b.brand,80),clean(b.specs_en,400),clean(b.specs_ar,400),Number.isNaN(rate)?0:rate,minorInt(b.operator_rate_minor??0)||0,cur,b.show_price?1:0,qtyTot,qtyAv,st,b.requires_permit?1:0,b.requires_operator?1:0,b.is_published===false?0:1,parseInt(b.sort_order,10)||100,imgUrl).run();
  return res({ok:true,id,sku},201);
}
const aeqM=u.pathname.match(/^\/admin-api\/equipment\/([^/]+)$/);
if(aeqM&&req.method==='PATCH'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const row=await env.DB.prepare("SELECT * FROM media_equipment WHERE id=?").bind(aeqM[1]).first();
  if(!row)return res({error:'Equipment item not found.'},404);
  const nameEn=b.name_en!==undefined?(clean(b.name_en,160)||row.name_en):row.name_en;
  const nameAr=b.name_ar!==undefined?(clean(b.name_ar,160)||row.name_ar):row.name_ar;
  const cat=b.category!==undefined&&EQ_CATS.includes(b.category)?b.category:row.category;
  const brand=b.brand!==undefined?clean(b.brand,80):row.brand;
  const specsEn=b.specs_en!==undefined?clean(b.specs_en,400):row.specs_en;
  const specsAr=b.specs_ar!==undefined?clean(b.specs_ar,400):row.specs_ar;
  const rate=b.daily_rate_minor!==undefined?minorInt(b.daily_rate_minor):row.daily_rate_minor;
  const cur=b.currency!==undefined&&CURRENCIES.includes(b.currency)?b.currency:row.currency;
  const showPrice=b.show_price!==undefined?(b.show_price?1:0):row.show_price;
  const qtyTot=b.quantity_total!==undefined?Math.max(1,Math.min(99,parseInt(b.quantity_total,10)||1)):row.quantity_total;
  const qtyAv=b.quantity_available!==undefined?Math.max(0,Math.min(99,parseInt(b.quantity_available,10)||0)):row.quantity_available;
  const st=b.availability_status!==undefined&&EQ_STATUSES.includes(b.availability_status)?b.availability_status:row.availability_status;
  const reqPerm=b.requires_permit!==undefined?(b.requires_permit?1:0):row.requires_permit;
  const reqOp=b.requires_operator!==undefined?(b.requires_operator?1:0):row.requires_operator;
  const pub=b.is_published!==undefined?(b.is_published?1:0):row.is_published;
  const imgUrl=b.image_url!==undefined?(clean(b.image_url||'',500)||null):row.image_url;
  await env.DB.prepare("UPDATE media_equipment SET category=?,name_en=?,name_ar=?,brand=?,specs_en=?,specs_ar=?,daily_rate_minor=?,operator_rate_minor=?,currency=?,show_price=?,quantity_total=?,quantity_available=?,availability_status=?,requires_permit=?,requires_operator=?,is_published=?,image_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(cat,nameEn,nameAr,brand,specsEn,specsAr,Number.isNaN(rate)?row.daily_rate_minor:rate,b.operator_rate_minor!==undefined?(minorInt(b.operator_rate_minor)||0):(row.operator_rate_minor||0),cur,showPrice,qtyTot,qtyAv,st,reqPerm,reqOp,pub,imgUrl,row.id).run();
  return res({ok:true});
}
if(aeqM&&req.method==='DELETE'){
  await env.DB.prepare("DELETE FROM media_equipment WHERE id=?").bind(aeqM[1]).run();
  return res({ok:true});
}


/* ===== ADMIN MOBILITY VEHICLE FLEET ===== */
if(u.pathname==='/admin-api/vehicles'&&req.method==='GET'){
  const out=await env.DB.prepare("SELECT * FROM mobility_vehicles ORDER BY sort_order ASC, category ASC, name_en ASC LIMIT 300").all();
  return res({items:out.results||[]});
}
if(u.pathname==='/admin-api/vehicles'&&req.method==='POST'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const nameEn=clean(b.name_en,160),nameAr=clean(b.name_ar,160)||nameEn;
  const cat=VEH_CATS.includes(b.category)?b.category:'suv';
  const sku=(clean(b.sku,40)||('VEH-'+crypto.randomUUID().slice(0,6))).toUpperCase();
  if(nameEn.length<2)return res({error:'Vehicle name is required.'},400);
  const id='veh-'+crypto.randomUUID().slice(0,10);
  const seats=Math.max(1,Math.min(60,parseInt(b.seats,10)||4));
  const trans=b.transmission==='manual'?'manual':'automatic';
  const drive=clean(b.drivetrain,20)||'2WD';
  const qtyTot=Math.max(1,Math.min(99,parseInt(b.quantity_total,10)||1));
  const qtyAv=Math.max(0,Math.min(qtyTot,parseInt(b.quantity_available??qtyTot,10)||0));
  const rate=minorInt(b.daily_rate_minor??0);
  const cur=CURRENCIES.includes(b.currency)?b.currency:'LYD';
  const st=VEH_STATUSES.includes(b.availability_status)?b.availability_status:'available';
  const imgUrl=clean(b.image_url||'',500)||null;
  await env.DB.prepare("INSERT INTO mobility_vehicles(id,sku,category,name_en,name_ar,brand,seats,transmission,drivetrain,specs_en,specs_ar,daily_rate_minor,driver_rate_minor,currency,show_price,quantity_total,quantity_available,availability_status,self_drive_allowed,is_published,sort_order,image_url) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,sku,cat,nameEn,nameAr,clean(b.brand,80),seats,trans,drive,clean(b.specs_en,400),clean(b.specs_ar,400),Number.isNaN(rate)?0:rate,minorInt(b.driver_rate_minor??0)||0,cur,b.show_price?1:0,qtyTot,qtyAv,st,b.self_drive_allowed===false?0:1,b.is_published===false?0:1,parseInt(b.sort_order,10)||100,imgUrl).run();
  return res({ok:true,id,sku},201);
}
const avM=u.pathname.match(/^\/admin-api\/vehicles\/([^/]+)$/);
if(avM&&req.method==='PATCH'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const row=await env.DB.prepare("SELECT * FROM mobility_vehicles WHERE id=?").bind(avM[1]).first();
  if(!row)return res({error:'Vehicle not found.'},404);
  const nameEn=b.name_en!==undefined?(clean(b.name_en,160)||row.name_en):row.name_en;
  const nameAr=b.name_ar!==undefined?(clean(b.name_ar,160)||row.name_ar):row.name_ar;
  const cat=b.category!==undefined&&VEH_CATS.includes(b.category)?b.category:row.category;
  const brand=b.brand!==undefined?clean(b.brand,80):row.brand;
  const seats=b.seats!==undefined?Math.max(1,Math.min(60,parseInt(b.seats,10)||row.seats)):row.seats;
  const trans=b.transmission!==undefined?(b.transmission==='manual'?'manual':'automatic'):row.transmission;
  const drive=b.drivetrain!==undefined?clean(b.drivetrain,20):row.drivetrain;
  const specsEn=b.specs_en!==undefined?clean(b.specs_en,400):row.specs_en;
  const specsAr=b.specs_ar!==undefined?clean(b.specs_ar,400):row.specs_ar;
  const rate=b.daily_rate_minor!==undefined?minorInt(b.daily_rate_minor):row.daily_rate_minor;
  const cur=b.currency!==undefined&&CURRENCIES.includes(b.currency)?b.currency:row.currency;
  const showPrice=b.show_price!==undefined?(b.show_price?1:0):row.show_price;
  const qtyTot=b.quantity_total!==undefined?Math.max(1,Math.min(99,parseInt(b.quantity_total,10)||1)):row.quantity_total;
  const qtyAv=b.quantity_available!==undefined?Math.max(0,Math.min(99,parseInt(b.quantity_available,10)||0)):row.quantity_available;
  const st=b.availability_status!==undefined&&VEH_STATUSES.includes(b.availability_status)?b.availability_status:row.availability_status;
  const selfDrive=b.self_drive_allowed!==undefined?(b.self_drive_allowed?1:0):row.self_drive_allowed;
  const pub=b.is_published!==undefined?(b.is_published?1:0):row.is_published;
  const imgUrl=b.image_url!==undefined?(clean(b.image_url||'',500)||null):row.image_url;
  await env.DB.prepare("UPDATE mobility_vehicles SET category=?,name_en=?,name_ar=?,brand=?,seats=?,transmission=?,drivetrain=?,specs_en=?,specs_ar=?,daily_rate_minor=?,driver_rate_minor=?,currency=?,show_price=?,quantity_total=?,quantity_available=?,availability_status=?,self_drive_allowed=?,is_published=?,image_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(cat,nameEn,nameAr,brand,seats,trans,drive,specsEn,specsAr,Number.isNaN(rate)?row.daily_rate_minor:rate,b.driver_rate_minor!==undefined?(minorInt(b.driver_rate_minor)||0):(row.driver_rate_minor||0),cur,showPrice,qtyTot,qtyAv,st,selfDrive,pub,imgUrl,row.id).run();
  return res({ok:true});
}
if(avM&&req.method==='DELETE'){
  await env.DB.prepare("DELETE FROM mobility_vehicles WHERE id=?").bind(avM[1]).run();
  return res({ok:true});
}

/* ===== ADMIN GOOGLE DRIVE UPLOADS & PRIVATE FILE VIEWER ===== */
if(u.pathname==='/admin-api/catalog/upload'&&req.method==='POST'){
  try{
    const up=await parseUploadFile(req,{allowedMimes:ALLOWED_IMAGE_MIMES,maxBytes:5*1024*1024});
    const entityTypeRaw=clean(String(up.fd.get('entity_type')||'catalog'),30);
    const entityType=['vehicle','equipment'].includes(entityTypeRaw)?entityTypeRaw:'catalog';
    const entityId=clean(String(up.fd.get('entity_id')||''),80)||null;
    const fileId=crypto.randomUUID();
    const driveName=entityType.toUpperCase()+'_'+(entityId?entityId.slice(0,14)+'_':'')+fileId.slice(0,6)+'_'+up.safeName;
    const saved=await uploadToGoogleDrive(env,{bytes:up.bytes,driveName,mimeType:up.mimeType,folderKey:'catalog'});
    await env.DB.prepare('INSERT INTO uploaded_files(id,drive_file_id,folder_key,entity_type,entity_id,label,original_name,mime_type,size_bytes,is_public,uploaded_by) VALUES(?,?,?,?,?,?,?,?,?,1,?)').bind(fileId,saved.driveFileId,'catalog',entityType,entityId,'catalog_photo',up.originalName,up.mimeType,saved.size,'admin').run();
    const imageUrl=API_ORIGIN+'/api/media/'+fileId;
    if(entityId&&entityType==='vehicle'){
      await env.DB.prepare('UPDATE mobility_vehicles SET image_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(imageUrl,entityId).run();
    }else if(entityId&&entityType==='equipment'){
      await env.DB.prepare('UPDATE media_equipment SET image_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(imageUrl,entityId).run();
    }
    await logAdminAudit(env,req,'catalog_photo_uploaded',entityType,entityId||fileId,'Uploaded '+up.originalName+' to Google Drive Catalog Photos');
    return res({ok:true,id:fileId,image_url:imageUrl,original_name:up.originalName},201);
  }catch(e){console.error('catalog-upload',e);return res({error:clean(e?.message||'Could not upload photo.',260)},e?.status||502)}
}
if(u.pathname==='/admin-api/files'&&req.method==='GET'){
  const et=clean(u.searchParams.get('entity_type'),30);
  const eid=clean(u.searchParams.get('entity_id'),80);
  const out=await env.DB.prepare("SELECT id,folder_key,entity_type,entity_id,label,original_name,mime_type,size_bytes,is_public,uploaded_by,created_at FROM uploaded_files WHERE (?='' OR entity_type=?) AND (?='' OR entity_id=?) ORDER BY created_at DESC LIMIT 100").bind(et,et,eid,eid).all();
  return res({items:out.results||[]});
}
const afM=u.pathname.match(/^\/admin-api\/files\/([^/]+)$/);
if(afM&&req.method==='GET'){
  const row=await env.DB.prepare('SELECT * FROM uploaded_files WHERE id=? LIMIT 1').bind(afM[1]).first();
  if(!row)return res({error:'File not found.'},404);
  return await streamFromGoogleDrive(env,row,reqCors,{isPublic:false});
}

/* ===== ADMIN AVAILABILITY CALENDAR & RESERVATIONS ===== */
if(u.pathname==='/admin-api/schedule'&&req.method==='GET'){
  const mRaw=clean(u.searchParams.get('month'),7);
  const now=new Date();
  const ym=/^\d{4}-\d{2}$/.test(mRaw)?mRaw:(now.getUTCFullYear()+'-'+String(now.getUTCMonth()+1).padStart(2,'0'));
  const [yy,mm]=ym.split('-').map(Number);
  const dim=new Date(Date.UTC(yy,mm,0)).getUTCDate();
  const mStart=ym+'-01',mEnd=ym+'-'+String(dim).padStart(2,'0');
  const [vehicles,equipment,staff,reservations,assignments,bookings]=await Promise.all([
    env.DB.prepare("SELECT id,sku,name_en,category,quantity_total,quantity_available,availability_status FROM mobility_vehicles ORDER BY sort_order ASC, name_en ASC LIMIT 200").all(),
    env.DB.prepare("SELECT id,sku,name_en,category,quantity_total,quantity_available,availability_status FROM media_equipment ORDER BY sort_order ASC, name_en ASC LIMIT 200").all(),
    env.DB.prepare("SELECT id,full_name,role,availability FROM staff_users WHERE is_active=1 ORDER BY full_name ASC LIMIT 200").all(),
    env.DB.prepare("SELECT r.*,b.booking_number FROM resource_reservations r LEFT JOIN bookings b ON b.id=r.booking_id WHERE r.start_date<=? AND r.end_date>=? ORDER BY r.start_date ASC LIMIT 400").bind(mEnd,mStart).all(),
    env.DB.prepare("SELECT a.id,a.assignment_number,a.staff_id,a.booking_id,a.division,a.title,a.guest_name,a.start_date,COALESCE(a.end_date,a.start_date) end_date,a.status,u.full_name staff_name FROM staff_assignments a JOIN staff_users u ON u.id=a.staff_id WHERE a.status!='cancelled' AND a.start_date IS NOT NULL AND a.start_date<=? AND COALESCE(a.end_date,a.start_date)>=? ORDER BY a.start_date ASC LIMIT 300").bind(mEnd,mStart).all(),
    env.DB.prepare("SELECT b.id,b.booking_number,b.booking_type,b.start_date,b.end_date,b.status,c.full_name FROM bookings b JOIN customers c ON c.id=b.customer_id WHERE b.status NOT IN ('cancelled','completed') ORDER BY COALESCE(b.start_date,b.created_at) ASC LIMIT 120").all()
  ]);
  return res({month:ym,monthStart:mStart,monthEnd:mEnd,daysInMonth:dim,vehicles:vehicles.results||[],equipment:equipment.results||[],staff:staff.results||[],reservations:reservations.results||[],assignments:assignments.results||[],bookings:bookings.results||[]});
}
if(u.pathname==='/admin-api/schedule/check'&&req.method==='POST'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const rt=clean(b.resource_type,20),rid=clean(b.resource_id,80);
  const sd=clean(b.start_date,10),ed=clean(b.end_date||b.start_date,10);
  const qty=Math.max(1,Math.min(99,parseInt(b.quantity,10)||1));
  if(!RES_TYPES.includes(rt)||!rid)return res({error:'Select a valid resource.'},400);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(sd)||!/^\d{4}-\d{2}-\d{2}$/.test(ed)||ed<sd)return res({error:'Select valid start and end dates.'},400);
  const chk=await checkResourceConflicts(env,{resourceType:rt,resourceId:rid,startDate:sd,endDate:ed,quantity:qty,excludeId:clean(b.exclude_id,80)||null});
  if(chk.notFound)return res({error:'Resource not found.'},404);
  return res({ok:true,...chk});
}
if(u.pathname==='/admin-api/schedule/reservations'&&req.method==='POST'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const rt=clean(b.resource_type,20),rid=clean(b.resource_id,80);
  const title=clean(b.title,180),custName=clean(b.customer_name,120),notes=clean(b.notes,1000);
  const sd=clean(b.start_date,10),ed=clean(b.end_date||b.start_date,10);
  const qty=rt==='staff'?1:Math.max(1,Math.min(99,parseInt(b.quantity,10)||1));
  const status=RES_STATUSES.includes(b.status)?b.status:'confirmed';
  const bookingId=clean(b.booking_id,80)||null;
  if(!RES_TYPES.includes(rt)||!rid)return res({error:'Select a valid resource.'},400);
  if(title.length<2)return res({error:'Reservation title / trip name is required.'},400);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(sd)||!/^\d{4}-\d{2}-\d{2}$/.test(ed)||ed<sd)return res({error:'End date must be on or after start date.'},400);
  const chk=await checkResourceConflicts(env,{resourceType:rt,resourceId:rid,startDate:sd,endDate:ed,quantity:qty});
  if(chk.notFound)return res({error:'Resource not found.'},404);
  if(status!=='cancelled'&&status!=='completed'&&chk.hasConflict&&!b.force_override){
    return res({error:`Double-booking blocked: ${chk.resourceName} has only ${chk.remainingQty} of ${chk.totalCapacity} available between ${sd} and ${ed}.`,code:'RESOURCE_CONFLICT',...chk},409);
  }
  const id=crypto.randomUUID();
  await env.DB.prepare('INSERT INTO resource_reservations(id,resource_type,resource_id,booking_id,title,customer_name,start_date,end_date,quantity,status,notes,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,rt,rid,bookingId,title,custName,sd,ed,qty,status,notes,'admin').run();
  await logAdminAudit(env,req,'resource_reserved',rt,rid,`Reserved ${chk.resourceName} (x${qty}) ${sd} -> ${ed} for ${title}`);
  return res({ok:true,id,resourceName:chk.resourceName},201);
}
const resvM=u.pathname.match(/^\/admin-api\/schedule\/reservations\/([^/]+)$/);
if(resvM&&req.method==='PATCH'){
  let b;try{b=await req.json()}catch{return res({error:'Invalid JSON'},400)}
  const row=await env.DB.prepare('SELECT * FROM resource_reservations WHERE id=?').bind(resvM[1]).first();
  if(!row)return res({error:'Reservation not found.'},404);
  const status=b.status!==undefined?(RES_STATUSES.includes(b.status)?b.status:row.status):row.status;
  const sd=b.start_date!==undefined?clean(b.start_date,10):row.start_date;
  const ed=b.end_date!==undefined?clean(b.end_date,10):row.end_date;
  const qty=b.quantity!==undefined?(row.resource_type==='staff'?1:Math.max(1,Math.min(99,parseInt(b.quantity,10)||1))):row.quantity;
  const title=b.title!==undefined?(clean(b.title,180)||row.title):row.title;
  const notes=b.notes!==undefined?clean(b.notes,1000):row.notes;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(sd)||!/^\d{4}-\d{2}-\d{2}$/.test(ed)||ed<sd)return res({error:'Invalid date range.'},400);
  if(['tentative','confirmed','active'].includes(status)&&!b.force_override){
    const chk=await checkResourceConflicts(env,{resourceType:row.resource_type,resourceId:row.resource_id,startDate:sd,endDate:ed,quantity:qty,excludeId:row.id});
    if(chk.hasConflict)return res({error:`Conflict: ${chk.resourceName} only has ${chk.remainingQty} of ${chk.totalCapacity} free during ${sd} -> ${ed}.`,code:'RESOURCE_CONFLICT',...chk},409);
  }
  await env.DB.prepare('UPDATE resource_reservations SET title=?,start_date=?,end_date=?,quantity=?,status=?,notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(title,sd,ed,qty,status,notes,row.id).run();
  return res({ok:true});
}
if(resvM&&req.method==='DELETE'){
  const row=await env.DB.prepare('SELECT id,resource_type,resource_id,title FROM resource_reservations WHERE id=?').bind(resvM[1]).first();
  if(!row)return res({error:'Reservation not found.'},404);
  await env.DB.prepare('DELETE FROM resource_reservations WHERE id=?').bind(row.id).run();
  await logAdminAudit(env,req,'reservation_deleted',row.resource_type,row.resource_id,'Removed reservation: '+row.title);
  return res({ok:true});
}

/* ===== ADMIN ANALYTICS & EXCEL-READY CSV EXPORTS ===== */
if(u.pathname==='/admin-api/analytics'&&req.method==='GET'){
  const range=clean(u.searchParams.get('range'),12)||'all';
  const daysMap={'30d':30,'90d':90,'12m':365};
  const sinceIso=daysMap[range]?new Date(Date.now()-daysMap[range]*86400000).toISOString():'1970-01-01T00:00:00.000Z';
  const [payByCur,bkByCur,qByCur,funnelRow,divEnq,divBk,evisaSt,evisaNat,monthlyEnq,monthlyBk,monthlyEv,monthlyRev,opsStats]=await Promise.all([
    env.DB.prepare("SELECT currency,SUM(CASE WHEN status='verified' THEN amount_minor ELSE 0 END) verified_minor,SUM(CASE WHEN status IN ('pending','submitted') THEN amount_minor ELSE 0 END) pending_minor,COUNT(CASE WHEN status='verified' THEN 1 END) verified_count,COUNT(*) total_count FROM payments WHERE created_at>=? GROUP BY currency").bind(sinceIso).all(),
    env.DB.prepare("SELECT currency,SUM(CASE WHEN status NOT IN ('cancelled') THEN total_minor ELSE 0 END) booked_minor,COUNT(CASE WHEN status NOT IN ('cancelled') THEN 1 END) active_count,COUNT(CASE WHEN status='completed' THEN 1 END) completed_count FROM bookings WHERE created_at>=? GROUP BY currency").bind(sinceIso).all(),
    env.DB.prepare("SELECT currency,SUM(CASE WHEN status IN ('sent','accepted') THEN total_minor ELSE 0 END) quoted_minor,SUM(CASE WHEN status='accepted' THEN total_minor ELSE 0 END) accepted_minor,COUNT(*) total_count,COUNT(CASE WHEN status='accepted' THEN 1 END) accepted_count FROM quotations WHERE created_at>=? GROUP BY currency").bind(sinceIso).all(),
    env.DB.prepare("SELECT (SELECT COUNT(*) FROM enquiries WHERE created_at>=?) enquiries,(SELECT COUNT(*) FROM quotations WHERE created_at>=?) quotations,(SELECT COUNT(*) FROM quotations WHERE status='accepted' AND created_at>=?) quotes_accepted,(SELECT COUNT(*) FROM bookings WHERE status!='cancelled' AND created_at>=?) bookings,(SELECT COUNT(*) FROM payments WHERE status='verified' AND created_at>=?) payments_verified,(SELECT COUNT(*) FROM evisa_applications WHERE created_at>=?) evisas,(SELECT COUNT(*) FROM customers WHERE created_at>=?) customers").bind(sinceIso,sinceIso,sinceIso,sinceIso,sinceIso,sinceIso,sinceIso).first(),
    env.DB.prepare("SELECT COALESCE(d.name_en,e.division_id,'General') division,COUNT(*) cnt FROM enquiries e LEFT JOIN divisions d ON d.id=e.division_id WHERE e.created_at>=? GROUP BY division ORDER BY cnt DESC LIMIT 12").bind(sinceIso).all(),
    env.DB.prepare("SELECT booking_type division,COUNT(*) cnt,SUM(total_minor) total_minor,currency FROM bookings WHERE status!='cancelled' AND created_at>=? GROUP BY booking_type,currency ORDER BY cnt DESC LIMIT 20").bind(sinceIso).all(),
    env.DB.prepare("SELECT status,COUNT(*) cnt FROM evisa_applications WHERE created_at>=? GROUP BY status ORDER BY cnt DESC").bind(sinceIso).all(),
    env.DB.prepare("SELECT nationality,COUNT(*) cnt FROM evisa_applications WHERE created_at>=? GROUP BY nationality ORDER BY cnt DESC LIMIT 8").bind(sinceIso).all(),
    env.DB.prepare("SELECT substr(created_at,1,7) ym,COUNT(*) cnt FROM enquiries WHERE created_at>=date('now','-6 months') GROUP BY ym ORDER BY ym ASC").all(),
    env.DB.prepare("SELECT substr(created_at,1,7) ym,COUNT(*) cnt FROM bookings WHERE status!='cancelled' AND created_at>=date('now','-6 months') GROUP BY ym ORDER BY ym ASC").all(),
    env.DB.prepare("SELECT substr(created_at,1,7) ym,COUNT(*) cnt FROM evisa_applications WHERE created_at>=date('now','-6 months') GROUP BY ym ORDER BY ym ASC").all(),
    env.DB.prepare("SELECT substr(COALESCE(received_at,created_at),1,7) ym,currency,SUM(amount_minor) minor FROM payments WHERE status='verified' AND COALESCE(received_at,created_at)>=date('now','-6 months') GROUP BY ym,currency ORDER BY ym ASC").all(),
    env.DB.prepare("SELECT (SELECT COUNT(*) FROM staff_users WHERE is_active=1) active_staff,(SELECT COUNT(*) FROM staff_assignments WHERE status IN ('assigned','accepted','in_progress')) active_jobs,(SELECT COUNT(*) FROM staff_assignments WHERE status='completed' AND created_at>=?) completed_jobs,(SELECT COUNT(*) FROM resource_reservations WHERE status IN ('tentative','confirmed','active')) active_reservations,(SELECT COUNT(*) FROM mobility_vehicles WHERE is_published=1) live_vehicles,(SELECT COUNT(*) FROM media_equipment WHERE is_published=1) live_equipment").bind(sinceIso).first()
  ]);
  const curMap={};
  const ensureCur=c=>{const k=c||'LYD';if(!curMap[k])curMap[k]={currency:k,verified_minor:0,pending_minor:0,verified_count:0,booked_minor:0,booked_count:0,quoted_minor:0,accepted_minor:0};return curMap[k]};
  for(const r of (payByCur.results||[])){const m=ensureCur(r.currency);m.verified_minor=Number(r.verified_minor||0);m.pending_minor=Number(r.pending_minor||0);m.verified_count=Number(r.verified_count||0);}
  for(const r of (bkByCur.results||[])){const m=ensureCur(r.currency);m.booked_minor=Number(r.booked_minor||0);m.booked_count=Number(r.active_count||0);}
  for(const r of (qByCur.results||[])){const m=ensureCur(r.currency);m.quoted_minor=Number(r.quoted_minor||0);m.accepted_minor=Number(r.accepted_minor||0);}
  const now=new Date();
  const months=[];
  for(let i=5;i>=0;i--){
    const d=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-i,1));
    months.push(d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0'));
  }
  const idxCount=arr=>Object.fromEntries((arr||[]).map(x=>[x.ym,Number(x.cnt||0)]));
  const eMap=idxCount(monthlyEnq.results),bMap=idxCount(monthlyBk.results),vMap=idxCount(monthlyEv.results);
  const revByMonth={};
  for(const r of (monthlyRev.results||[])){(revByMonth[r.ym]||(revByMonth[r.ym]={}))[r.currency]=Number(r.minor||0);}
  const monthly=months.map(ym=>({month:ym,enquiries:eMap[ym]||0,bookings:bMap[ym]||0,evisas:vMap[ym]||0,revenue:revByMonth[ym]||{}}));
  return res({range,since:sinceIso,currencies:Object.values(curMap),funnel:funnelRow||{},divisions:{enquiries:divEnq.results||[],bookings:divBk.results||[]},evisa:{byStatus:evisaSt.results||[],topNationalities:evisaNat.results||[]},monthly,ops:opsStats||{}});
}
if(u.pathname==='/admin-api/export.csv'&&req.method==='GET'){
  const ds=clean(u.searchParams.get('dataset'),24).toLowerCase()||'payments';
  const range=clean(u.searchParams.get('range'),12)||'all';
  const daysMap={'30d':30,'90d':90,'12m':365};
  const sinceIso=daysMap[range]?new Date(Date.now()-daysMap[range]*86400000).toISOString():'1970-01-01T00:00:00.000Z';
  const csvCell=v=>{
    let s=String(v??'').replace(/\r?\n/g,' ');
    if(/^[=+\-@]/.test(s))s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  };
  let headers=[],rows=[];
  if(ds==='payments'){
    headers=['Payment ID','Date','Customer','Email','Booking #','Quote #','Amount','Currency','Method','Status','Reference','Received At'];
    const out=await env.DB.prepare("SELECT p.*,b.booking_number,q.quote_number,COALESCE(cb.full_name,cq.full_name,cu.full_name) customer_name,COALESCE(cb.email,cq.email,cu.email) customer_email FROM payments p LEFT JOIN bookings b ON b.id=p.booking_id LEFT JOIN customers cb ON cb.id=b.customer_id LEFT JOIN quotations q ON q.id=p.quotation_id LEFT JOIN enquiries e ON e.id=q.enquiry_id LEFT JOIN customers cq ON cq.id=e.customer_id LEFT JOIN uploaded_files uf ON uf.id=p.receipt_file_id LEFT JOIN customers cu ON 'customer:'||cu.id=uf.uploaded_by WHERE p.created_at>=? ORDER BY p.created_at DESC LIMIT 2000").bind(sinceIso).all();
    rows=(out.results||[]).map(r=>[r.id,r.created_at,r.customer_name||'',r.customer_email||'',r.booking_number||'',r.quote_number||'',(Number(r.amount_minor||0)/100).toFixed(2),r.currency,r.method,r.status,r.reference||'',r.received_at||'']);
  }else if(ds==='bookings'){
    headers=['Booking #','Created','Customer','Email','Phone','Division','Start Date','End Date','Status','Total','Currency'];
    const out=await env.DB.prepare('SELECT b.*,c.full_name,c.email,c.phone FROM bookings b JOIN customers c ON c.id=b.customer_id WHERE b.created_at>=? ORDER BY b.created_at DESC LIMIT 2000').bind(sinceIso).all();
    rows=(out.results||[]).map(r=>[r.booking_number,r.created_at,r.full_name||'',r.email||'',r.phone||'',r.booking_type,r.start_date||'',r.end_date||'',r.status,(Number(r.total_minor||0)/100).toFixed(2),r.currency]);
  }else if(ds==='quotations'){
    headers=['Quote #','Created','Customer','Email','Subject','Subtotal','Fees','Total','Currency','Valid Until','Status'];
    const out=await env.DB.prepare('SELECT q.*,e.subject,c.full_name,c.email FROM quotations q JOIN enquiries e ON e.id=q.enquiry_id LEFT JOIN customers c ON c.id=e.customer_id WHERE q.created_at>=? ORDER BY q.created_at DESC LIMIT 2000').bind(sinceIso).all();
    rows=(out.results||[]).map(r=>[r.quote_number,r.created_at,r.full_name||'',r.email||'',r.subject||'',(Number(r.subtotal_minor||0)/100).toFixed(2),(Number(r.fees_minor||0)/100).toFixed(2),(Number(r.total_minor||0)/100).toFixed(2),r.currency,r.valid_until||'',r.status]);
  }else if(ds==='enquiries'){
    headers=['Enquiry ID','Created','Customer','Email','Phone','Division','Subject','Status','Assigned To','Message'];
    const out=await env.DB.prepare('SELECT e.*,c.full_name,c.email,c.phone,d.name_en division_name FROM enquiries e LEFT JOIN customers c ON c.id=e.customer_id LEFT JOIN divisions d ON d.id=e.division_id WHERE e.created_at>=? ORDER BY e.created_at DESC LIMIT 2000').bind(sinceIso).all();
    rows=(out.results||[]).map(r=>[r.id,r.created_at,r.full_name||'',r.email||'',r.phone||'',r.division_name||r.division_id||'',r.subject||'',r.status,r.assigned_to||'',(r.message||'').slice(0,500)]);
  }else if(ds==='evisa'){
    headers=['Application #','Created','Applicant','Email','Nationality','Residence','Purpose','Arrival','Departure','Entry Port','Status','Authority Ref'];
    const out=await env.DB.prepare('SELECT a.*,c.full_name,c.email FROM evisa_applications a JOIN customers c ON c.id=a.customer_id WHERE a.created_at>=? ORDER BY a.created_at DESC LIMIT 2000').bind(sinceIso).all();
    rows=(out.results||[]).map(r=>[r.application_number,r.created_at,r.full_name||'',r.email||'',r.nationality,r.country_of_residence,r.travel_purpose,r.intended_arrival_date||'',r.intended_departure_date||'',r.entry_point||'',r.status,r.authority_reference||'']);
  }else if(ds==='customers'){
    headers=['Customer ID','Full Name','Email','Phone','Country','Language','Enquiries','Joined'];
    const out=await env.DB.prepare('SELECT c.*,COUNT(e.id) enquiry_count FROM customers c LEFT JOIN enquiries e ON e.customer_id=c.id WHERE c.created_at>=? GROUP BY c.id ORDER BY c.created_at DESC LIMIT 2000').bind(sinceIso).all();
    rows=(out.results||[]).map(r=>[r.id,r.full_name||'',r.email||'',r.phone||'',r.country||'',r.preferred_language||'en',r.enquiry_count||0,r.created_at]);
  }else{
    return res({error:'Unsupported export dataset.'},400);
  }
  await logAdminAudit(env,req,'csv_exported',ds,null,`Exported ${rows.length} ${ds} rows (${range})`);
  const csv='\uFEFF'+[headers.map(csvCell).join(','),...rows.map(r=>r.map(csvCell).join(','))].join('\r\n');
  const stamp=new Date().toISOString().slice(0,10);
  return new Response(csv,{status:200,headers:{...reqCors,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="sabil-${ds}-${stamp}.csv"`,'X-Content-Type-Options':'nosniff','Strict-Transport-Security':'max-age=31536000; includeSubDomains','Cache-Control':'no-store'}});
}

return res({error:'Not found'},404)}catch(e){console.error(e);return res({error:'Admin request failed.'},500)}}return res({error:'Not found'},404)}};

