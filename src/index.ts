export interface Env {
 DB: D1Database; MEDIA: R2Bucket; APP_TIMEZONE: string; POSTS_PER_DAY: string; POST_INTERVAL_HOURS: string; SCHEDULE_ANCHOR: string;
 META_APP_ID?: string; META_APP_SECRET?: string; META_REDIRECT_URI?: string; META_GRAPH_VERSION?: string;
 TREND_PROVIDER_API_KEY?: string; IMAGE_PROVIDER_API_KEY?: string; IMAGE_PROVIDER_BASE_URL?: string; SESSION_SECRET?: string;
}
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const dashboard=()=>new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Facebook AI Auto Poster</title><style>
:root{color-scheme:dark;font:15px system-ui;background:#0b1020;color:#eef2ff}*{box-sizing:border-box}body{margin:0;padding:28px;max-width:1050px;margin:auto}h1{font-size:26px;margin:0 0 6px}.muted{color:#a8b3cf}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin:24px 0}.card{background:#151d33;border:1px solid #293653;border-radius:14px;padding:18px}.value{font-size:24px;font-weight:700;margin-top:8px}.status{display:inline-block;border-radius:20px;padding:5px 10px;background:#493b16;color:#ffe29a;font-size:12px}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:12px;border-bottom:1px solid #293653}button{background:#263b65;color:white;border:0;padding:10px 14px;border-radius:8px}section{margin:22px 0}.note{line-height:1.6;background:#1d2943;padding:14px;border-radius:10px}@media(max-width:600px){body{padding:18px}td,th{padding:8px;font-size:13px}}</style></head><body><h1>Facebook AI Auto Poster</h1><p class="muted">Standalone publishing control centre</p><span class="status" id="state">Checking system…</span>
<div class="grid"><div class="card"><div class="muted">Daily posts</div><div class="value" id="count">6</div></div><div class="card"><div class="muted">Posting interval</div><div class="value" id="interval">4 hours</div></div><div class="card"><div class="muted">Timezone</div><div class="value" id="tz">Asia/Kolkata</div></div><div class="card"><div class="muted">Publishing mode</div><div class="value" id="mode">Safe / off</div></div></div>
<section class="card"><h2>Daily schedule</h2><p class="muted">Default anchor 06:00 IST; six slots repeat every four hours.</p><div id="slots">06:00 · 10:00 · 14:00 · 18:00 · 22:00 · 02:00</div></section>
<section class="card"><h2>Recent posts</h2><div style="overflow:auto"><table><thead><tr><th>Scheduled</th><th>Status</th><th>Caption</th></tr></thead><tbody id="posts"><tr><td colspan="3">Loading…</td></tr></tbody></table></div></section>
<section class="note"><b>Publishing safety is enabled.</b><br>Automatic publishing remains OFF until Facebook Page authorization, encrypted token storage, trend discovery, and AI image generation are configured and verified. This dashboard currently displays system status; it does not connect a Page or publish posts.</section>
<script>
async function load(){try{const [h,c,p]=await Promise.all([fetch('/api/health').then(r=>r.json()),fetch('/api/config').then(r=>r.json()),fetch('/api/posts').then(r=>r.json())]);document.getElementById('state').textContent=h.ok?'API online':'API unavailable';if(c){document.getElementById('count').textContent=c.posts_per_day??6;document.getElementById('interval').textContent=(c.interval_hours??4)+' hours';document.getElementById('tz').textContent=c.timezone??'Asia/Kolkata';document.getElementById('mode').textContent=c.auto_publish?'Automatic':'Safe / off';}const rows=(p.posts||[]).map(x=>'<tr><td>'+new Date(x.scheduled_at).toLocaleString()+'</td><td>'+x.status+'</td><td>'+String(x.caption||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</td></tr>').join('');document.getElementById('posts').innerHTML=rows||'<tr><td colspan="3">No posts queued yet.</td></tr>';}catch(e){document.getElementById('state').textContent='API connection error';}}load();setInterval(load,60000);
</script></body></html>`,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
export default {
 async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url);
  if(url.pathname==="/"&&request.method==="GET") return dashboard();
  if(url.pathname==="/api/health") return json({ok:true,service:"facebook-ai-auto-poster",scheduler:"cron-enabled",publishing:"disabled-until-setup"});
  if(url.pathname==="/api/trends"&&request.method==="GET") return json(await fetchGoogleTrends(env.APP_TIMEZONE).catch(()=>({ok:false,source:"Google Trends RSS",trends:[]})));
  if(url.pathname==="/api/config"&&request.method==="GET") return json(await env.DB.prepare("SELECT timezone,schedule_anchor,posts_per_day,interval_hours,trend_region,auto_publish FROM settings WHERE id=1").first());
  if(url.pathname==="/api/posts"&&request.method==="GET"){const {results}=await env.DB.prepare("SELECT id,caption,image_key,scheduled_at,status,attempts,last_error,published_at FROM posts ORDER BY scheduled_at DESC LIMIT 100").all();return json({posts:results});}
  return json({error:"Not found"},404);
 },
 async scheduled(_controller:ScheduledController,env:Env,ctx:ExecutionContext){ctx.waitUntil(processDuePosts(env));}
};
async function processDuePosts(env:Env){
 // Publishing is intentionally fail-closed until OAuth, encrypted token vault and Graph API adapter are implemented.
 const settings=await env.DB.prepare("SELECT auto_publish FROM settings WHERE id=1").first<{auto_publish:number}>();
 if(!settings||settings.auto_publish!==1) return;
 const now=new Date().toISOString();
 const due=await env.DB.prepare("SELECT p.*,f.page_access_token_enc FROM posts p JOIN facebook_pages f ON f.id=p.page_id WHERE p.status='queued' AND p.scheduled_at<=? AND f.is_active=1 ORDER BY p.scheduled_at LIMIT 10").bind(now).all<any>();
 for(const post of due.results??[]){
  const claim=await env.DB.prepare("UPDATE posts SET status='publishing',attempts=attempts+1 WHERE id=? AND status='queued'").bind(post.id).run();
  if(!claim.meta.changes) continue;
  const message="Publishing adapter is not implemented; post held safely. No external publish request was made.";
  await env.DB.batch([env.DB.prepare("UPDATE posts SET status='failed',last_error=? WHERE id=? AND status='publishing'").bind(message,post.id),env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,?,?)").bind(post.id,"blocked_not_configured",message)]);
 }
}

async function fetchGoogleTrends(_timezone:string){
 const response=await fetch("https://trends.google.com/trending/rss?geo=IN",{headers:{"user-agent":"FacebookAI auto-poster/0.1 (+trend discovery)","accept":"application/rss+xml, application/xml, text/xml"}});
 if(!response.ok) throw new Error("Google Trends feed returned "+response.status);
 const xml=await response.text();
 const decode=(s:string)=>s.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
 const trends=[...xml.matchAll(/<item>([\\s\\S]*?)<\\/item>/gi)].slice(0,20).map((m,i)=>{
  const field=(tag:string)=>{const hit=m[1].match(new RegExp("<"+tag+"[^>]*>([\\s\\S]*?)<\\/"+tag+">","i"));return hit?decode(hit[1].replace(/<!\\[CDATA\\[|\\]\\]>/g,"").trim()):"";};
  return {id:i+1,topic:field("title"),traffic:field("ht:approx_traffic"),published_at:field("pubDate"),source:"Google Trends RSS"};
 }).filter(x=>x.topic);
 return {ok:true,region:"IN",fetched_at:new Date().toISOString(),trends};
}
