# Internship Portfolio

Phase 1 and 2 foundation for the personal portfolio: Next.js App Router, Supabase Auth, owner-protected admin routes, the database schema, and the editable content dashboard.

## Requirements

- Node.js 20.9 or newer
- npm
- A Supabase project

## Install and run

```powershell
Set-Location 'c:\protfolio a to z\portfolio-app'
npm install
Copy-Item .env.example .env.local
npm run dev
```

Fill in `.env.local` before testing Supabase sign-in:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
NEXT_PUBLIC_ADMIN_EMAIL=the-admin-email@example.com
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Use the Supabase project's publishable/anon key only. Do not add a service-role key to this app. `.env.local` is ignored by Git; `.env.example` is committed without values.

The login accepts either the full `NEXT_PUBLIC_ADMIN_EMAIL` or the part before `@` as the username. The password is entered in the sign-in form and is never stored in the repository or environment file.

## Supabase setup

1. Create a Supabase project.
2. In **Authentication → Settings**, turn off **Allow new users to sign up**. Keep password sign-in enabled.
3. Open **SQL Editor** and run [`supabase/migrations/202611140001_initial_schema.sql`](supabase/migrations/202611140001_initial_schema.sql). It creates the four content tables, initial policies, the public `portfolio` Storage bucket, and repeat-safe sample content.
4. In **Authentication → Users**, manually create the one owner account. Use the same email as `NEXT_PUBLIC_ADMIN_EMAIL` and confirm the account. No signup UI is included.
5. Run [`supabase/migrations/202611140002_admin_settings_and_owner_rls.sql`](supabase/migrations/202611140002_admin_settings_and_owner_rls.sql). This adds saved section/color settings and changes write policies to require the owner linked to the profile row.
6. In SQL Editor, find the owner's Auth UUID and attach it to the profile. Replace the email and UUID below with the values from your project:

	```sql
	select id, email from auth.users where lower(email) = lower('owner@example.com');

	update public.profile
	set owner_id = '00000000-0000-0000-0000-000000000000'::uuid
	where id = 1;
	```

7. Copy the project URL and publishable/anon key from **Project Settings → API** to `.env.local`. Set `NEXT_PUBLIC_ADMIN_EMAIL` to the same owner email.
8. Run `npm install`, then start with `npm run dev`. Restart the server after changing environment variables.

For local Supabase CLI projects, `supabase/config.toml` also disables Auth signup. The dashboard setting must be disabled on a hosted project; the SQL migration cannot change that Auth setting. The owner UUID is not exposed through public profile column permissions. Server actions also check the configured admin email; the database owner check remains authoritative for direct API access.

## Phase 1 and 2 checks

- Visit `/admin` while signed out. It should redirect to `/admin/login`.
- Visit `/admin/login`. The username and password fields should be keyboard accessible and show validation when submitted empty.
- Sign in with the created owner's username and password. The username accepts the full email or the portion before `@`.
- Confirm `/admin` shows Profile, Skills, Projects, Learning log, and Settings tabs, then log out and confirm `/admin` redirects to login again.
- Edit and save profile text and contact links; verify the preview updates while typing and saved values remain after refresh.
- Upload a valid image and PDF. Confirm images are converted to WebP and oversized or unsupported files are rejected. Save the profile or project after an upload to publish its URL.
- Add, edit, delete, and reorder skills and projects. Confirm the featured flag, project links, tech tags, role, and image persist after refresh.
- Add, edit, and delete a learning-log entry. Toggle section visibility and change the accent color in Settings; confirm those settings persist after refresh.
- Log out. `/admin` should redirect to `/admin/login` again.
- Try a different username or password. The form should show a generic credential error. Verify hosted signup remains disabled and there is no service-role key in the browser or repository.
- In Supabase, verify public reads work, anonymous writes fail, and an authenticated user not linked by `profile.owner_id` cannot write content or Storage objects.

## Public portfolio

The home page reads the public profile fields, skills, projects, settings, and recent learning notes from Supabase. It statically revalidates every 15 minutes, and successful admin saves call `revalidatePath("/")` so edits become visible without a deployment. If Supabase is not configured or the seeded profile is unavailable, the page uses the bundled sample portfolio.

The public navigation only contains Home, Projects, Skills, and Contact. Hero, About, Skills, Projects, Contact, and Learning Log visibility is controlled by the profile settings. Project images must use an allowed Next Image host; uploaded portfolio assets are served from the public Supabase Storage bucket.

## Vercel deployment

1. Push the `portfolio-app` folder to a Git provider and import that repository into Vercel. Keep the project root set to `portfolio-app` if the repository contains other folders.
2. In Vercel **Project Settings → Environment Variables**, add these for Production and Preview as appropriate:

	```dotenv
	NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
	NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
	NEXT_PUBLIC_ADMIN_EMAIL=the-admin-email@example.com
	NEXT_PUBLIC_SITE_URL=https://YOUR_VERCEL_DOMAIN
	```

3. Keep the Supabase Auth signup setting disabled. Set its **Site URL** to the production domain and include the production and preview domains in the allowed redirect URL list.
4. Deploy with Vercel’s Git integration, or from the project directory run:

	```powershell
	npx vercel
	npx vercel --prod
	```

5. After deployment, test `/`, `/admin/login`, and signed-out `/admin`. Confirm the public images load and a content save from the admin revalidates `/` without a new deployment.

Vercel deployment requires your own Vercel account and Supabase project. No service-role key or other server secret is required by this app.

## Phase 5 verification

Run the production checks locally:

```powershell
npm run lint
npm run build
npx lighthouse https://YOUR_VERCEL_DOMAIN --only-categories=performance,accessibility,best-practices,seo
```

Check at desktop and mobile widths, test keyboard-only navigation and reduced-motion mode, confirm the hero scene is limited to the home hero and pauses offscreen, and confirm mobile/low-memory/reduced-motion sessions use the CSS fallback. Verify anonymous Supabase writes and Storage uploads are denied, the owner can edit, `/admin` is noindex, `robots.txt` disallows admin, and no service-role key appears in client bundles or Git history.

Lighthouse scores depend on the real photos, deployment region, and browser/device. The app uses `next/image`, a procedural Three.js hero with capped DPR, and 15-minute ISR, but scores should be measured on the deployed content rather than assumed.
