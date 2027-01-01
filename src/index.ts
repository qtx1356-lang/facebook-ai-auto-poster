import { nextScheduleSlots } from "./schedule.js";
import { composeSocialImage } from "./social-image.js";

export interface Env {
 DB:D1Database; AI?:{run(model:string,input:any):Promise<any>}; SUPABASE_URL?:string; SUPABASE_SECRET_KEY?:string; SUPABASE_BUCKET?:string; APP_TIMEZONE:string; POSTS_PER_DAY:string; POST_INTERVAL_HOURS:string; SCHEDULE_ANCHOR:string;
 META_APP_ID?:string; META_APP_SECRET?:string; META_REDIRECT_URI?:string; App_ID?:string; App_secret?:string; META_GRAPH_VERSION?:string;
 TREND_PROVIDER_API_KEY?:string; IMAGE_PROVIDER_API_KEY?:string; IMAGE_PROVIDER_BASE_URL?:string;
 SESSION_SECRET?:string; ADMIN_PASSWORD?:string; ADMIN_EMAIL?:string;
}
const GRAPH_DEFAULT="v27.0";
const META_CALLBACK_DEFAULT="https://facebook-ai-auto-poster.sanjivsinha06.workers.dev/auth/facebook/callback";
const metaAppId=(env:Env)=>env.META_APP_ID||env.App_ID||"";
const metaAppSecret=(env:Env)=>env.META_APP_SECRET||env.App_secret||"";
const metaRedirectUri=(env:Env)=>env.META_REDIRECT_URI||META_CALLBACK_DEFAULT;
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const cookieName="__Host-fbap_session";
function dashboard(authenticated=false){return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Facebook AI Auto Poster</title><style>
:root{color-scheme:dark;font:15px system-ui;background:#0b1020;color:#eef2ff}*{box-sizing:border-box}body{margin:0;padding:24px;max-width:1050px;margin:auto}h1{font-size:26px;margin:0 0 6px}.muted{color:#a8b3cf}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin:20px 0}.card{background:#151d33;border:1px solid #293653;border-radius:14px;padding:18px}.value{font-size:24px;font-weight:700;margin-top:8px}.status{display:inline-block;border-radius:20px;padding:5px 10px;background:#493b16;color:#ffe29a;font-size:12px}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:10px;border-bottom:1px solid #293653}button{background:#315da8;color:white;border:0;padding:11px 14px;border-radius:8px;cursor:pointer}input,select{background:#0b1020;border:1px solid #52617e;color:white;padding:11px;border-radius:8px;width:100%;margin:8px 0}section{margin:18px 0}.note{line-height:1.6;background:#1d2943;padding:14px;border-radius:10px}.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}#app{display:none}@media(max-width:600px){body{padding:16px}td,th{font-size:13px;padding:7px}}</style></head><body><h1>Facebook AI Auto Poster</h1><p class="muted">Standalone publishing control centre</p><div id="login" class="card" style="max-width:430px;display:${authenticated?'none':'block'}"><h2>Secure admin sign in</h2><p class="muted">Enter the authorized admin email. A one-time sign-in link will be sent to your inbox.</p><form id="loginForm" method="post" action="/api/auth/request-link"><input id="email" name="email" type="email" autocomplete="email" placeholder="Admin email address" required><button id="loginButton" type="submit">Send sign-in link</button></form><p id="loginmsg" class="muted" role="status" aria-live="polite"></p></div>
<div id="app" style="display:${authenticated?'block':'none'}"><span class="status" id="state">Checking system…</span><div class="row" style="justify-content:space-between;margin-top:14px"><h2>Overview</h2><button onclick="logout()">Sign out</button></div>
<div class="grid"><div class="card"><div class="muted">Daily posts</div><div class="value" id="count">6</div></div><div class="card"><div class="muted">Posting interval</div><div class="value" id="interval">4 hours</div></div><div class="card"><div class="muted">Timezone</div><div class="value" id="tz">Asia/Kolkata</div></div><div class="card"><div class="muted">Publishing mode</div><div class="value" id="mode">Safe / off</div></div></div>
<section class="card"><h2>System readiness</h2><p class="muted">Live configuration checks. Secrets are never displayed.</p><pre id="readiness" class="muted" style="white-space:pre-wrap">Checking configuration…</pre></section>
<section class="card"><h2>Facebook Page</h2><div id="pageStatus" class="muted">Loading connection…</div><div class="row" style="margin-top:12px"><button onclick="connectFacebook()">Connect Facebook</button><select id="pageSelect" style="max-width:340px"><option value="">Choose a connected Page</option></select><button onclick="selectPage()">Use selected Page</button></div><p id="pageMsg" class="muted"></p></section>
<section class="card"><h2>Meta app setup</h2><p class="muted">Facebook Page connection requires your own Meta developer app. The app credentials are kept on the Worker and are never shown in this dashboard.</p><p>Exact OAuth redirect URI to register in Meta for Developers:</p><p><code id="metaRedirectUri">Loading…</code></p><p class="muted">After creating the app, configure these Worker values: <code>META_APP_ID</code>, <code>META_APP_SECRET</code>, and <code>META_REDIRECT_URI</code> (use the exact URI above). Keep the app secret server-side. The app must have Facebook Login configured and request only <code>pages_show_list</code>, <code>pages_read_engagement</code>, and <code>pages_manage_posts</code>.</p></section>
<section class="card"><h2>AI image test</h2><p class="muted">Generate an original image using Cloudflare Workers AI. Image storage uses the configured Supabase Storage bucket.</p><p id="storageStatus" class="muted">Storage status not checked.</p><input id="imagePrompt" placeholder="Describe an original image based on a current trend"><button onclick="generateImage()">Generate test image</button><p id="imageMsg" class="muted"></p><div id="assetList" class="muted"></div></section>
<section class="card"><h2>TrendSpark Reels · separate preview pipeline</h2><p class="muted">Create a 15-second vertical cartoon explainer draft. Reels are stored separately and do not use or change the six-image-post schedule. Preview generation uses Cloudflare AI video and may incur usage charges; automatic generation and publishing are not enabled.</p><input id="reelPrompt" placeholder="Enter a global topic for a short educational or entertaining Reel"><button onclick="generateReel()">Generate Reel draft</button><p id="reelMsg" class="muted" role="status"></p><div id="reelList" class="muted">No Reel drafts loaded.</div></section>
<section class="card"><h2>Generate content drafts</h2><p class="muted">Select how many upcoming trend-based drafts to prepare. Each draft uses AI text and image generation.</p><select id="draftCount" style="max-width:160px"><option value="1">1 draft</option><option value="2">2 drafts</option><option value="3">3 drafts</option><option value="6">Up to 6 drafts</option></select><button onclick="createDrafts()">Generate drafts</button><p id="draftMsg" class="muted"></p></section>
<section class="card"><h2>Publishing recovery</h2><p class="muted">Failed or uncertain attempts need manual verification. Never retry an uncertain Facebook upload until you confirm it is absent from your Page.</p><div id="recoveryList" class="muted">Loading recovery status…</div></section>
<section class="card"><h2>Daily schedule</h2><p class="muted">Default anchor 06:00 IST; six slots repeat every four hours.</p><div id="scheduleSlots">Loading next posting times…</div></section>
<section class="card"><h2>Recent posts</h2><div style="overflow:auto"><table><thead><tr><th>Image</th><th>Scheduled</th><th>Status</th><th>Caption</th><th>Action</th></tr></thead><tbody id="posts"><tr><td colspan="3">Loading…</td></tr></tbody></table></div></section>
<section class="note"><b>Automatic publishing is OFF.</b><br>Trend-based draft generation, admin approval, and the guarded Meta photo-publishing adapter are implemented. Configure Supabase and Meta credentials, test a real Page publish, and verify recovery before enabling the scheduler.</section></div>
<script>
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>c==="&"?"&amp;":c==="<"?"&lt;":c===">"?"&gt;":c.charCodeAt(0)===34?"&quot;":"&#39;")}
async function api(path,opts={}){const r=await fetch(path,{...opts,headers:{'content-type':'application/json',...(opts.headers||{})}});let d={};try{d=await r.json()}catch{}if(!r.ok)throw new Error(d.error||('Request failed '+r.status));return d}
async function requestMagicLink(event){if(event)event.preventDefault();const msg=document.getElementById('loginmsg');const button=document.getElementById('loginButton');if(!msg){console.error('Login status element is missing');return}if(button)button.disabled=true;msg.textContent='Sending secure sign-in link…';try{const email=document.getElementById('email')?.value||'';const result=await api('/api/auth/request-link',{method:'POST',body:JSON.stringify({email})});msg.textContent=result.message||'If this address is authorized, a sign-in link has been sent. Check your inbox and spam folder.'}catch(e){msg.textContent=e?.message||'Unable to send sign-in link. Please try again.';console.error('Passwordless sign-in request failed',e)}finally{if(button)button.disabled=false}}
async function logout(){await api('/api/logout',{method:'POST'}).catch(()=>{});location.reload()}
function connectFacebook(){location.href='/auth/facebook/start'}
async function createDrafts(){try{const count=Number(document.getElementById('draftCount').value);document.getElementById('draftMsg').textContent='Finding trends and preparing drafts…';const d=await api('/api/queue/generate',{method:'POST',body:JSON.stringify({count})});document.getElementById('draftMsg').textContent=d.created+' draft(s) created. '+(d.message||'Review them in Recent posts.');await load()}catch(e){document.getElementById('draftMsg').textContent=e.message}}
async function generateImage(){try{const prompt=document.getElementById('imagePrompt').value;document.getElementById('imageMsg').textContent='Generating…';const r=await api('/api/images/generate',{method:'POST',body:JSON.stringify({prompt})});document.getElementById('imageMsg').textContent='Image stored in Supabase: '+r.object_key;await loadAssets()}catch(e){document.getElementById('imageMsg').textContent=e.message}}
async function loadAssets(){try{const d=await api('/api/images');document.getElementById('assetList').textContent=d.assets.length?d.assets.length+' generated asset(s) stored. Latest: '+d.assets[0].prompt:'No generated images stored yet.'}catch{}}
async function generateReel(){const prompt=document.getElementById('reelPrompt').value;const msg=document.getElementById('reelMsg');msg.textContent='Generating a 15-second vertical Reel preview… this may take a few minutes.';try{const d=await api('/api/reels/generate',{method:'POST',body:JSON.stringify({prompt})});msg.textContent='Reel draft saved. Preview generation may incur AI usage charges.';await loadReels()}catch(e){msg.textContent=e.message}}
async function publishReel(id){if(!confirm('Publish this Reel to your connected Facebook Page now? This creates a public post.'))return;const msg=document.getElementById('reelMsg');msg.textContent='Uploading Reel to Facebook…';try{const d=await api('/api/reels/publish',{method:'POST',body:JSON.stringify({reel_id:id})});msg.textContent=d.message||'Facebook accepted the Reel. It is processing; live publication will be confirmed automatically.';await loadReels()}catch(e){msg.textContent=e.message;await loadReels()}}
async function loadReels(){try{const d=await api('/api/reels');const rows=d.reels||[];document.getElementById('reelList').innerHTML=rows.length?rows.map(x=>'<div style="margin:14px 0;padding:12px;background:#0b1020;border-radius:10px"><b>'+escapeHtml(x.title)+'</b><p>'+escapeHtml(x.caption)+'</p><video controls playsinline preload="metadata" style="width:min(100%,280px);border-radius:10px" src="/api/reels/view?key='+encodeURIComponent(x.video_key)+'"></video><p class="muted">Status: '+escapeHtml(x.status)+' · '+new Date(x.created_at).toLocaleString()+'</p>'+(x.status==='draft'?'<button onclick="publishReel(&quot;'+escapeHtml(x.id)+'&quot;)">Publish now</button>':'')+(x.last_error?'<p class="muted">Issue: '+escapeHtml(x.last_error)+'</p>':'')+(x.published_at?'<p class="muted">Published: '+new Date(x.published_at).toLocaleString()+'</p>':'')+'</div>').join(''):'No Reel drafts yet.'}catch(e){document.getElementById('reelList').textContent=e.message}}
async function loadStorage(){try{const d=await api('/api/storage/status');document.getElementById('storageStatus').textContent=d.reachable?'Supabase Storage connected · private bucket '+d.bucket:d.configured?'Supabase credentials configured, but bucket check failed (HTTP '+d.http_status+')':'Supabase Storage credentials not configured.'}catch(e){document.getElementById('storageStatus').textContent=e.message}}
async function approvePost(id){try{await api('/api/posts/approve',{method:'POST',body:JSON.stringify({post_id:id})});await load()}catch(e){alert(e.message)}}
async function selectPage(){try{const id=document.getElementById('pageSelect').value;if(!id)throw new Error('Choose a Page first');await api('/api/pages/select',{method:'POST',body:JSON.stringify({page_id:id})});document.getElementById('pageMsg').textContent='Active Page updated.';await load()}catch(e){document.getElementById('pageMsg').textContent=e.message}}
async function reconcilePublished(id){const metaId=prompt('Enter the Facebook post ID after verifying the post exists on your Page:');if(!metaId||!metaId.trim())return;try{await api('/api/posts/reconcile',{method:'POST',body:JSON.stringify({post_id:id,action:'mark_published',meta_post_id:metaId.trim()})});await load()}catch(e){alert(e.message)}}
async function reconcileNotPublished(id){if(!confirm('Confirm that you checked the Facebook Page and this post is NOT present. Only then will it be requeued.'))return;try{await api('/api/posts/reconcile',{method:'POST',body:JSON.stringify({post_id:id,action:'requeue',confirm_not_published:true})});await load()}catch(e){alert(e.message)}}
async function load(){const [h,c,p,pg,sc,ready]=await Promise.all([api('/api/health'),api('/api/config'),api('/api/posts'),api('/api/pages'),api('/api/schedule/preview'),api('/api/readiness')]);document.getElementById('readiness').textContent=ready.checks.map(x=>(x.ok?'✓ ':'• ')+x.label+(x.detail?' — '+x.detail:'')).join('\n')+'\n'+ready.summary;const ev=await api('/api/publish/events');const failed=(ev.events||[]).filter(x=>x.status==='failed').reduce((a,x)=>{if(!a.some(y=>y.id===x.id))a.push(x);return a},[]);document.getElementById('recoveryList').innerHTML=failed.length?'<table><thead><tr><th>Post</th><th>Error</th><th>Attempts</th><th>Recovery</th></tr></thead><tbody>'+failed.map(x=>'<tr><td>'+escapeHtml(x.id.slice(0,8))+'</td><td>'+escapeHtml(x.last_error||'Failed')+'</td><td>'+x.attempts+'</td><td><button onclick="reconcilePublished(\''+escapeHtml(x.id)+'\')">Mark published</button> <button onclick="reconcileNotPublished(\''+escapeHtml(x.id)+'\')">Confirm not published & requeue</button></td></tr>').join('')+'</tbody></table>':'No failed posts require reconciliation.';
document.getElementById('state').textContent=h.ok?'API online':'API unavailable';document.getElementById('count').textContent=c.posts_per_day??6;document.getElementById('interval').textContent=(c.interval_hours??4)+' hours';document.getElementById('tz').textContent=c.timezone??'Asia/Kolkata';document.getElementById('mode').textContent=c.auto_publish?'Automatic':'Safe / off';document.getElementById('scheduleSlots').textContent=sc.slots.map(x=>new Date(x).toLocaleString()).join('  ·  ');const rows=(p.posts||[]).map(x=>'<tr><td><img src="/api/images/view?key='+encodeURIComponent(x.image_key)+'" alt="Post image" width="72" height="72" style="object-fit:cover;border-radius:8px"></td><td>'+new Date(x.scheduled_at).toLocaleString()+'</td><td>'+x.status+'</td><td>'+String(x.caption||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</td><td>'+(x.status==='draft'?'<button onclick="approvePost(\''+escapeHtml(x.id)+'\')">Approve</button>':'')+'</td></tr>').join('');document.getElementById('posts').innerHTML=rows||'<tr><td colspan="5">No posts queued yet.</td></tr>';document.getElementById('pageStatus').textContent=pg.pages.length?pg.pages.filter(x=>x.is_active).map(x=>x.page_name+' (active)').join(', ')||pg.pages.length+' Page(s) connected':'No Facebook Page connected yet';document.getElementById('pageSelect').innerHTML='<option value="">Choose a connected Page</option>'+pg.pages.map(x=>'<option value="'+escapeHtml(x.id)+'">'+escapeHtml(x.page_name)+(x.is_active?' — active':'')+'</option>').join('');await loadAssets();await loadStorage();await loadReels()}
async function boot(){try{await api('/api/me');document.getElementById('login').style.display='none';document.getElementById('app').style.display='block';await load()}catch{document.getElementById('login').style.display='block';document.getElementById('app').style.display='none'}}async function completeMagicLink(){const hash=new URLSearchParams(location.hash.slice(1));const token=hash.get('access_token');const type=hash.get('type');if(!token||!['magiclink','signup','email'].includes(type))return;const msg=document.getElementById('loginmsg');if(msg)msg.textContent='Verifying your secure sign-in link…';try{await api('/api/auth/confirm',{method:'POST',body:JSON.stringify({access_token:token})});history.replaceState(null,'',location.pathname);await boot()}catch(e){if(msg)msg.textContent=e.message||'This sign-in link is invalid or expired. Request a new one.'}}const loginForm=document.getElementById('loginForm');if(loginForm){loginForm.addEventListener('submit',requestMagicLink);const status=document.getElementById('loginmsg');if(status)status.textContent='Ready. Enter your admin email to receive a sign-in link.'}else{console.error('Login form was not found')}window.requestMagicLink=requestMagicLink;const metaRedirect=document.getElementById('metaRedirectUri');if(metaRedirect)metaRedirect.textContent=location.origin+'/auth/facebook/callback';boot();if(location.pathname==='/auth/confirm')completeMagicLink();
</script></body></html>`,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}})}
export default {
 async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url),path=url.pathname;
  if(path==="/"&&request.method==="GET"){const session=await getSession(request,env);return dashboard(!!session);}
  if(path==="/facebook/test-publish"&&request.method==="GET"){
   const session=await getSession(request,env);
   const page=session?'<button id="publish" style="padding:14px 18px;background:#2563eb;color:white;border:0;border-radius:9px;font-size:16px">Publish one test post</button>':'<a href="/" style="color:#93c5fd">Sign in securely first</a>';
   return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>TrendSpark test publish</title><body style="font:16px system-ui;background:#0b1020;color:#eef2ff;padding:24px;max-width:620px;margin:auto"><h2>TrendSpark · One-time publishing test</h2><p>This creates one clearly labelled test image post on your connected Facebook Page. Automatic publishing remains OFF.</p>'+page+'<p id="status" role="status"></p><script>const b=document.getElementById("publish");if(b)b.onclick=async()=>{b.disabled=true;document.getElementById("status").textContent="Creating and publishing the one-time test post…";try{const r=await fetch("/api/facebook/test-publish",{method:"POST"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Publishing test failed");document.getElementById("status").textContent=d.message||("Test post status: "+d.status)}catch(e){document.getElementById("status").textContent=e.message;b.disabled=false}}</script></body>',{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
  }
  if(path==="/api/health")return json({ok:true,service:"facebook-ai-auto-poster",scheduler:"cron-enabled",publishing:"disabled-until-setup"});
  if(path==="/auth/confirm"&&request.method==="GET")return new Response(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Verifying sign-in</title><body style="font:16px system-ui;background:#0b1020;color:#eef2ff;padding:24px"><h2>Verifying secure sign-in…</h2><p id="loginmsg">Please wait.</p><script>async function verify(){const h=new URLSearchParams(location.hash.slice(1));const token=h.get('access_token');if(!token||!['magiclink','signup','email'].includes(h.get('type'))){document.getElementById('loginmsg').textContent='Invalid or expired link. Return to the dashboard and request a new one.';return}try{const r=await fetch('/api/auth/confirm',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({access_token:token})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Verification failed');location.replace('/')}catch(e){document.getElementById('loginmsg').textContent=e.message}}</script><script>verify()</script></body>`,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}}); 
  if(path==="/api/auth/request-link"&&request.method==="POST")return requestMagicLink(request,env);
  if(path==="/api/auth/confirm"&&request.method==="POST")return confirmMagicLink(request,env);
  if(path.startsWith("/api/")&&!["/api/health","/api/auth/request-link","/api/auth/confirm"].includes(path)&&!(await getSession(request,env)))return json({error:"Your sign-in session is missing or expired. Request a new sign-in link."},401);
  if(path==="/api/facebook/test-publish"&&request.method==="POST")return testPublish(request,env);
  if(path==="/api/login"&&request.method==="POST")return json({error:"Password sign-in has been disabled. Use the email sign-in link."},410);
  if(path==="/api/logout"&&request.method==="POST")return logout(request,env);
  if(path==="/auth/facebook/callback"&&request.method==="GET")return facebookCallback(request,env);
  if(path==="/auth/facebook/start"&&request.method==="GET"){
   const session=await getSession(request,env);if(!session)return json({error:"Sign in first"},401);
   if(!metaAppId(env)||!metaRedirectUri(env))return json({error:"Meta app credentials and redirect URI are not configured"},503);
   const state=randomToken(),hash=await sha256(state);
   await env.DB.prepare("INSERT INTO oauth_states(state_hash,session_id,expires_at) VALUES(?,?,?)").bind(hash,session.id,new Date(Date.now()+10*60*1000).toISOString()).run();
   const graph=graphVersion(env),auth=new URL("https://www.facebook.com/"+graph+"/dialog/oauth");
   auth.searchParams.set("client_id",metaAppId(env));auth.searchParams.set("redirect_uri",metaRedirectUri(env));auth.searchParams.set("state",state);auth.searchParams.set("response_type","code");auth.searchParams.set("scope","pages_show_list,pages_read_engagement,pages_manage_posts");
   return Response.redirect(auth.toString(),302);
  }
  const session=await getSession(request,env);if(!session)return json({error:"Authentication required"},401);
  if(path==="/api/readiness"&&request.method==="GET"){
   const settings=await env.DB.prepare("SELECT auto_publish FROM settings WHERE id=1").first<{auto_publish:number}>();
   const activePage=await env.DB.prepare("SELECT id FROM facebook_pages WHERE is_active=1 LIMIT 1").first<{id:string}>();
   const storageConfigured=!!supabaseStorageConfig(env);
   const metaConfigured=!!(metaAppId(env)&&metaAppSecret(env)&&metaRedirectUri(env));
   const sessionConfigured=!!(env.ADMIN_EMAIL&&env.SUPABASE_URL&&env.SUPABASE_SECRET_KEY&&env.SESSION_SECRET&&env.SESSION_SECRET.length>=32);
   const checks=[
    {key:"admin",label:"Admin login secrets",ok:sessionConfigured,detail:sessionConfigured?"Passwordless email authentication configured":"Set ADMIN_EMAIL, Supabase Auth credentials, and SESSION_SECRET (32+ characters)"},
    {key:"storage",label:"Supabase Storage credentials",ok:storageConfigured,detail:storageConfigured?"Configured; private bucket connectivity checked separately":"Set SUPABASE_URL and SUPABASE_SECRET_KEY"},
    {key:"ai",label:"Cloudflare Workers AI",ok:!!env.AI,detail:env.AI?"Binding present":"AI binding missing"},
    {key:"meta",label:"Meta app credentials",ok:metaConfigured,detail:metaConfigured?"Configured":"Set META_APP_ID, META_APP_SECRET and META_REDIRECT_URI"},
    {key:"page",label:"Active Facebook Page",ok:!!activePage,detail:activePage?"Page selected":"Connect Facebook and select a Page"},
    {key:"db",label:"Database schedule settings",ok:!!settings,detail:settings?"Initialized":"Settings row missing"},
    {key:"publishing",label:"Automatic publishing safety",ok:!!settings&&settings.auto_publish===0,detail:settings?.auto_publish===0?"OFF — safe mode":"Must remain OFF until live tests pass"}
   ];
   const readyCount=checks.filter(x=>x.ok).length;
   return json({ok:readyCount===checks.length,checks,summary:readyCount+" of "+checks.length+" checks passed. Automatic publishing is not enabled by this diagnostic."});
  }
  if(path==="/api/me")return json({authenticated:true});
  if(path==="/api/config"&&request.method==="GET")return json(await env.DB.prepare("SELECT timezone,schedule_anchor,posts_per_day,interval_hours,trend_region,auto_publish FROM settings WHERE id=1").first());
  if(path==="/api/schedule/preview"&&request.method==="GET"){const s=await env.DB.prepare("SELECT timezone,schedule_anchor,interval_hours,posts_per_day FROM settings WHERE id=1").first<{timezone:string;schedule_anchor:string;interval_hours:number;posts_per_day:number}>();if(!s)return json({error:"Settings not initialized"},503);return json({timezone:s.timezone,anchor:s.schedule_anchor,slots:nextScheduleSlots(new Date(),s.timezone,s.schedule_anchor,s.interval_hours,s.posts_per_day)});}
  if(path==="/api/posts/approve"&&request.method==="POST")return approveDraft(request,env);
  if(path==="/api/publish/events"&&request.method==="GET"){const {results}=await env.DB.prepare("SELECT p.id,p.caption,p.status,p.scheduled_at,p.last_error,p.attempts,p.meta_post_id,e.event,e.detail,e.created_at FROM posts p LEFT JOIN publish_events e ON e.post_id=p.id WHERE p.status IN ('failed','publishing','published') OR e.event IS NOT NULL ORDER BY COALESCE(e.created_at,p.created_at) DESC LIMIT 100").all();return json({events:results});}
  if(path==="/api/posts/reconcile"&&request.method==="POST")return reconcilePost(request,env);
  if(path==="/api/posts"&&request.method==="GET"){const {results}=await env.DB.prepare("SELECT id,caption,image_key,scheduled_at,status,attempts,last_error,published_at FROM posts ORDER BY scheduled_at DESC LIMIT 100").all();return json({posts:results});}
  if(path==="/api/trends"&&request.method==="GET")return json(await fetchGoogleTrends(env).catch((error)=>({ok:false,source:"Google Trends RSS",error:error instanceof Error?error.message:"Trend discovery failed",trends:[]})));
  if(path==="/api/facebook/verify"&&request.method==="GET"){
   const page=await env.DB.prepare("SELECT id,page_name,page_access_token_enc FROM facebook_pages WHERE is_active=1 LIMIT 1").first<{id:string;page_name:string;page_access_token_enc:string}>();
   if(!page)return json({ok:false,error:"No active Facebook Page is selected"},409);
   if(!env.SESSION_SECRET||env.SESSION_SECRET.length<32||!metaAppId(env)||!metaAppSecret(env))return json({ok:false,error:"Meta credentials or token-encryption key are not configured"},503);
   try{
    const pageToken=await decryptToken(page.page_access_token_enc,env.SESSION_SECRET);
    const debugUrl=new URL("https://graph.facebook.com/"+graphVersion(env)+"/debug_token");
    debugUrl.searchParams.set("input_token",pageToken);
    debugUrl.searchParams.set("access_token",metaAppId(env)+"|"+metaAppSecret(env));
    const debug=await graphRequest(debugUrl.toString());
    const token=debug.data||{};
    const scopes=Array.isArray(token.scopes)?token.scopes.map((x:unknown)=>String(x)):[];
    const required=["pages_show_list","pages_read_engagement","pages_manage_posts"];
    const missing=required.filter(x=>!scopes.includes(x));
    const identityUrl=new URL("https://graph.facebook.com/"+graphVersion(env)+"/"+encodeURIComponent(page.id));
    identityUrl.searchParams.set("fields","id,name");
    identityUrl.searchParams.set("access_token",pageToken);
    const identity=await graphRequest(identityUrl.toString());
    const appMatches=String(token.app_id||"")===metaAppId(env);
    const valid=token.is_valid===true;
    const pageMatches=String(identity.id||"")===page.id;
    const ok=valid&&appMatches&&pageMatches&&missing.length===0;
    return json({ok,page:{name:page.page_name,accessible:pageMatches},token:{valid,app_matches:appMatches,expires_at:token.expires_at||0},permissions:{required,granted:required.filter(x=>scopes.includes(x)),missing},publish_test:{performed:false,public_post_created:false},message:ok?"Token and required publishing permissions verified. A real test post is still required before enabling automatic publishing.":"Facebook token validation found an issue. Review the token and permission results; no post was created."},ok?200:409);
   }catch(error){
    return json({ok:false,error:"Meta could not validate the saved Page token. Reconnect the Facebook Page if this persists.",detail:error instanceof Error?error.message.slice(0,180):"Unknown Meta API error",publish_test:{performed:false,public_post_created:false}},502);
   }
  }
  if(path==="/api/pages"&&request.method==="GET"){const {results}=await env.DB.prepare("SELECT id,page_name,is_active,connected_at FROM facebook_pages ORDER BY page_name").all();return json({pages:results});}
  if(path==="/api/queue/generate"&&request.method==="POST")return generateDraftQueue(request,env);
  if(path==="/api/storage/status"&&request.method==="GET"){const config=supabaseStorageConfig(env);if(!config)return json({configured:false,bucket:env.SUPABASE_BUCKET||"fb-auto-poster-media"});const check=await fetch(config.base+"/storage/v1/bucket/"+encodeURIComponent(config.bucket),{headers:{"apikey":config.key,"authorization":"Bearer "+config.key}});return json({configured:true,bucket:config.bucket,reachable:check.ok,http_status:check.status});}
  if(path==="/api/images/view"&&request.method==="GET"){const key=url.searchParams.get("key")||"";if(!/^generated\/[A-Za-z0-9-]+\.(?:jpg|png)$/.test(key))return json({error:"Invalid image key"},400);try{const bytes=await downloadSupabaseObject(env,key);return new Response(bytes,{headers:{"content-type":key.endsWith(".png")?"image/png":"image/jpeg","cache-control":"private, max-age=300","x-content-type-options":"nosniff"}});}catch(error){return json({error:error instanceof Error?error.message:"Image unavailable"},404);}}
  if(path==="/api/images"&&request.method==="GET"){const {results}=await env.DB.prepare("SELECT id,object_key,prompt,model,mime_type,byte_size,created_at FROM media_assets ORDER BY created_at DESC LIMIT 30").all();return json({assets:results});}
  if(path==="/api/images/generate"&&request.method==="POST")return generateImage(request,env);
   if(path==="/api/reels"&&request.method==="GET"){const {results}=await env.DB.prepare("SELECT id,title,caption,video_key,status,duration_seconds,last_error,meta_video_id,published_at,created_at FROM reel_posts ORDER BY created_at DESC LIMIT 20").all();return json({reels:results});}
   if(path==="/api/reels/generate"&&request.method==="POST")return generateReelDraft(request,env);
   if(path==="/api/reels/publish"&&request.method==="POST")return publishReelNow(request,env);
   if(path==="/api/reels/view"&&request.method==="GET"){const key=url.searchParams.get("key")||"";if(!key.startsWith("reels/")||!key.endsWith(".mp4")||key.includes(".."))return json({error:"Invalid Reel key"},400);try{const bytes=await downloadSupabaseObject(env,key);return new Response(bytes,{headers:{"content-type":"video/mp4","cache-control":"private, max-age=300","x-content-type-options":"nosniff","accept-ranges":"bytes"}});}catch(error){return json({error:error instanceof Error?error.message:"Reel unavailable"},404);}}
  if(path==="/api/pages/select"&&request.method==="POST"){
   const body=await request.json() as {page_id?:string};if(!body.page_id)return json({error:"page_id is required"},400);
   const page=await env.DB.prepare("SELECT id FROM facebook_pages WHERE id=?").bind(body.page_id).first();if(!page)return json({error:"Page not found"},404);
   await env.DB.batch([env.DB.prepare("UPDATE facebook_pages SET is_active=0"),env.DB.prepare("UPDATE facebook_pages SET is_active=1 WHERE id=?").bind(body.page_id)]);
   return json({ok:true});
  }
  return json({error:"Not found"},404);
 },
 async scheduled(_controller:ScheduledController,env:Env,ctx:ExecutionContext){ctx.waitUntil((async()=>{try{await env.DB.prepare("UPDATE auto_queue_state SET last_cron_at=CURRENT_TIMESTAMP WHERE id=1").run();}catch(error){console.error("TrendSpark cron heartbeat failed",error instanceof Error?error.message:"unknown error");}const results=await Promise.allSettled([processDuePosts(env),replenishAutoQueue(env),processReelStatuses(env)]);const failures=results.filter((result):result is PromiseRejectedResult=>result.status==="rejected").map(result=>result.reason instanceof Error?result.reason.message:"unknown scheduled task error");if(failures.length)console.error("TrendSpark scheduled task failed",failures.join("; ").slice(0,700));await env.DB.prepare("UPDATE auto_queue_state SET last_cron_error=? WHERE id=1").bind(failures.length?failures.join("; ").slice(0,700):null).run().catch(error=>console.error("TrendSpark cron status update failed",error instanceof Error?error.message:"unknown error"));})());}
};
async function testPublish(_request:Request,env:Env):Promise<Response>{
 try{
  const prior=await env.DB.prepare("SELECT id,status,meta_post_id FROM posts WHERE caption LIKE 'TrendSpark connection test:%' ORDER BY created_at DESC LIMIT 1").first<{id:string;status:string;meta_post_id:string|null}>();
  if(prior)return json({ok:prior.status==="published",status:prior.status,error:prior.status==="published"?undefined:"A TrendSpark test post already exists; duplicate publishing is blocked.",meta_post_id:prior.meta_post_id,message:prior.status==="published"?"The one-time TrendSpark test post was already published. No duplicate was created.":"A previous test attempt exists and needs inspection; no duplicate was created."},prior.status==="published"?200:409);
  const page=await env.DB.prepare("SELECT id,page_name FROM facebook_pages WHERE is_active=1 LIMIT 1").first<{id:string;page_name:string}>();
  if(!page)return json({error:"No active Facebook Page is selected"},409);
  if(!env.SESSION_SECRET||env.SESSION_SECRET.length<32)return json({error:"Session encryption is not configured"},503);
  if(!env.AI||!supabaseStorageConfig(env))return json({error:"Image generation or Supabase Storage is not configured"},503);
  const caption="TrendSpark connection test: Our Facebook publishing connection is working. Thanks for following TrendSpark!";
  const prompt="Create a polished square editorial cartoon / 3D-style social media announcement illustration for a new global trend page. Use a lively abstract upward-trending line, a friendly spark character, modern deep-blue and warm-yellow palette, clean professional composition. No text, letters, logos, or watermark.";
  const image=await generateImageBytes(env,prompt,"Your Page Is Ready To Share","A reliable connection keeps publishing on track");
  const key="generated/"+crypto.randomUUID()+".png";
  await uploadSupabaseObject(env,key,image.bytes,"image/png");
  await env.DB.prepare("INSERT INTO media_assets(id,object_key,prompt,model,mime_type,byte_size,sha256) VALUES(?,?,?,?,?,?,?)").bind(crypto.randomUUID(),key,prompt+" | headline: TRENDSPARK CONNECTION TEST","@cf/black-forest-labs/flux-1-schnell","image/png",image.bytes.byteLength,image.hash).run();
  const id=crypto.randomUUID();
  await env.DB.prepare("INSERT INTO posts(id,page_id,trend_topic_id,caption,image_key,image_hash,scheduled_at,status) VALUES(?,?,NULL,?,?,?,?, 'queued')").bind(id,page.id,caption,key,image.hash,new Date().toISOString()).run();
  await env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,'test_publish_started','Admin-authorized one-time TrendSpark publishing test; automatic publishing remains off')").bind(id).run();
  await publishQueuedPost(env,id);
  const result=await env.DB.prepare("SELECT status,meta_post_id,last_error FROM posts WHERE id=?").bind(id).first<{status:string;meta_post_id:string|null;last_error:string|null}>();
  if(result?.status==="published")return json({ok:true,status:"published",meta_post_id:result.meta_post_id,page_name:page.page_name,auto_publish_remains_off:true,message:"The one-time TrendSpark test post was published successfully. Automatic publishing remains OFF."});
  return json({ok:false,status:result?.status||"unknown",error:result?.last_error||"Facebook did not confirm the test post.",auto_publish_remains_off:true},502);
 }catch(error){return json({ok:false,error:error instanceof Error?error.message:"Test publishing failed",auto_publish_remains_off:true},502);}
}
async function requestMagicLink(request:Request,env:Env):Promise<Response>{
 const isForm=request.headers.get("content-type")?.includes("application/x-www-form-urlencoded")||request.headers.get("content-type")?.includes("multipart/form-data");
 let body:{email?:string}={};
 if(isForm){const data=await request.formData().catch(()=>null);body={email:String(data?.get("email")||"")};}
 else body=await request.json().catch(()=>({})) as {email?:string};
 const email=String(body.email||"").trim().toLowerCase();
 const formReply=(message:string,status=200)=>new Response(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign-in status</title><body style="font:16px system-ui;background:#0b1020;color:#eef2ff;padding:28px;max-width:620px;margin:auto"><h2>Facebook AI Auto Poster</h2><p role="status">${message.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]||c))}</p><p><a style="color:#9fc1ff" href="/">Return to sign in</a></p></body></html>`,{status,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
 if(!env.ADMIN_EMAIL||!env.SUPABASE_URL||!env.SUPABASE_SECRET_KEY)return isForm?formReply("Passwordless email sign-in is not fully configured.",503):json({error:"Passwordless email sign-in is not fully configured"},503);
 if(!email||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return isForm?formReply("Enter a valid email address.",400):json({error:"Enter a valid email address"},400);
 if(email!==env.ADMIN_EMAIL.trim().toLowerCase())return isForm?formReply("If this address is authorized, a sign-in link has been sent. Check your inbox and spam folder."):json({ok:true,message:"If this address is authorized, a sign-in link has been sent."});
 const base=env.SUPABASE_URL.replace(/\/$/,"");
 const otpUrl=new URL(base+"/auth/v1/otp");otpUrl.searchParams.set("redirect_to",new URL("/auth/confirm",request.url).toString());
 const response=await fetch(otpUrl.toString(),{method:"POST",headers:{"apikey":env.SUPABASE_SECRET_KEY,"authorization":"Bearer "+env.SUPABASE_SECRET_KEY,"content-type":"application/json"},body:JSON.stringify({email,create_user:true})});
 if(!response.ok){const detail=await response.text().catch(()=> "");const message="Supabase could not send the sign-in email ("+response.status+"). Check Auth email settings and the redirect URL allowlist.";return isForm?formReply(message,502):json({error:message,detail:detail.slice(0,240)},502);}
 return isForm?formReply("Sign-in link sent. Check your inbox and spam folder."):json({ok:true,message:"Sign-in link sent"});
}
async function confirmMagicLink(request:Request,env:Env):Promise<Response>{
 const body=await request.json().catch(()=>({})) as {access_token?:string};
 const token=String(body.access_token||"").trim();
 if(!token||token.length>4096||!env.ADMIN_EMAIL||!env.SUPABASE_URL||!env.SUPABASE_SECRET_KEY||!env.SESSION_SECRET||env.SESSION_SECRET.length<32)return json({error:"Sign-in verification is not configured or the link is invalid"},400);
 const response=await fetch(env.SUPABASE_URL.replace(/\/$/,"")+"/auth/v1/user",{headers:{"apikey":env.SUPABASE_SECRET_KEY,"authorization":"Bearer "+token}});
 if(!response.ok)return json({error:"The sign-in link is invalid or expired. Request a new link."},401);
 const user=await response.json().catch(()=>({})) as {email?:string};
 if(String(user.email||"").trim().toLowerCase()!==env.ADMIN_EMAIL.trim().toLowerCase())return json({error:"This email address is not authorized for the admin dashboard"},403);
 const sessionToken=randomToken(),id=crypto.randomUUID(),hash=await sha256(sessionToken),expires=new Date(Date.now()+12*60*60*1000).toISOString();
 await env.DB.prepare("INSERT INTO admin_sessions(id,token_hash,expires_at) VALUES(?,?,?)").bind(id,hash,expires).run();
 const cookie=cookieName+"="+sessionToken+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=43200";
 return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":cookie}});
}
async function login(request:Request,env:Env):Promise<Response>{
 const form=request.headers.get("content-type")?.includes("application/x-www-form-urlencoded");
 const formData=form?new URLSearchParams(await request.text()):null; const body=form?{password:formData?.get("password")??undefined}:await request.json().catch(()=>({})) as {password?:string};
 const fail=(message:string,status:number)=>form?new Response("<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'><title>Sign in failed</title><body style='font:16px system-ui;background:#0b1020;color:#eef2ff;padding:24px'><h2>Sign in failed</h2><p>"+message+"</p><p><a style='color:#9bbcff' href='/'>Return to sign in</a></p></body>",{status,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}}):json({error:message},status);
 if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET||env.SESSION_SECRET.length<32)return fail("Configure ADMIN_PASSWORD and a SESSION_SECRET containing at least 32 characters",503);
 if(!body.password||!(await constantTimeEqual(String(body.password),env.ADMIN_PASSWORD)))return fail("Invalid password",401);
 const token=randomToken(),id=crypto.randomUUID(),hash=await sha256(token),expires=new Date(Date.now()+24*60*60*1000).toISOString();
 await env.DB.prepare("INSERT INTO admin_sessions(id,token_hash,expires_at) VALUES(?,?,?)").bind(id,hash,expires).run();
 const cookie=cookieName+"="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400";
 if(form)return new Response(null,{status:303,headers:{"location":"/","cache-control":"no-store","set-cookie":cookie}});
 return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":cookie}});
}
async function logout(request:Request,env:Env):Promise<Response>{
 const token=getCookie(request,cookieName);if(token)await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash=?").bind(await sha256(token)).run();
 return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":cookieName+"=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"}});
}
async function getSession(request:Request,env:Env):Promise<{id:string}|null>{
 const token=getCookie(request,cookieName);if(!token)return null;
 const row=await env.DB.prepare("SELECT id FROM admin_sessions WHERE token_hash=? AND expires_at>?").bind(await sha256(token),new Date().toISOString()).first<{id:string}>();
 return row??null;
}
async function facebookCallback(request:Request,env:Env):Promise<Response>{
 const url=new URL(request.url),code=url.searchParams.get("code"),state=url.searchParams.get("state");
 if(url.searchParams.get("error"))return new Response("Facebook authorization was cancelled or denied. Return to the dashboard and try again.",{status:400});
 if(!code||!state||!metaAppId(env)||!metaAppSecret(env)||!metaRedirectUri(env)||!env.SESSION_SECRET||env.SESSION_SECRET.length<32)return new Response("Facebook OAuth is not fully configured. Check Meta credentials and a 32+ character SESSION_SECRET.",{status:503});
 const session=await getSession(request,env);if(!session)return new Response("Your admin session expired. Sign in and connect Facebook again.",{status:401});
 const stateHash=await sha256(state),row=await env.DB.prepare("SELECT state_hash FROM oauth_states WHERE state_hash=? AND session_id=? AND expires_at>?").bind(stateHash,session.id,new Date().toISOString()).first();
 if(!row)return new Response("Invalid or expired OAuth state. Start the connection again.",{status:400});
 await env.DB.prepare("DELETE FROM oauth_states WHERE state_hash=?").bind(stateHash).run();
 const graph=graphVersion(env),exchange=new URL("https://graph.facebook.com/"+graph+"/oauth/access_token");
 exchange.searchParams.set("client_id",metaAppId(env));exchange.searchParams.set("client_secret",metaAppSecret(env));exchange.searchParams.set("redirect_uri",metaRedirectUri(env));exchange.searchParams.set("code",code);
 const shortToken=await graphRequest(exchange.toString());if(!shortToken.access_token)throw new Error("Meta did not return a user access token");
 const longUrl=new URL("https://graph.facebook.com/"+graph+"/oauth/access_token");longUrl.searchParams.set("grant_type","fb_exchange_token");longUrl.searchParams.set("client_id",metaAppId(env));longUrl.searchParams.set("client_secret",metaAppSecret(env));longUrl.searchParams.set("fb_exchange_token",shortToken.access_token);
 const longToken=await graphRequest(longUrl.toString()),userToken=longToken.access_token||shortToken.access_token;
 const pagesUrl=new URL("https://graph.facebook.com/"+graph+"/me/accounts");pagesUrl.searchParams.set("fields","id,name,access_token,tasks");pagesUrl.searchParams.set("limit","100");pagesUrl.searchParams.set("access_token",userToken);
 const pageResult=await graphRequest(pagesUrl.toString()),pages=Array.isArray(pageResult.data)?pageResult.data:[];
 if(!pages.length)return Response.redirect(new URL("/?facebook=no-pages",url.origin).toString(),302);
 const statements=[];
 for(const p of pages){if(!p.id||!p.access_token)continue;const encrypted=await encryptToken(p.access_token,env.SESSION_SECRET);
  statements.push(env.DB.prepare("INSERT INTO facebook_pages(id,page_name,page_access_token_enc,token_expires_at,is_active) VALUES(?,?,?,?,0) ON CONFLICT(id) DO UPDATE SET page_name=excluded.page_name,page_access_token_enc=excluded.page_access_token_enc,token_expires_at=excluded.token_expires_at").bind(String(p.id),String(p.name||"Facebook Page"),encrypted,null));
 }
 if(statements.length)await env.DB.batch(statements);
 return Response.redirect(new URL("/?facebook=connected",url.origin).toString(),302);
}
async function graphRequest(url:string):Promise<any>{const response=await fetch(url);const data=await response.json().catch(()=>({})) as any;if(!response.ok||data.error)throw new Error(data.error?.message||"Meta Graph API request failed ("+response.status+")");return data;}
function graphVersion(env:Env){const v=env.META_GRAPH_VERSION||GRAPH_DEFAULT;return /^v\d+\.\d+$/.test(v)?v:GRAPH_DEFAULT;}
function getCookie(request:Request,name:string){return (request.headers.get("cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="))?.slice(name.length+1)||null;}
function randomToken(){const bytes=crypto.getRandomValues(new Uint8Array(32));return base64url(bytes);}
function base64url(bytes:Uint8Array){let s="";for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
async function sha256(value:string){const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");}
async function constantTimeEqual(a:string,b:string){const ah=await sha256(a),bh=await sha256(b);let diff=0;for(let i=0;i<ah.length;i++)diff|=ah.charCodeAt(i)^bh.charCodeAt(i);return diff===0;}
async function encryptionKey(secret:string){const raw=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(secret));return crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt","decrypt"]);}
async function encryptToken(value:string,secret:string){const iv=crypto.getRandomValues(new Uint8Array(12)),key=await encryptionKey(secret),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(value));return "v1."+base64url(iv)+"."+base64url(new Uint8Array(cipher));}
async function decryptToken(value:string,secret:string){const [version,ivText,dataText]=value.split(".");if(version!=="v1"||!ivText||!dataText)throw new Error("Unsupported encrypted token format");const decode=(s:string)=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));const key=await encryptionKey(secret),plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:decode(ivText)},key,decode(dataText));return new TextDecoder().decode(plain);}
async function fetchGoogleTrends(env:Env){
 const cached=await env.DB.prepare("SELECT payload FROM trend_feed_cache WHERE id=1 AND expires_at>CURRENT_TIMESTAMP").first<{payload:string}>();
 if(cached){try{return JSON.parse(cached.payload) as {ok:boolean;region:string;regions_checked:number;regions_requested:number;fetched_at:string;trends:any[]};}catch{}}
 // Aggregate Google Trending Now RSS signals across multiple major markets.
 const regions=["US","GB","IN","CA","AU","JP","DE","FR","BR","KR","SG","ZA"];
 type FeedItem={id:number;topic:string;traffic:string;published_at:string;region:string;source:string};
 const fetchRegion=async(region:string):Promise<FeedItem[]>=>{
  const url="https://trends.google.com/trending/rss?geo="+region;
  let response:Response|undefined;
  for(let attempt=0;attempt<2;attempt++){
   try{
    response=await fetch(url,{headers:{"user-agent":"Mozilla/5.0 (compatible; TrendSpark/1.0)","accept":"application/rss+xml, application/xml, text/xml","accept-language":"en-US,en;q=0.9","referer":"https://trends.google.com/"}});
   }catch(error){
    if(attempt===0){await new Promise(resolve=>setTimeout(resolve,400));continue;}
    throw new Error(region+" Trends feed network error: "+(error instanceof Error?error.message:"fetch failed"));
   }
   if(response.ok)break;
   if(attempt===0&&[408,429,500,502,503,504].includes(response.status)){await new Promise(resolve=>setTimeout(resolve,500));continue;}
   throw new Error(region+" Trends feed returned HTTP "+response.status);
  }
  if(!response?.ok)throw new Error(region+" Trends feed did not return a successful response");
  const xml=await response.text();
  const decode=(value:string)=>value.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
  const items=[...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0,30).map((match,index)=>{
   const field=(tag:string)=>{const hit=match[1].match(new RegExp("<"+tag+"[^>]*>([\\s\\S]*?)<\\/"+tag+">","i"));return hit?decode(hit[1].replace(/<!\[CDATA\[|\]\]>/g,"").trim()):"";};
   return{id:index+1,topic:field("title"),traffic:field("ht:approx_traffic"),published_at:field("pubDate"),region,source:"Google Trends RSS"};
  }).filter(item=>item.topic);
  if(!items.length)throw new Error(region+" Trends feed contained no parseable items");
  return items;
 };
 const results:PromiseSettledResult<FeedItem[]>[]=[];
 for(let offset=0;offset<regions.length;offset+=3){
  results.push(...await Promise.allSettled(regions.slice(offset,offset+3).map(fetchRegion)));
 }
 const merged=new Map<string,{id:number;topic:string;traffic:string;published_at:string;regions:string[];source:string}>();
 let successfulRegions=0;
 const failures:string[]=[];
 for(let index=0;index<results.length;index++){
  const result=results[index];
  if(result.status!=="fulfilled"){failures.push(regions[index]+": "+(result.reason instanceof Error?result.reason.message:String(result.reason)));continue;}
  successfulRegions++;
  for(const item of result.value){
   const key=item.topic.toLocaleLowerCase().replace(/\s+/g," ").trim();
   const existing=merged.get(key);
   if(existing){if(!existing.regions.includes(item.region))existing.regions.push(item.region);if(Date.parse(item.published_at)>Date.parse(existing.published_at))existing.published_at=item.published_at;}
   else merged.set(key,{id:merged.size+1,topic:item.topic,traffic:item.traffic,published_at:item.published_at,regions:[item.region],source:"Google Trends RSS"});
  }
 }
 if(!successfulRegions)throw new Error("No worldwide Google Trends feeds were available. "+failures.slice(0,6).join("; ").slice(0,900));
 const output={ok:true,region:"GLOBAL",regions_checked:successfulRegions,regions_requested:regions.length,fetched_at:new Date().toISOString(),trends:[...merged.values()].map(item=>({...item,international_score:Math.round((item.regions.length*15+trendScore(item))*100)/100})).sort((a,b)=>b.international_score-a.international_score).slice(0,60)};
 await env.DB.prepare("INSERT INTO trend_feed_cache(id,payload,fetched_at,expires_at,last_error) VALUES(1,?,CURRENT_TIMESTAMP,datetime('now','+10 minutes'),NULL) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,fetched_at=excluded.fetched_at,expires_at=excluded.expires_at,last_error=NULL").bind(JSON.stringify(output)).run();
 return output;
}
async function reconcilePost(request:Request,env:Env):Promise<Response>{
 const body=await request.json().catch(()=>({})) as {post_id?:string;action?:string;meta_post_id?:string;confirm_not_published?:boolean};
 if(!body.post_id||!body.action)return json({error:"post_id and action are required"},400);
 const post=await env.DB.prepare("SELECT id,page_id,status,last_error FROM posts WHERE id=?").bind(body.post_id).first<{id:string;page_id:string;status:string;last_error:string|null}>();
 if(!post||post.status!=="failed")return json({error:"Only an existing failed post can be reconciled"},409);
 if(body.action==="mark_published"){
  const metaId=String(body.meta_post_id||"").trim();
  if(!metaId||metaId.length>200)return json({error:"A verified Facebook post ID is required"},400);
  const result=await env.DB.prepare("UPDATE posts SET status='published',meta_post_id=?,published_at=?,last_error=NULL WHERE id=? AND status='failed'").bind(metaId,new Date().toISOString(),post.id).run();
  if(!result.meta.changes)return json({error:"Post status changed; refresh and try again"},409);
  await env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,'reconciled_published',?)").bind(post.id,"Admin verified the Page post and supplied Meta ID "+metaId).run();
  return json({ok:true,status:"published"});
 }
 if(body.action==="requeue"){
  if(body.confirm_not_published!==true)return json({error:"Explicit confirmation that the post is absent from Facebook is required"},400);
  if(!String(post.last_error||"").includes("Ambiguous Meta publish outcome"))return json({error:"This post is not marked as an ambiguous outcome; use normal failure diagnostics instead"},409);
  const settings=await env.DB.prepare("SELECT timezone,schedule_anchor,interval_hours,posts_per_day FROM settings WHERE id=1").first<{timezone:string;schedule_anchor:string;interval_hours:number;posts_per_day:number}>();
  if(!settings)return json({error:"Schedule settings are missing"},503);
  const candidates=nextScheduleSlots(new Date(),settings.timezone,settings.schedule_anchor,settings.interval_hours,settings.posts_per_day);
  const occupied=await env.DB.prepare("SELECT scheduled_at FROM posts WHERE status IN ('draft','queued','publishing','published') AND scheduled_at>=?").bind(new Date().toISOString()).all<{scheduled_at:string}>();
  const used=new Set(occupied.results.map(x=>x.scheduled_at)),slot=candidates.find(x=>!used.has(x));
  if(!slot)return json({error:"No free upcoming schedule slot is available. Try again after a slot opens."},409);
  const result=await env.DB.prepare("UPDATE posts SET status='queued',scheduled_at=?,last_error=NULL WHERE id=? AND status='failed'").bind(slot,post.id).run();
  if(!result.meta.changes)return json({error:"Post status changed; refresh and try again"},409);
  await env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,'reconciled_requeued',?)").bind(post.id,"Admin confirmed post absent from Facebook; requeued for "+slot).run();
  return json({ok:true,status:"queued",scheduled_at:slot});
 }
 return json({error:"Unsupported reconciliation action"},400);
}
async function approveDraft(request:Request,env:Env):Promise<Response>{
 const body=await request.json().catch(()=>({})) as {post_id?:string};
 if(!body.post_id)return json({error:"post_id is required"},400);
 const result=await env.DB.prepare("UPDATE posts SET status='queued',last_error=NULL WHERE id=? AND status='draft' AND scheduled_at>?").bind(body.post_id,new Date().toISOString()).run();
 if(!result.meta.changes)return json({error:"Draft not found, already reviewed, or its scheduled time has passed"},409);
 await env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,'approved','Admin approved draft for scheduled publishing')").bind(body.post_id).run();
 return json({ok:true,status:"queued"});
}
async function processDuePosts(env:Env){
 const settings=await env.DB.prepare("SELECT auto_publish,timezone,posts_per_day,interval_hours FROM settings WHERE id=1").first<{auto_publish:number;timezone:string;posts_per_day:number;interval_hours:number}>();
 if(!settings||settings.auto_publish!==1)return;
 const now=new Date();
 // Enforce the global spacing even for retries or manually queued overdue posts.
 const last=await env.DB.prepare("SELECT published_at FROM posts WHERE status='published' AND published_at IS NOT NULL ORDER BY published_at DESC LIMIT 1").first<{published_at:string}>();
 if(last&&now.getTime()-new Date(last.published_at).getTime()<settings.interval_hours*60*60*1000)return;
 // TrendSpark is configured for India time. Count today's successful posts in
 // Asia/Kolkata so retries cannot exceed the configured daily publishing cap.
 if(settings.timezone==="Asia/Kolkata"){
  const today=await env.DB.prepare("SELECT COUNT(*) AS total FROM posts WHERE status='published' AND published_at IS NOT NULL AND date(published_at,'+5 hours 30 minutes')=date('now','+5 hours 30 minutes')").first<{total:number}>();
  if((today?.total||0)>=settings.posts_per_day)return;
 }
 // Publish at most one due post per cron tick. If the Worker was delayed and
 // several slots are overdue, this prevents a catch-up burst that would break
 // the configured spacing between Facebook posts.
 const due=await env.DB.prepare("SELECT id FROM posts WHERE status='queued' AND scheduled_at<=? ORDER BY scheduled_at LIMIT 1").bind(now.toISOString()).all<{id:string}>();
 for(const item of due.results){try{await publishQueuedPost(env,item.id);}catch(error){await env.DB.prepare("UPDATE posts SET status='failed',last_error=? WHERE id=? AND status='publishing'").bind("Publisher stopped safely: "+(error instanceof Error?error.message:"unknown error"),item.id).run();}}
}
async function publishQueuedPost(env:Env,id:string){
 const claim=await env.DB.prepare("UPDATE posts SET status='publishing',attempts=attempts+1 WHERE id=? AND status='queued'").bind(id).run();
 if(!claim.meta.changes)return;
 const post=await env.DB.prepare("SELECT p.id,p.page_id,p.caption,p.image_key,p.attempts,COALESCE(m.mime_type,'image/jpeg') AS mime_type,f.page_access_token_enc FROM posts p JOIN facebook_pages f ON f.id=p.page_id LEFT JOIN media_assets m ON m.object_key=p.image_key WHERE p.id=?").bind(id).first<{id:string;page_id:string;caption:string;image_key:string;attempts:number;mime_type:string;page_access_token_enc:string}>();
 if(!post){await env.DB.prepare("UPDATE posts SET status='failed',last_error='Connected Page token record is missing' WHERE id=?").bind(id).run();return;}
 if(!env.SESSION_SECRET||env.SESSION_SECRET.length<32){await env.DB.prepare("UPDATE posts SET status='failed',last_error='SESSION_SECRET is not configured' WHERE id=?").bind(id).run();return;}
 let requestStarted=false;
 try{
  const token=await decryptToken(post.page_access_token_enc,env.SESSION_SECRET);
  const bytes=await downloadSupabaseObject(env,post.image_key);
  const form=new FormData();
  form.set("message",post.caption);
  form.set("access_token",token);
  const mimeType=post.mime_type==="image/png"?"image/png":"image/jpeg";
  const extension=mimeType==="image/png"?"png":"jpg";
  form.set("source",new Blob([bytes.slice().buffer as ArrayBuffer],{type:mimeType}),"facebook-post."+extension);
  requestStarted=true;
  const response=await fetch("https://graph.facebook.com/"+graphVersion(env)+"/"+encodeURIComponent(post.page_id)+"/photos",{method:"POST",body:form});
  const data=await response.json().catch(()=>({})) as any;
  if(!response.ok||data.error){
   const code=Number(data.error?.code||0),transient=[1,2,4,17,32,341,613].includes(code);
   const message=String(data.error?.message||"Meta Graph API rejected the photo upload ("+response.status+")").slice(0,500);
   if(transient&&post.attempts<3){
    const retryAt=new Date(Date.now()+Math.pow(3,post.attempts)*5*60*1000).toISOString();
    await env.DB.prepare("UPDATE posts SET status='queued',scheduled_at=?,last_error=? WHERE id=? AND status='publishing'").bind(retryAt,message,id).run();
    await env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,'retry_scheduled',?)").bind(id,"Retry at "+retryAt+": "+message).run();
   }else{
    await env.DB.prepare("UPDATE posts SET status='failed',last_error=? WHERE id=? AND status='publishing'").bind(message,id).run();
    await env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,'publish_failed',?)").bind(id,message).run();
   }
   return;
  }
  const metaId=String(data.post_id||data.id||"");
  if(!metaId)throw new Error("Meta accepted the upload but returned no post identifier; manual reconciliation required");
  await env.DB.prepare("UPDATE posts SET status='published',meta_post_id=?,published_at=?,last_error=NULL WHERE id=? AND status='publishing'").bind(metaId,new Date().toISOString(),id).run();
  await env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,'published',?)").bind(id,"Meta post ID "+metaId).run();
 }catch(error){
  const message=(requestStarted?"Ambiguous Meta publish outcome; not retried automatically. ":"Publish failed before Meta request. ")+(error instanceof Error?error.message:"unknown error");
  await env.DB.prepare("UPDATE posts SET status='failed',last_error=? WHERE id=? AND status='publishing'").bind(message.slice(0,700),id).run();
  await env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,'publish_failed',?)").bind(id,message.slice(0,700)).run();
 }
}

function supabaseStorageConfig(env:Env){
 if(!env.SUPABASE_URL||!env.SUPABASE_SECRET_KEY)return null;
 let base:URL;try{base=new URL(env.SUPABASE_URL);}catch{return null;}
 if(base.protocol!=="https:"||base.username||base.password)return null;
 const bucket=env.SUPABASE_BUCKET||"fb-auto-poster-media";
 if(!/^[a-z0-9][a-z0-9_-]{1,62}$/.test(bucket))return null;
 return{base:base.origin.replace(/\/$/,""),key:env.SUPABASE_SECRET_KEY,bucket};
}
function storageObjectUrl(config:{base:string;key:string;bucket:string},path:string,authenticated=false){
 const encoded=path.split("/").map(encodeURIComponent).join("/");
 return config.base+"/storage/v1/object/"+(authenticated?"authenticated/":"")+encodeURIComponent(config.bucket)+"/"+encoded;
}
async function uploadSupabaseObject(env:Env,path:string,bytes:Uint8Array,mimeType:string){
 const config=supabaseStorageConfig(env);if(!config)throw new Error("Configure SUPABASE_URL and SUPABASE_SECRET_KEY; create the private Storage bucket first");
 const response=await fetch(storageObjectUrl(config,path),{method:"POST",headers:{"apikey":config.key,"authorization":"Bearer "+config.key,"content-type":mimeType,"cache-control":"3600","x-upsert":"false"},body:bytes.slice().buffer as ArrayBuffer});
 if(!response.ok){const detail=await response.text().catch(()=>"");throw new Error("Supabase Storage upload failed ("+response.status+")"+(detail?" — "+detail.slice(0,240):""));}
}
async function downloadSupabaseObject(env:Env,path:string){
 const config=supabaseStorageConfig(env);if(!config)throw new Error("Supabase Storage is not configured");
 const response=await fetch(storageObjectUrl(config,path,true),{headers:{"apikey":config.key,"authorization":"Bearer "+config.key}});
 if(!response.ok)throw new Error("Supabase Storage download failed ("+response.status+")");
 return new Uint8Array(await response.arrayBuffer());
}
async function generateDraftQueue(request:Request,env:Env):Promise<Response>{try{return await generateDraftQueueUnsafe(request,env);}catch(error){return json({error:error instanceof Error?error.message:"Draft generation failed"},502);}}
async function generateDraftQueueUnsafe(request:Request,env:Env,autoQueue=false):Promise<Response>{
 if(!env.AI)return json({error:"Workers AI is not configured"},503);
 if(!supabaseStorageConfig(env))return json({error:"Supabase Storage is not configured"},503);
 const active=await env.DB.prepare("SELECT id FROM facebook_pages WHERE is_active=1 LIMIT 1").first<{id:string}>();
 if(!active)return json({error:"Connect a Facebook Page and select it before creating drafts"},409);
 const body=await request.json().catch(()=>({})) as {count?:number};
 const count=Math.max(1,Math.min(6,Math.floor(Number(body.count)||1)));
 const settings=await env.DB.prepare("SELECT timezone,schedule_anchor,interval_hours,posts_per_day FROM settings WHERE id=1").first<{timezone:string;schedule_anchor:string;interval_hours:number;posts_per_day:number}>();
 if(!settings)return json({error:"Schedule settings are missing"},503);
 const slots=nextScheduleSlots(new Date(),settings.timezone,settings.schedule_anchor,settings.interval_hours,settings.posts_per_day);
 const existing=await env.DB.prepare("SELECT scheduled_at FROM posts WHERE scheduled_at>=? AND status!='cancelled' ORDER BY scheduled_at").bind(new Date().toISOString()).all<{scheduled_at:string}>();
 const occupied=new Set(existing.results.map(x=>x.scheduled_at));
 const available=slots.filter(x=>!occupied.has(x)).slice(0,count);
 if(!available.length)return json({ok:true,created:0,message:"All upcoming schedule slots already have posts"});
 const feed=await fetchGoogleTrends(env),used=await env.DB.prepare("SELECT topic FROM trend_topics WHERE discovered_at>=datetime('now','-14 days')").all<{topic:string}>();
 const seen=new Set(used.results.map(x=>x.topic.toLowerCase()));
 const candidates=feed.trends.filter(x=>!seen.has(x.topic.toLowerCase())&&!isSensitiveTrend(x.topic)).map((x:any)=>({...x,score:Number(x.international_score)||trendScore(x)})).sort((a:any,b:any)=>b.score-a.score);
 const created:any[]=[];
 let lastImageError:unknown=null;
 for(let i=0;i<candidates.length&&created.length<available.length;i++){
  const trend=candidates[i],topicId=crypto.randomUUID(),postId=crypto.randomUUID();
  const prompt="Create a value-first Facebook post for an international audience. Topic: "+trend.topic+". Trending markets: "+(trend.regions||[]).join(", ")+". The audience should learn one useful thing and enjoy the visual. Do not invent statistics, quotes, dates, causes, predictions, medical/financial/legal advice, or breaking-news details. Use only well-established context you can state confidently; if the trend is ambiguous or too recent to explain safely, give a clearly framed context question or a timeless practical takeaway rather than guessing. Return JSON only with string keys caption, image_headline, image_takeaway, image_prompt. caption: 300–500 characters; open with a natural curiosity hook, explain one accurate and useful point in plain English, add a practical implication or surprising context, then end with one genuine discussion question; max two relevant hashtags; no engagement bait, 'comment YES', fake urgency, or unsupported claims. image_headline: 4–8 punchy English words, ideally under 45 characters, accurate and curiosity-led. image_takeaway: one concrete useful insight in 5–10 words, under 65 characters, understandable without the caption; avoid vague slogans. image_prompt: under 450 characters; original colourful editorial cartoon / polished 3D illustration that visually explains the idea with one expressive focal scene, a clever visual metaphor, a little humour or emotional warmth, strong contrast and uncluttered composition. Show the actual concept, not a generic globe/phone/robot unless relevant. No embedded text, letters, logos, celebrities, copyrighted characters, misleading imagery, or real-person likenesses. No placeholders.";
  let caption="",imageHeadline="",imageTakeaway="",imagePrompt="",usedCaptionFallback=false,lastCaptionError:unknown=null;
  for(let attempt=0;attempt<2&&!caption;attempt++){
   try{
    const generated=await env.AI.run("@cf/zai-org/glm-4.7-flash",{prompt,max_tokens:320,temperature:0.1,response_format:{type:"json_object"},chat_template_kwargs:{enable_thinking:false}} as any) as {response?:string;text?:string;choices?:Array<{text?:string}>};
    const rawText=String(generated.response||generated.text||generated.choices?.[0]?.text||"").trim();
    const jsonStart=rawText.indexOf("{"),jsonEnd=rawText.lastIndexOf("}");
    if(jsonStart<0||jsonEnd<=jsonStart)throw new Error("Caption model returned no JSON object");
    const content=JSON.parse(rawText.slice(jsonStart,jsonEnd+1)) as {caption?:string;image_headline?:string;image_takeaway?:string;image_prompt?:string};
    const nextCaption=String(content.caption||"").trim();
    const nextHeadline=String(content.image_headline||"").trim();
    const nextTakeaway=String(content.image_takeaway||"").trim();
    const nextImagePrompt=String(content.image_prompt||"").trim();
    const headlineWordCount=nextHeadline.split(/\s+/).filter(Boolean).length;
    const takeawayWordCount=nextTakeaway.split(/\s+/).filter(Boolean).length;
    if(!nextCaption||nextCaption.length<180||nextCaption.length>700||nextHeadline.length<8||nextHeadline.length>65||headlineWordCount<4||headlineWordCount>8||nextTakeaway.length<18||nextTakeaway.length>65||takeawayWordCount<5||takeawayWordCount>10||nextImagePrompt.length<20||nextImagePrompt.length>700)throw new Error("Caption model returned invalid value-first content lengths");
    caption=nextCaption;
    imageHeadline=nextHeadline;
    imageTakeaway=nextTakeaway;
    imagePrompt=nextImagePrompt;
   }catch(error){lastCaptionError=error;}
  }
  if(!caption){
   if(autoQueue){console.warn("Skipping trend because value-first copy failed validation",trend.topic,lastCaptionError);continue;}
   usedCaptionFallback=true;
   const displayTopic=trend.topic.replace(/\\s+/g," ").trim();
   caption="What stands out to you about "+displayTopic+"? Join the global conversation. #TrendingNow";
   imageHeadline=("The Story Behind "+displayTopic).split(/\s+/).slice(0,8).join(" ").slice(0,60);
   imageTakeaway="Understand the context before sharing the story";
   imagePrompt="A colorful original editorial cartoon / polished 3D explainer illustration about "+displayTopic+". One clear visual metaphor, expressive character, warm humour, strong composition, no text, logos, real people or copyrighted material.";
   if(caption.length>700||imagePrompt.length>700)throw new Error("Trend topic is too long for safe fallback content: "+String(lastCaptionError||"invalid model response"));
  }
  let image:{bytes:Uint8Array;hash:string}|null=null;
  for(let imageAttempt=0;imageAttempt<2&&!image;imageAttempt++){
   try{image=await generateImageBytes(env,imagePrompt+(imageAttempt===0?"":" Create a simpler, clearly different visual composition."),imageHeadline,imageTakeaway);}
   catch(error){lastImageError=error;}
  }
  if(!image){console.warn("TrendSpark image generation failed for topic; trying the next worldwide trend",lastImageError instanceof Error?lastImageError.message:"unknown image error");continue;}
  const hash=image.hash,existingAsset=await env.DB.prepare("SELECT object_key FROM media_assets WHERE sha256=?").bind(hash).first<{object_key:string}>();
  const key=existingAsset?.object_key||"generated/"+crypto.randomUUID()+".png";
  if(!existingAsset)await uploadSupabaseObject(env,key,image.bytes,"image/png");
  await env.DB.prepare("INSERT INTO trend_topics(id,topic,source,region,score,expires_at) VALUES(?,?,?,?,?,datetime('now','+24 hours'))").bind(topicId,trend.topic,trend.source,"GLOBAL",trend.score).run();
  if(!existingAsset)await env.DB.prepare("INSERT INTO media_assets(id,object_key,prompt,model,mime_type,byte_size,sha256) VALUES(?,?,?,?,?,?,?)").bind(crypto.randomUUID(),key,imagePrompt+" | headline: "+imageHeadline+" | takeaway: "+imageTakeaway,"@cf/black-forest-labs/flux-1-schnell","image/png",image.bytes.byteLength,hash).run();
  const postStatus=autoQueue?"queued":"draft";
  await env.DB.prepare("INSERT INTO posts(id,page_id,trend_topic_id,caption,image_key,image_hash,scheduled_at,status) VALUES(?,?,?,?,?,?,?,?)").bind(postId,active.id,topicId,caption,key,hash,available[created.length],postStatus).run();
  if(autoQueue)await env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,?,?)").bind(postId,usedCaptionFallback?"auto_queued_fallback":"auto_queued",usedCaptionFallback?"Safe neutral caption fallback used because the caption model returned an invalid response":"Generated from worldwide trends by the scheduled automation").run();
  created.push({id:postId,topic:trend.topic,scheduled_at:available[created.length],status:postStatus});
 }
 if(autoQueue&&created.length===0&&lastImageError)throw new Error("Image generation failed for all available replacement trends: "+(lastImageError instanceof Error?lastImageError.message:"unknown image error"));
 return json({ok:true,created:created.length,posts:created,remaining_candidates:candidates.length-created.length},201);
}
async function replenishAutoQueue(env:Env){
 const settings=await env.DB.prepare("SELECT auto_publish FROM settings WHERE id=1").first<{auto_publish:number}>();
 if(!settings||settings.auto_publish!==1)return;
 const lease=await env.DB.prepare("UPDATE auto_queue_state SET lease_until=datetime('now','+20 minutes') WHERE id=1 AND (lease_until IS NULL OR lease_until<CURRENT_TIMESTAMP) AND (retry_after IS NULL OR retry_after<=CURRENT_TIMESTAMP)").run();
 if(!lease.meta.changes)return;
 let created=0,errorText:string|null=null;
 try{
  const request=new Request("https://internal/auto-queue",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({count:1})});
  const response=await generateDraftQueueUnsafe(request,env,true);
  const result=await response.json() as {created?:number;error?:string;message?:string};
  if(!response.ok)throw new Error(result.error||result.message||("Queue generation returned "+response.status));
  created=Number(result.created)||0;
 }catch(error){errorText=(error instanceof Error?error.message:"Automatic queue generation failed").slice(0,700);}
 await env.DB.prepare("UPDATE auto_queue_state SET lease_until=NULL,last_run_at=CURRENT_TIMESTAMP,last_created=?,last_error=?,retry_after=CASE WHEN ? IS NULL THEN NULL ELSE datetime('now','+1 minute') END WHERE id=1").bind(created,errorText,errorText).run();
}
function isSensitiveTrend(topic:string){return /\b(suicide|self[- ]?harm|rape|murder|mass shooting|terror(?:ism|ist)?|bombing|explosion|fatal|killed|death toll|earthquake|flood|cyclone|tornado|hurricane|thunderstorm|severe weather|wildfire|tsunami|blizzard|heatwave|flash flood|storm warning|weather alert|evacuation|war|hostage|child abuse)\b/i.test(topic);}
function trendScore(item:{topic:string;traffic?:string;published_at?:string}){
 const traffic=Number(String(item.traffic||"").replace(/[^0-9]/g,""))||0;
 const magnitude=traffic>0?Math.min(40,Math.log10(traffic+1)*8):5;
 const age=item.published_at?Math.max(0,24-(Date.now()-new Date(item.published_at).getTime())/3600000):8;
 const lengthPenalty=item.topic.length>90?8:0;
 return Math.max(0,Math.round((magnitude+age-lengthPenalty)*100)/100);
}
async function digestImageBytes(bytes:Uint8Array){
 const buffer=new ArrayBuffer(bytes.byteLength);
 new Uint8Array(buffer).set(bytes);
 return crypto.subtle.digest("SHA-256",buffer);
}
async function generateImageBytes(env:Env,prompt:string,headline:string,takeaway="A simple idea worth understanding and sharing"){
 const generated=await env.AI!.run("@cf/black-forest-labs/flux-1-schnell",{prompt:"Create a high-quality original square social media illustration in a colorful editorial cartoon / polished 3D storytelling style. Use expressive but non-identifiable characters or visual metaphors, vibrant yet balanced colors, a clear focal subject and uncluttered composition. Do not include any words, letters, logos, brand marks, watermarks, copyrighted characters, or identifiable real people. Visual concept: "+prompt,steps:4});
 if(!generated.image)throw new Error("Image model returned no image payload");
 const binary=atob(generated.image),baseBytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
 if(baseBytes.byteLength<1024||baseBytes.byteLength>10*1024*1024)throw new Error("Generated image size is outside the accepted 1 KB–10 MB range");
 const bytes=await composeSocialImage(baseBytes,headline,takeaway);
 if(bytes.byteLength<1024||bytes.byteLength>10*1024*1024)throw new Error("Composed social image size is outside the accepted 1 KB–10 MB range");
 const digest=await digestImageBytes(bytes),hash=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
 return{bytes,hash};
}


async function publishReelNow(request:Request,env:Env):Promise<Response>{
 const body=await request.json().catch(()=>({})) as {reel_id?:string};
 const id=String(body.reel_id||"").trim();
 if(!/^[A-Za-z0-9-]{20,50}$/.test(id))return json({error:"A valid Reel ID is required"},400);
 const claim=await env.DB.prepare("UPDATE reel_posts SET status='publishing',attempts=attempts+1,last_error=NULL WHERE id=? AND status='draft'").bind(id).run();
 if(!claim.meta.changes)return json({error:"Reel is not an unpublished draft. It may already be publishing or may have been published."},409);
 let metaVideoId="";
 try{
  if(!env.SESSION_SECRET||env.SESSION_SECRET.length<32)throw new Error("SESSION_SECRET is not configured");
  const reel=await env.DB.prepare("SELECT r.id,r.page_id,r.title,r.caption,r.video_key,r.byte_size,f.page_access_token_enc FROM reel_posts r JOIN facebook_pages f ON f.id=r.page_id WHERE r.id=?").bind(id).first<{id:string;page_id:string;title:string;caption:string;video_key:string;byte_size:number;page_access_token_enc:string}>();
  if(!reel)throw new Error("Reel or connected Page token not found");
  const token=await decryptToken(reel.page_access_token_enc,env.SESSION_SECRET);
  const bytes=await downloadSupabaseObject(env,reel.video_key);
  if(bytes.byteLength!==reel.byte_size||bytes.byteLength<50000||bytes.byteLength>50*1024*1024)throw new Error("Stored Reel size does not match its validated metadata");
  if(bytes[4]!==0x66||bytes[5]!==0x74||bytes[6]!==0x79||bytes[7]!==0x70)throw new Error("Stored Reel is not a valid MP4 container");
  const graph="https://graph.facebook.com/"+graphVersion(env)+"/"+encodeURIComponent(reel.page_id)+"/video_reels";
  const startForm=new URLSearchParams({upload_phase:"start",access_token:token});
  const startResponse=await fetch(graph,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:startForm});
  const startData=await startResponse.json().catch(()=>({})) as any;
  if(!startResponse.ok||startData.error)throw new Error("Meta Reel upload initialization failed: "+String(startData.error?.message||startResponse.status).slice(0,350));
  metaVideoId=String(startData.video_id||"");
  const uploadUrl=String(startData.upload_url||"");
  if(!/^\d{5,30}$/.test(metaVideoId))throw new Error("Meta did not return a valid Reel video ID");
  await env.DB.prepare("UPDATE reel_posts SET meta_video_id=? WHERE id=? AND status='publishing'").bind(metaVideoId,id).run();
  const parsedUpload=new URL(uploadUrl);
  if(parsedUpload.protocol!=="https:"||parsedUpload.hostname!=="rupload.facebook.com"||parsedUpload.username||parsedUpload.password)throw new Error("Meta returned an untrusted Reel upload URL");
  const uploadResponse=await fetch(parsedUpload.toString(),{method:"POST",headers:{"authorization":"OAuth "+token,"offset":"0","file_size":String(bytes.byteLength),"content-type":"application/octet-stream"},body:bytes.slice().buffer as ArrayBuffer});
  const uploadText=await uploadResponse.text().catch(()=>"");
  if(!uploadResponse.ok)throw new Error("Meta Reel binary upload failed ("+uploadResponse.status+"): "+uploadText.slice(0,250));
  const finishForm=new URLSearchParams({upload_phase:"finish",video_id:metaVideoId,video_state:"PUBLISHED",description:reel.caption,title:reel.title,is_ai_generated:"true",access_token:token});
  const finishResponse=await fetch(graph,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:finishForm});
  const finishData=await finishResponse.json().catch(()=>({})) as any;
  if(!finishResponse.ok||finishData.error||finishData.success!==true)throw new Error("Meta Reel publish confirmation was not received: "+String(finishData.error?.message||finishResponse.status||"unknown response").slice(0,350));
  await env.DB.prepare("UPDATE reel_posts SET status='publishing',last_error=NULL WHERE id=? AND status='publishing'").bind(id).run();
  return json({ok:true,status:"processing",meta_video_id:metaVideoId,message:"Facebook accepted the Reel. It is processing; TrendSpark will confirm publication automatically."},202);
 }catch(error){
  const detail=(error instanceof Error?error.message:"Unknown Reel publishing error").slice(0,500);
  const safeMessage=(metaVideoId?"Meta upload was started. Verify the Page before any retry. ":"Reel publishing failed. ")+detail;
  await env.DB.prepare("UPDATE reel_posts SET status='failed',last_error=? WHERE id=? AND status='publishing'").bind(safeMessage,id).run();
  return json({ok:false,status:"failed",meta_video_id:metaVideoId||undefined,error:safeMessage},502);
 }
}
async function processReelStatuses(env:Env){
 const {results}=await env.DB.prepare("SELECT r.id,r.page_id,r.meta_video_id,f.page_access_token_enc FROM reel_posts r JOIN facebook_pages f ON f.id=r.page_id WHERE r.status='publishing' AND r.meta_video_id IS NOT NULL ORDER BY r.created_at LIMIT 10").all<{id:string;page_id:string;meta_video_id:string;page_access_token_enc:string}>();
 if(!results.length)return;
 if(!env.SESSION_SECRET||env.SESSION_SECRET.length<32)return;
 for(const reel of results){
  try{
   const token=await decryptToken(reel.page_access_token_enc,env.SESSION_SECRET);
   const statusUrl=new URL("https://graph.facebook.com/"+graphVersion(env)+"/"+encodeURIComponent(reel.meta_video_id));
   statusUrl.searchParams.set("fields","status");statusUrl.searchParams.set("access_token",token);
   const data=await graphRequest(statusUrl.toString());
   const status=data.status||{},publishing=status.publishing_phase||{},processing=status.processing_phase||{};
   const publishState=String(publishing.publish_status||publishing.status||"").toLowerCase();
   const videoState=String(status.video_status||"").toLowerCase();
   if(publishState==="published"||videoState==="published"){
    await env.DB.prepare("UPDATE reel_posts SET status='published',published_at=?,last_error=NULL WHERE id=? AND status='publishing'").bind(new Date().toISOString(),reel.id).run();
   }else if(publishState==="error"||videoState==="error"||videoState==="upload_failed"||String(processing.status||"").toLowerCase()==="error"){
    await env.DB.prepare("UPDATE reel_posts SET status='failed',last_error=? WHERE id=? AND status='publishing'").bind("Meta reported a Reel processing or publishing error: "+JSON.stringify(status).slice(0,450),reel.id).run();
   }
  }catch(error){console.error("TrendSpark Reel status check failed",reel.id,error instanceof Error?error.message:"unknown error");}
 }
}

async function generateReelDraft(request:Request,env:Env):Promise<Response>{
 if(!env.AI)return json({error:"Workers AI binding is not configured"},503);
 if(!supabaseStorageConfig(env))return json({error:"Supabase Storage is not configured"},503);
 const page=await env.DB.prepare("SELECT id FROM facebook_pages WHERE is_active=1 LIMIT 1").first<{id:string}>();
 if(!page)return json({error:"Connect and select a Facebook Page before creating Reel drafts"},409);
 const body=await request.json().catch(()=>({})) as {prompt?:string};
 const topic=String(body.prompt||"").trim();
 if(topic.length<12||topic.length>700)return json({error:"Enter a topic between 12 and 700 characters"},400);
 const title=topic.replace(/\s+/g," ").slice(0,90);
 const caption="A quick visual explainer: "+topic+". What detail would you like to explore next? #TrendSpark";
 const prompt="Create an original 15-second vertical 9:16 animated social-media explainer about: "+topic+". Use a colourful editorial cartoon / polished 3D illustration style with expressive original characters, clear visual storytelling, a strong opening visual hook, a simple middle action that communicates the topic, and a satisfying visual ending. Keep the scene coherent and understandable to an international audience. Educational and entertaining, warm and clever, high contrast, polished motion. No on-screen text, captions, logos, watermarks, famous characters, identifiable real people, fabricated statistics, dangerous instructions, graphic violence, or misleading depictions. Do not imply factual specifics that are not established by the topic.";
 try{
  const generated=await env.AI.run("pruna/p-video",{prompt,duration:15,resolution:"720p",fps:24,aspect_ratio:"9:16",draft:true,save_audio:true,prompt_upsampling:true});
  const videoUrl=String(generated?.result?.video||generated?.video||"");
  if(!videoUrl)throw new Error("Video model returned no MP4 URL");
  const parsed=new URL(videoUrl);const trustedVideoHost=["aig.cloudflare.com","cloudfront.net"].some(host=>parsed.hostname===host||parsed.hostname.endsWith("."+host));if(parsed.protocol!=="https:"||parsed.username||parsed.password||!trustedVideoHost)throw new Error("Video model returned an untrusted MP4 URL");
  const videoResponse=await fetch(parsed.toString());
  if(!videoResponse.ok)throw new Error("Generated video download failed ("+videoResponse.status+")");
  const contentType=(videoResponse.headers.get("content-type")||"").toLowerCase();
  if(contentType&&!contentType.includes("video")&&!contentType.includes("octet-stream"))throw new Error("Video provider returned a non-video asset");
  const bytes=new Uint8Array(await videoResponse.arrayBuffer());
  if(bytes.byteLength<50000||bytes.byteLength>50*1024*1024)throw new Error("Generated MP4 size is outside the accepted 50 KB–50 MB range");
  if(bytes[4]!==0x66||bytes[5]!==0x74||bytes[6]!==0x79||bytes[7]!==0x70)throw new Error("Generated file is not a valid MP4 container");
  const id=crypto.randomUUID(),key="reels/"+id+".mp4";
  await uploadSupabaseObject(env,key,bytes,"video/mp4");
  await env.DB.prepare("INSERT INTO reel_posts(id,page_id,title,caption,video_key,mime_type,byte_size,duration_seconds,status) VALUES(?,?,?,?,?,?,?,?,?)").bind(id,page.id,title,caption,key,"video/mp4",bytes.byteLength,15,"draft").run();
  return json({ok:true,id,title,video_key:key,status:"draft",duration_seconds:15,byte_size:bytes.byteLength,model:"pruna/p-video",quality:"720p draft"},201);
 }catch(error){return json({error:error instanceof Error?error.message:"Reel generation failed"},502);}
}
async function generateImage(request:Request,env:Env):Promise<Response>{
 if(!env.AI)return json({error:"Workers AI binding is not configured"},503);
 if(!supabaseStorageConfig(env))return json({error:"Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY and create the private bucket."},503);
 const body=await request.json().catch(()=>({})) as {prompt?:string};
 const prompt=String(body.prompt||"").trim();if(prompt.length<12||prompt.length>1800)return json({error:"Prompt must be between 12 and 1800 characters"},400);
 try{
  const generated=await env.AI.run("@cf/black-forest-labs/flux-1-schnell",{prompt:"Create a high-quality original square social media illustration in a colorful editorial cartoon / polished 3D storytelling style. Use expressive visual storytelling, vibrant but balanced colors, a clear focal subject and uncluttered composition. Do not include text, letters, logos, brand marks, watermarks, copyrighted characters, or identifiable real people. Visual concept: "+prompt,steps:4});
  if(!generated.image)throw new Error("Image model returned no image payload");
  const binary=atob(generated.image),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  if(bytes.byteLength<1024||bytes.byteLength>10*1024*1024)throw new Error("Generated image size is outside the accepted 1 KB–10 MB range");
  const digest=await crypto.subtle.digest("SHA-256",bytes),hash=[...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const duplicate=await env.DB.prepare("SELECT id FROM media_assets WHERE sha256=?").bind(hash).first<{id:string}>();if(duplicate)return json({ok:true,duplicate:true,id:duplicate.id,sha256:hash});
  const composed=await composeSocialImage(bytes,prompt.split(/\s+/).slice(0,8).join(" "));
  const finalDigest=await digestImageBytes(composed),finalHash=[...new Uint8Array(finalDigest)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const id=crypto.randomUUID(),key="generated/"+id+".png";
  await uploadSupabaseObject(env,key,composed,"image/png");
  await env.DB.prepare("INSERT INTO media_assets(id,object_key,prompt,model,mime_type,byte_size,sha256) VALUES(?,?,?,?,?,?,?)").bind(id,key,prompt,"@cf/black-forest-labs/flux-1-schnell","image/png",composed.byteLength,finalHash).run();
  return json({ok:true,id,object_key:key,storage:"supabase",model:"@cf/black-forest-labs/flux-1-schnell",byte_size:composed.byteLength,sha256:finalHash,format:"image/png"},201);
 }catch(error){return json({error:error instanceof Error?error.message:"Image generation failed"},502);}
}