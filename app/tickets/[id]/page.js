import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import TicketActions from './TicketActions';

export const dynamic = 'force-dynamic';

export default async function TicketDetailPage({ params }) {
  const supabase = createClient();

  const { data: ticket } = await supabase
    .from('repair_tickets')
    .select('*, customers(id, name, phone, email), devices(id, device_type, brand, model, serial_number)')
    .eq('id', params.id)
    .single();

  if (!ticket) notFound();

  const { data: history } = await supabase
    .from('ticket_status_history')
    .select('*')
    .eq('ticket_id', params.id)
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-graphite-950">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-2 mb-5 text-sm text-graphite-400">
          <Link href="/tickets" className="hover:text-graphite-200">Tickets</Link>
          <span>/</span>
          <span className="text-graphite-200">#{ticket.ticket_number}</span>
        </div>

        <TicketActions ticket={ticket} history={history || []} />
      </main>
    </div>
  );
}
