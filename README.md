# End of the Beginning

A private digital memory vault for a graduating batch. No login required — users pick their name on first visit and go straight to the feed.

---

## 1. Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4**
- **Supabase** — Postgres database + Storage (CDN) + optional Realtime
- **Vercel** — hosting

---

## 2. Local setup

```bash
# 1. Clone and install
npm install

# 2. Copy env file and fill in your Supabase credentials
cp .env.local.example .env.local

# 3. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 3. Supabase setup

**Run the migration** — paste the contents of `supabase/migrations/001_init.sql` into the Supabase SQL Editor and execute it.

**Create two storage buckets** in the Supabase dashboard → Storage:

| Bucket name | Public |
|---|---|
| `memories` | ✅ Yes |
| `avatars` | ✅ Yes |

No RLS policies needed — the app is intentionally open.

---

## 4. Import students

Export your student list as a CSV with a `full_name` column, then run:

```bash
npx ts-node scripts/import-students.ts students.csv
```

This writes INSERT statements to `supabase/seed.sql`. Open that file and run it in the Supabase SQL Editor.

If your CSV uses a different column name (e.g. "Student Name"), pass it as the second argument:

```bash
npx ts-node scripts/import-students.ts students.csv "Student Name"
```

---

## 5. Deploy to Vercel

```bash
# 1. Push to GitHub, then import the repo in vercel.com/new
# 2. Add environment variables in Vercel dashboard:
#    NEXT_PUBLIC_SUPABASE_URL
#    NEXT_PUBLIC_SUPABASE_ANON_KEY
```

Vercel will auto-detect Next.js and deploy. Every push to `main` redeploys automatically.
