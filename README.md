# PC TOOLZ — Repair Shop CRM

Customer database, device tracking, and repair ticket management for PC TOOLZ Computer Solutions. Built with Next.js (App Router), Supabase (Postgres + Auth), and Tailwind CSS. Fully responsive — works on your phone at the counter, not just the shop PC.

## What's included

- **Customers** — add, search, edit, delete. Each customer's page shows their devices and repair history.
- **Devices** — tracked per customer (type, brand, model, serial number), created inline when you open a ticket.
- **Repair tickets** — auto-numbered, linked to a customer + device, with issue description, diagnosis, priority, estimated/final cost.
- **Status updates** — change a ticket's status (Received → Diagnosing → Awaiting Parts → In Repair → Ready for Pickup → Completed/Cancelled), with every change logged to a timestamped history so you can see exactly when a ticket moved and why.
- **Auth** — single-login protected (Supabase Auth). No public signup; you create your own login in the Supabase dashboard.

## 1. Set up Supabase

1. Go to [supabase.com](https://supabase.com) → create a free project.
2. In the dashboard: **SQL Editor → New query** → paste everything from `supabase/schema.sql` → **Run**. This creates all 4 tables, indexes, and security policies in one shot.
3. **Authentication → Users → Add user** → create your own login (your email + a password). This is the only account you need — it's a single-operator tool.
4. **Project Settings → API** → copy your **Project URL** and **anon public key**. You'll need both in step 2.

## 2. Run it locally

```bash
npm install
cp .env.local.example .env.local
```

Paste your Supabase URL and anon key into `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Then:

```bash
npm run dev
```

Open `http://localhost:3000` and log in with the user you created in Supabase.

## 3. Deploy to Vercel

1. Push this folder to a new GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new) → import the repo.
3. Under **Environment Variables**, add the same two keys from your `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. That's it — Vercel auto-detects Next.js.

## Notes for next steps

- **Devices page**: devices currently live inside each customer's page rather than a standalone list. Easy to add a `/devices` page later if you want a flat searchable view across all customers.
- **Multi-user**: RLS policies currently allow *any* authenticated user full access — fine for a solo shop. If you ever add a second technician with their own login, access control still works the same way (both logged-in users see everything), no changes needed.
- **Printable claim slips**: not included in v1. Straightforward to add as a print-styled view of a ticket if you want customers to walk out with a paper slip showing their ticket number.
- **SMS/email notifications on status change**: not included. Would hook into the same status-update action in `TicketActions.js` — could fire a webhook to Semaphore (PH SMS API) or similar when a ticket goes "Ready for Pickup."
