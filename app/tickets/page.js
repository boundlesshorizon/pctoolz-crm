import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import StatusBadge, { STATUS_OPTIONS } from '@/components/StatusBadge';

export const dynamic = 'force-dynamic';

export default async function TicketsPage({ searchParams }) {
  const supabase = createClient();
  const status = searchParams?.status || '';
  const q = searchParams?.q?.trim() || '';

  let query = supabase
    .from('repair_tickets')
    .select('id, ticket_number, status, priority, issue_description, date_received, customers(name), devices(device_type, brand, model)')
    .order('date_received', { ascending: false });

  if (status) query = query.eq('status', status);

  const { data: allTickets } = await query;

  const tickets = q
    ? allTickets?.filter(
        (t) =>
          t.customers?.name?.toLowerCase().includes(q.toLowerCase()) ||
          t.issue_description?.toLowerCase().includes(q.toLowerCase()) ||
          String(t.ticket_number).includes(q)
      )
    : allTickets;

  return (
    <div className="min-h-screen bg-graphite-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-5 gap-3">
          <h1 className="text-lg font-semibold text-graphite-100">Repair Tickets</h1>
          <Link
            href="/tickets/new"
            className="rounded-lg bg-signal-amber text-graphite-950 text-sm font-medium px-3.5 py-2 hover:brightness-110 whitespace-nowrap"
          >
            + New Ticket
          </Link>
        </div>

        <form className="flex flex-col sm:flex-row gap-3 mb-5">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search by customer, issue, or ticket #…"
            className="flex-1 rounded-lg border border-graphite-600 px-3.5 py-2.5 text-sm text-graphite-100 placeholder-graphite-500 focus:border-signal-amber"
          />
          <select
            name="status"
            defaultValue={status}
            className="rounded-lg border border-graphite-600 px-3.5 py-2.5 text-sm text-graphite-100 bg-graphite-900 focus:border-signal-amber"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg border border-graphite-600 text-graphite-300 text-sm font-medium px-4 py-2.5 hover:bg-graphite-800"
          >
            Filter
          </button>
        </form>

        <div className="bg-graphite-900 border border-graphite-700 rounded-xl overflow-hidden">
          {!tickets?.length ? (
            <p className="px-5 py-8 text-sm text-graphite-400 text-center">No tickets match your filters.</p>
          ) : (
            <ul className="divide-y divide-graphite-800">
              {tickets.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/tickets/${t.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-graphite-800/60 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-graphite-100 font-medium truncate">
                        <span className="text-graphite-500 font-mono mr-2">#{t.ticket_number}</span>
                        {t.customers?.name ?? 'Unknown customer'}
                      </p>
                      <p className="text-xs text-graphite-400 truncate mt-0.5">
                        {t.devices?.brand} {t.devices?.model} — {t.issue_description}
                      </p>
                    </div>
                    <StatusBadge status={t.status} />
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
