'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import Navbar from '@/components/Navbar';
import { PRIORITY_OPTIONS } from '@/components/StatusBadge';

const DEVICE_TYPES = ['laptop', 'desktop', 'gpu', 'printer', 'other'];

export default function NewTicketPage() {
  return (
    <Suspense fallback={null}>
      <NewTicketForm />
    </Suspense>
  );
}

function NewTicketForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const presetCustomerId = searchParams.get('customer') || '';

  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState(presetCustomerId || 'new');
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });

  const [devices, setDevices] = useState([]);
  const [deviceId, setDeviceId] = useState('new');
  const [newDevice, setNewDevice] = useState({ device_type: 'laptop', brand: '', model: '', serial_number: '' });

  const [issue, setIssue] = useState('');
  const [priority, setPriority] = useState('normal');
  const [estimatedCost, setEstimatedCost] = useState('');

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loadingCustomers, setLoadingCustomers] = useState(true);

  useEffect(() => {
    supabase
      .from('customers')
      .select('id, name, phone')
      .order('name')
      .then(({ data }) => {
        setCustomers(data || []);
        setLoadingCustomers(false);
      });
  }, []);

  useEffect(() => {
    if (!customerId || customerId === 'new') {
      setDevices([]);
      setDeviceId('new');
      return;
    }
    supabase
      .from('devices')
      .select('id, device_type, brand, model, serial_number')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setDevices(data || []);
        setDeviceId(data?.length ? data[0].id : 'new');
      });
  }, [customerId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (customerId === 'new' && !newCustomer.name.trim()) {
      setError('Customer name is required.');
      return;
    }
    if (!customerId) {
      setError('Select or add a customer.');
      return;
    }
    if (!issue.trim()) {
      setError('Issue description is required.');
      return;
    }

    setSaving(true);

    let finalCustomerId = customerId;
    if (customerId === 'new') {
      const { data, error: custErr } = await supabase
        .from('customers')
        .insert({ name: newCustomer.name.trim(), phone: newCustomer.phone.trim() || null })
        .select()
        .single();
      if (custErr) {
        setSaving(false);
        setError(custErr.message);
        return;
      }
      finalCustomerId = data.id;
    }

    let finalDeviceId = deviceId;
    if (deviceId === 'new') {
      const { data, error: devErr } = await supabase
        .from('devices')
        .insert({
          customer_id: finalCustomerId,
          device_type: newDevice.device_type,
          brand: newDevice.brand.trim() || null,
          model: newDevice.model.trim() || null,
          serial_number: newDevice.serial_number.trim() || null,
        })
        .select()
        .single();
      if (devErr) {
        setSaving(false);
        setError(devErr.message);
        return;
      }
      finalDeviceId = data.id;
    }

    const { data: ticket, error: ticketErr } = await supabase
      .from('repair_tickets')
      .insert({
        customer_id: finalCustomerId,
        device_id: finalDeviceId,
        issue_description: issue.trim(),
        priority,
        estimated_cost: estimatedCost ? Number(estimatedCost) : null,
      })
      .select()
      .single();

    setSaving(false);

    if (ticketErr) {
      setError(ticketErr.message);
      return;
    }

    router.push(`/tickets/${ticket.id}`);
  }

  return (
    <div className="min-h-screen bg-graphite-950">
      <Navbar />
      <main className="max-w-xl mx-auto px-4 py-6">
        <div className="flex items-center gap-2 mb-5 text-sm text-graphite-400">
          <Link href="/tickets" className="hover:text-graphite-200">Tickets</Link>
          <span>/</span>
          <span className="text-graphite-200">New</span>
        </div>

        <h1 className="text-lg font-semibold text-graphite-100 mb-5">New Repair Ticket</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Customer */}
          <Section title="Customer">
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="input"
              disabled={loadingCustomers}
            >
              <option value="new">+ New customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}{c.phone ? ` — ${c.phone}` : ''}
                </option>
              ))}
            </select>

            {customerId === 'new' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                <input
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer((f) => ({ ...f, name: e.target.value }))}
                  className="input"
                  placeholder="Full name"
                />
                <input
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer((f) => ({ ...f, phone: e.target.value }))}
                  className="input"
                  placeholder="Phone (optional)"
                />
              </div>
            )}
          </Section>

          {/* Device */}
          <Section title="Device">
            {devices.length > 0 && (
              <select value={deviceId} onChange={(e) => setDeviceId(e.target.value)} className="input mb-3">
                {devices.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.device_type} — {[d.brand, d.model].filter(Boolean).join(' ') || 'unspecified'}
                  </option>
                ))}
                <option value="new">+ New device</option>
              </select>
            )}

            {deviceId === 'new' && (
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newDevice.device_type}
                  onChange={(e) => setNewDevice((f) => ({ ...f, device_type: e.target.value }))}
                  className="input col-span-2 sm:col-span-1 capitalize"
                >
                  {DEVICE_TYPES.map((t) => (
                    <option key={t} value={t} className="capitalize">{t}</option>
                  ))}
                </select>
                <input
                  value={newDevice.serial_number}
                  onChange={(e) => setNewDevice((f) => ({ ...f, serial_number: e.target.value }))}
                  className="input col-span-2 sm:col-span-1"
                  placeholder="Serial number (optional)"
                />
                <input
                  value={newDevice.brand}
                  onChange={(e) => setNewDevice((f) => ({ ...f, brand: e.target.value }))}
                  className="input"
                  placeholder="Brand (e.g. ASUS)"
                />
                <input
                  value={newDevice.model}
                  onChange={(e) => setNewDevice((f) => ({ ...f, model: e.target.value }))}
                  className="input"
                  placeholder="Model"
                />
              </div>
            )}
          </Section>

          {/* Issue */}
          <Section title="Issue">
            <textarea
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              className="input min-h-[90px]"
              placeholder="Describe the problem reported by the customer…"
            />
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1.5">Priority</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input">
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1.5">Estimated cost (₱)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={estimatedCost}
                  onChange={(e) => setEstimatedCost(e.target.value)}
                  className="input"
                  placeholder="0.00"
                />
              </div>
            </div>
          </Section>

          {error && (
            <p className="text-sm text-signal-red bg-signal-red/10 border border-signal-red/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-signal-amber text-graphite-950 text-sm font-medium px-4 py-2.5 hover:brightness-110 disabled:opacity-60"
            >
              {saving ? 'Creating…' : 'Create Ticket'}
            </button>
            <Link
              href="/tickets"
              className="rounded-lg border border-graphite-600 text-graphite-300 text-sm font-medium px-4 py-2.5 hover:bg-graphite-800"
            >
              Cancel
            </Link>
          </div>
        </form>
      </main>

      <style jsx global>{`
        .input { width: 100%; border-radius: 0.5rem; border: 1px solid #3a4045; padding: 0.625rem 0.875rem; font-size: 0.875rem; color: #e9ebec; }
        .input::placeholder { color: #7a828a; }
        .input:focus { border-color: #e8a33d; }
      `}</style>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-graphite-900 border border-graphite-700 rounded-xl p-5">
      <h2 className="text-xs font-semibold text-graphite-400 uppercase tracking-wide mb-3">{title}</h2>
      {children}
    </div>
  );
}
