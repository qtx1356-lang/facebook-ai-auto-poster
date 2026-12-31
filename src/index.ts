export interface Env {
 DB: D1Database; MEDIA: R2Bucket; APP_TIMEZONE: string; POSTS_PER_DAY: string; POST_INTERVAL_HOURS: string; SCHEDULE_ANCHOR: string;
 META_APP_ID?: string; META_APP_SECRET?: string; META_REDIRECT_URI?: string; META_GRAPH_VERSION?: string;
 TREND_PROVIDER_API_KEY?: string; IMAGE_PROVIDER_API_KEY?: string; IMAGE_PROVIDER_BASE_URL?: string; SESSION_SECRET?: string;
}
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
export default {
 async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url);
  if(url.pathname==="/api/health") return json({ok:true,service:"facebook-ai-auto-poster",scheduler:"cron-enabled"});
  if(url.pathname==="/api/config"&&request.method==="GET") return json(await env.DB.prepare("SELECT timezone,schedule_anchor,posts_per_day,interval_hours,trend_region,auto_publish FROM settings WHERE id=1").first());
  if(url.pathname==="/api/posts"&&request.method==="GET"){const {results}=await env.DB.prepare("SELECT id,caption,image_key,scheduled_at,status,attempts,last_error,published_at FROM posts ORDER BY scheduled_at DESC LIMIT 100").all();return json({posts:results});}
  return json({error:"Not found"},404);
 },
 async scheduled(_controller:ScheduledController,env:Env,ctx:ExecutionContext){ctx.waitUntil(processDuePosts(env));}
};
async function processDuePosts(env:Env){
 const now=new Date().toISOString();
 const due=await env.DB.prepare("SELECT p.*,f.page_access_token_enc FROM posts p JOIN facebook_pages f ON f.id=p.page_id WHERE p.status='queued' AND p.scheduled_at<=? AND f.is_active=1 ORDER BY p.scheduled_at LIMIT 10").bind(now).all<any>();
 for(const post of due.results??[]){
  const claim=await env.DB.prepare("UPDATE posts SET status='publishing',attempts=attempts+1 WHERE id=? AND status='queued'").bind(post.id).run();
  if(!claim.meta.changes) continue;
  try{
   if(!env.META_APP_ID||!env.META_APP_SECRET) throw new Error("Meta app is not configured");
   if(!post.page_access_token_enc) throw new Error("Facebook Page connection is missing");
   const asset=await env.MEDIA.get(post.image_key); if(!asset) throw new Error("Generated image asset is missing");
   throw new Error("Meta publishing adapter is not configured yet; post safely held for retry");
  }catch(error){
   const message=error instanceof Error?error.message:"Unknown publishing error"; const retryable=post.attempts<3;
   await env.DB.batch([env.DB.prepare("UPDATE posts SET status=?,last_error=? WHERE id=?").bind(retryable?"queued":"failed",message,post.id),env.DB.prepare("INSERT INTO publish_events(post_id,event,detail) VALUES(?,?,?)").bind(post.id,retryable?"retry_scheduled":"failed",message)]);
  }
 }
}
