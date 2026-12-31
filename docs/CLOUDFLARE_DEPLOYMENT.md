# Cloudflare deployment

The production Worker is named `facebook-ai-auto-poster`. It is deployed separately from every other Worker in the Cloudflare account.

## One-time GitHub configuration

1. In Cloudflare, open **My Profile → API Tokens → Create Token**.
2. Create an account-scoped token with these permissions:
   - **Account → Workers Scripts → Edit**
   - **Account → D1 → Read**
   - **Account → Workers AI → Read**
3. Limit the token to the account used by this project. Do not grant Zone, DNS, R2, or billing permissions.
4. In the GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**.
5. Add the token as `CLOUDFLARE_API_TOKEN`. Never commit it or put it in a workflow variable.
6. Open **Actions → Deploy Facebook AI Auto Poster → Run workflow**. The workflow validates TypeScript and tests before deploying.

The account ID is already set in the workflow. No repository variable is required.

## Supabase configuration

The connected Supabase project is `facebook-ai-auto-poster` (project ref `rymbukcsxwgzwglotwaf`). Its private Storage bucket `fb-auto-poster-media` has been verified.

After the Worker exists, add these Worker secrets in **Workers & Pages → facebook-ai-auto-poster → Settings → Variables and Secrets**:

- `SUPABASE_SECRET_KEY`: a Supabase secret key. Keep it server-side only.

The non-secret `SUPABASE_URL` and `SUPABASE_BUCKET=fb-auto-poster-media` are already set in `wrangler.toml` and are applied by the deployment workflow.

Also configure `ADMIN_PASSWORD` and `SESSION_SECRET` (at least 32 random characters), then configure the Meta app credentials and callback URL. Do not put any secret in GitHub source files, issue comments, or chat.

## Safe launch state

The D1 schedule remains Asia/Kolkata, six posts per day, four hours apart. Automatic Facebook publishing remains OFF. A successful deployment only creates the Worker; it does not mean Meta OAuth, image storage, AI generation, or a live Page publish has been verified.
