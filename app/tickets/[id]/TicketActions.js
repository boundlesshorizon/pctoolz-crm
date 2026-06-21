'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { STATUS_OPTIONS, PRIORITY_OPTIONS, statusMeta } from '@/components/StatusBadge';

export default function TicketActions({ ticket, history }) {
  const router = useRouter();
  const supabase = createClient();

  const [status, setStatus] = useState(ticket.status);
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    diagnosis: ticket.diagnosis || '',
    notes: ticket.notes || '',
    priority: ticket.priority,
    estimated_cost: ticket.estimated_cost ?? '',
    final_cost: ticket.final_cost ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const meta = statusMeta(ticket.status);

  async function handleStatusUpdate() {
    if (status === ticket.status && !statusNote.trim()) return;
    setUpdatingStatus(true);
    setError('');

    const updates = { status };
    if (status === 'completed' && !ticket.date_completed) {
      updates.date_completed = new Date().toISOString();
    }

    const { error: updateErr } = await supabase.from('repair_tickets').update(updates).eq('id', ticket.id);
    if (updateErr) {
      setUpdatingStatus(false);
      setError(updateErr.message);
      return;
    }

    if (status !== ticket.status || statusNote.trim()) {
      await supabase.from('ticket_status_history').insert({
        ticket_id: ticket.id,
        status,
        note: statusNote.trim() || null,
      });
    }

    setUpdatingStatus(false);
    setStatusNote('');
    router.refresh();
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSaveDetails() {
    setSaving(true);
    setError('');
    const { error: updateErr } = await supabase
      .from('repair_tickets')
      .update({
        diagnosis: form.diagnosis.trim() || null,
        notes: form.notes.trim() || null,
        priority: form.priority,
        estimated_cost: form.estimated_cost === '' ? null : Number(form.estimated_cost),
        final_cost: form.final_cost === '' ? null : Number(form.final_cost),
      })
      .eq('id', ticket.id);
    setSaving(false);

    if (updateErr) {
      setError(updateErr.message);
      return;
    }
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(`Delete ticket #${ticket.ticket_number}? This cannot be undone.`)) return;
    await supabase.from('repair_tickets').delete().eq('id', ticket.id);
    router.push('/tickets');
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-graphite-900 border border-graphite-700 rounded-xl p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-xs text-graphite-500 font-mono">TICKET #{ticket.ticket_number}</p>
            <h1 className="text-lg font-semibold text-graphite-100 mt-0.5">
              {ticket.devices?.device_type} — {[ticket.devices?.brand, ticket.devices?.model].filter(Boolean).join(' ') || 'Unspecified'}
            </h1>
          </div>
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${meta.color}`}>
            {meta.label}
          </span>
        </div>

        <div className="text-sm text-graphite-300 space-y-1">
          <p>
            Customer:{' '}
            <Link href={`/customers/${ticket.customers?.id}`} className="text-signal-amber hover:underline">
              {ticket.customers?.name}
            </Link>
            {ticket.customers?.phone ? ` · ${ticket.customers.phone}` : ''}
          </p>
          {ticket.devices?.serial_number && <p>Serial: {ticket.devices.serial_number}</p>}
          <p className="text-graphite-400">
            Received {new Date(ticket.date_received).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}
          </p>
        </div>

        <div className="mt-4 pt-4 border-t border-graphite-800">
          <p className="text-xs font-medium text-graphite-400 mb-1">Reported issue</p>
          <p className="text-sm text-graphite-100 whitespace-pre-wrap">{ticket.issue_description}</p>
        </div>
      </div>

      {/* Status update */}
      <div className="bg-graphite-900 border border-graphite-700 rounded-xl p-5">
        <h2 className="text-xs font-semibold text-graphite-400 uppercase tracking-wide mb-3">Update Status</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input sm:w-56">
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <input
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="Optional note (e.g. parts ordered from supplier)"
            className="input flex-1"
          />
          <button
            onClick={handleStatusUpdate}
            disabled={updatingStatus}
            className="rounded-lg bg-signal-amber text-graphite-950 text-sm font-medium px-4 py-2.5 hover:brightness-110 disabled:opacity-60 whitespace-nowrap"
          >
            {updatingStatus ? 'Updating…' : 'Update'}
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="bg-graphite-900 border border-graphite-700 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-graphite-400 uppercase tracking-wide">Details</h2>
          {!editing && (
            <button onClick={() => setEditing(true)} className="text-xs text-signal-amber hover:underline">
              Edit
            </button>
          )}
        </div>

        {editing ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-graphite-300 mb-1.5">Diagnosis</label>
              <textarea value={form.diagnosis} onChange={(e) => update('diagnosis', e.target.value)} className="input min-h-[70px]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1.5">Priority</label>
                <select value={form.priority} onChange={(e) => update('priority', e.target.value)} className="input">
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div />
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1.5">Estimated cost (₱)</label>
                <input type="number" min="0" step="0.01" value={form.estimated_cost} onChange={(e) => update('estimated_cost', e.target.value)} className="input" />
              </div>
              <div>
                <label className="block text-xs font-medium text-graphite-300 mb-1.5">Final cost (₱)</label>
                <input type="number" min="0" step="0.01" value={form.final_cost} onChange={(e) => update('final_cost', e.target.value)} className="input" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-graphite-300 mb-1.5">Internal notes</label>
              <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} className="input min-h-[70px]" />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={handleSaveDetails}
                disabled={saving}
                className="rounded-lg bg-signal-amber text-graphite-950 text-sm font-medium px-4 py-2 hover:brightness-110 disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="rounded-lg border border-graphite-600 text-graphite-300 text-sm font-medium px-4 py-2 hover:bg-graphite-800"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <dl className="text-sm space-y-2.5">
            <Row label="Diagnosis" value={ticket.diagnosis || '—'} />
            <Row label="Priority" value={PRIORITY_OPTIONS.find((p) => p.value === ticket.priority)?.label} />
            <Row label="Estimated cost" value={ticket.estimated_cost != null ? `₱${Number(ticket.estimated_cost).toLocaleString()}` : '—'} />
            <Row label="Final cost" value={ticket.final_cost != null ? `₱${Number(ticket.final_cost).toLocaleString()}` : '—'} />
            <Row label="Notes" value={ticket.notes || '—'} />
          </dl>
        )}
      </div>

      {error && (
        <p className="text-sm text-signal-red bg-signal-red/10 border border-signal-red/30 rounded-lg px-3 py-2">{error}</p>
      )}

      {/* History */}
      <div className="bg-graphite-900 border border-graphite-700 rounded-xl p-5">
        <h2 className="text-xs font-semibold text-graphite-400 uppercase tracking-wide mb-3">Status History</h2>
        <ul className="space-y-3">
          {history.map((h) => (
            <li key={h.id} className="flex gap-3 text-sm">
              <span className="h-2 w-2 rounded-full bg-signal-amber mt-1.5 shrink-0" />
              <div>
                <p className="text-graphite-100">
                  {statusMeta(h.status).label}
                  {h.note && <span className="text-graphite-400"> — {h.note}</span>}
                </p>
                <p className="text-xs text-graphite-500">
                  {new Date(h.created_at).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={handleDelete}
        className="text-xs text-signal-red hover:underline"
      >
        Delete this ticket
      </button>

      <style jsx global>{`
        .input { width: 100%; border-radius: 0.5rem; border: 1px solid #3a4045; padding: 0.625rem 0.875rem; font-size: 0.875rem; color: #e9ebec; }
        .input::placeholder { color: #7a828a; }
        .input:focus { border-color: #e8a33d; }
      `}</style>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex gap-2">
      <dt className="text-graphite-400 w-32 shrink-0">{label}</dt>
      <dd className="text-graphite-100 whitespace-pre-wrap">{value}</dd>
    </div>
  );
}
