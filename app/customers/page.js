import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';

export const dynamic = 'force-dynamic';

export default async function CustomersPage({ searchParams }) {
  const supabase = createClient();
  const q = searchParams?.q?.trim() || '';

  let query = supabase.from('customers').select('id, name, phone, email, created_at').order('created_at', { ascending: false });
  if (q) {
    query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`);
  }
  const { data: customers } = await query;

  return (
    <div className="min-h-screen bg-graphite-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-5 gap-3">
          <h1 className="text-lg font-semibold text-graphite-100">Customers</h1>
          <Link
            href="/customers/new"
            className="rounded-lg bg-signal-amber text-graphite-950 text-sm font-medium px-3.5 py-2 hover:brightness-110 whitespace-nowrap"
          >
            + Add Customer
          </Link>
        </div>

        <form className="mb-5">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search by name, phone, or email…"
            className="w-full rounded-lg border border-graphite-600 px-3.5 py-2.5 text-sm text-graphite-100 placeholder-graphite-500 focus:border-signal-amber"
          />
        </form>

        <div className="bg-graphite-900 border border-graphite-700 rounded-xl overflow-hidden">
          {!customers?.length ? (
            <p className="px-5 py-8 text-sm text-graphite-400 text-center">
              {q ? `No customers match "${q}".` : 'No customers yet. Add your first one.'}
            </p>
          ) : (
            <ul className="divide-y divide-graphite-800">
              {customers.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/customers/${c.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-graphite-800/60 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-graphite-100 font-medium truncate">{c.name}</p>
                      <p className="text-xs text-graphite-400 truncate mt-0.5">
                        {[c.phone, c.email].filter(Boolean).join(' · ') || 'No contact info'}
                      </p>
                    </div>
                    <svg viewBox="0 0 24 24" className="h-4 w-4 text-graphite-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
