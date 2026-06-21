import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import StatusBadge from '@/components/StatusBadge';
import CustomerEditor from './CustomerEditor';

export const dynamic = 'force-dynamic';

export default async function CustomerDetailPage({ params }) {
  const supabase = createClient();

  const { data: customer } = await supabase.from('customers').select('*').eq('id', params.id).single();
  if (!customer) notFound();

  const { data: devices } = await supabase
    .from('devices')
    .select('*')
    .eq('customer_id', params.id)
    .order('created_at', { ascending: false });

  const { data: tickets } = await supabase
    .from('repair_tickets')
    .select('id, ticket_number, status, issue_description, date_received, devices(device_type, brand, model)')
    .eq('customer_id', params.id)
    .order('date_received', { ascending: false });

  return (
    <div className="min-h-screen bg-graphite-950">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center gap-2 mb-5 text-sm text-graphite-400">
          <Link href="/customers" className="hover:text-graphite-200">Customers</Link>
          <span>/</span>
          <span className="text-graphite-200 truncate">{customer.name}</span>
        </div>

        <CustomerEditor customer={customer} />

        <div className="flex items-center justify-between mt-8 mb-3">
          <h2 className="text-sm font-semibold text-graphite-100">Devices ({devices?.length ?? 0})</h2>
        </div>
        <div className="bg-graphite-900 border border-graphite-700 rounded-xl overflow-hidden mb-8">
          {!devices?.length ? (
            <p className="px-5 py-6 text-sm text-graphite-400 text-center">
              No devices on file yet — devices are added when you create a repair ticket.
            </p>
          ) : (
            <ul className="divide-y divide-graphite-800">
              {devices.map((d) => (
                <li key={d.id} className="px-5 py-3.5">
                  <p className="text-sm text-graphite-100 font-medium capitalize">{d.device_type}</p>
                  <p className="text-xs text-graphite-400 mt-0.5">
                    {[d.brand, d.model].filter(Boolean).join(' ') || '—'}
                    {d.serial_number ? ` · SN: ${d.serial_number}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-graphite-100">Repair Tickets ({tickets?.length ?? 0})</h2>
          <Link href={`/tickets/new?customer=${customer.id}`} className="text-xs text-signal-amber hover:underline">
            + New ticket
          </Link>
        </div>
        <div className="bg-graphite-900 border border-graphite-700 rounded-xl overflow-hidden">
          {!tickets?.length ? (
            <p className="px-5 py-6 text-sm text-graphite-400 text-center">No tickets for this customer yet.</p>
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
                        {t.devices?.brand} {t.devices?.model}
                      </p>
                      <p className="text-xs text-graphite-400 truncate mt-0.5">{t.issue_description}</p>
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
