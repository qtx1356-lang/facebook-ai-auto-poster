# Supabase Storage setup

The Facebook AI Auto Poster stores generated image files in Supabase Storage instead of Cloudflare R2.

## 1. Create a project and private bucket
1. Create or open a project at https://supabase.com/dashboard.
2. Open **Storage** and create a bucket named `fb-auto-poster-media`.
3. Keep the bucket **Private**. Do not create a public bucket for this application.

## 2. Copy the project URL and server secret
1. Open **Project Settings → API Keys** (or the project's Connect dialog).
2. Copy the project URL, for example `https://YOUR-PROJECT-REF.supabase.co`.
3. Create/copy a server-only **Secret key** (the newer `sb_secret_...` format). A legacy `service_role` key also works, but prefer a current secret key.
4. Never put this key in browser code, GitHub, screenshots, or chat.

## 3. Configure the Cloudflare Worker
Set these as Worker secrets:
- `SUPABASE_URL`: the project URL.
- `SUPABASE_SECRET_KEY`: the server-only Supabase secret key.

Optional Worker variable:
- `SUPABASE_BUCKET=fb-auto-poster-media`

For local development, copy the placeholders from `.dev.vars.example` into an untracked `.dev.vars` file.

## 4. Verify
After the Worker is deployed with its AI binding and secrets, sign in to the dashboard and use **AI image test**. A successful response stores the object path in D1 and the image bytes in Supabase Storage. The bucket remains private; the Worker accesses it server-side.

## Cost and limits
Supabase's free plan has quotas and may pause projects with extended inactivity; storage and egress limits can change. Check current pricing and usage in the Supabase dashboard before relying on the free tier. No paid upgrade is required by this code change.
