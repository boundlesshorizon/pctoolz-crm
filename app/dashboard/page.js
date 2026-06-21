import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import StatusBadge from '@/components/StatusBadge';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = createClient();

  const [{ count: customerCount }, { data: tickets }, { count: activeCount }] = await Promise.all([
    supabase.from('customers').select('*', { count: 'exact', head: true }),
    supabase
      .from('repair_tickets')
      .select('id, ticket_number, status, priority, issue_description, date_received, customers(name), devices(device_type, brand, model)')
      .order('date_received', { ascending: false })
      .limit(8),
    supabase
      .from('repair_tickets')
      .select('*', { count: 'exact', head: true })
      .not('status', 'in', '(completed,cancelled)'),
  ]);

  const readyCount = (
    await supabase.from('repair_tickets').select('*', { count: 'exact', head: true }).eq('status', 'ready_for_pickup')
  ).count;

  const stats = [
    { label: 'Total Customers', value: customerCount ?? 0, href: '/customers' },
    { label: 'Active Tickets', value: activeCount ?? 0, href: '/tickets' },
    { label: 'Ready for Pickup', value: readyCount ?? 0, href: '/tickets?status=ready_for_pickup' },
  ];

  return (
    <div className="min-h-screen bg-graphite-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg font-semibold text-graphite-100">Dashboard</h1>
          <Link
            href="/tickets/new"
            className="rounded-lg bg-signal-amber text-graphite-950 text-sm font-medium px-3.5 py-2 hover:brightness-110"
          >
            + New Ticket
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {stats.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="bg-graphite-900 border border-graphite-700 rounded-xl p-5 hover:border-graphite-500 transition"
            >
              <p className="text-2xl font-semibold text-graphite-100">{s.value}</p>
              <p className="text-sm text-graphite-400 mt-1">{s.label}</p>
            </Link>
          ))}
        </div>

        <div className="bg-graphite-900 border border-graphite-700 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-graphite-700 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-graphite-100">Recent Tickets</h2>
            <Link href="/tickets" className="text-xs text-signal-amber hover:underline">
              View all
            </Link>
          </div>

          {!tickets?.length ? (
            <p className="px-5 py-8 text-sm text-graphite-400 text-center">
              No tickets yet. Create your first one to get started.
            </p>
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
