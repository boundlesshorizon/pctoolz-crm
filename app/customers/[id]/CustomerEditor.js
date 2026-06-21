'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function CustomerEditor({ customer }) {
  const router = useRouter();
  const supabase = createClient();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: customer.name || '',
    phone: customer.phone || '',
    email: customer.email || '',
    address: customer.address || '',
    notes: customer.notes || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSave() {
    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }
    setSaving(true);
    setError('');
    const { error } = await supabase
      .from('customers')
      .update({
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        address: form.address.trim() || null,
        notes: form.notes.trim() || null,
      })
      .eq('id', customer.id);
    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(`Delete ${customer.name}? This also removes their devices and tickets. This cannot be undone.`)) {
      return;
    }
    await supabase.from('customers').delete().eq('id', customer.id);
    router.push('/customers');
    router.refresh();
  }

  if (editing) {
    return (
      <div className="bg-graphite-900 border border-graphite-700 rounded-xl p-5 space-y-4">
        <Field label="Full name">
          <input value={form.name} onChange={(e) => update('name', e.target.value)} className="input" />
        </Field>
        <Field label="Phone">
          <input value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input" />
        </Field>
        <Field label="Email">
          <input value={form.email} onChange={(e) => update('email', e.target.value)} className="input" />
        </Field>
        <Field label="Address">
          <input value={form.address} onChange={(e) => update('address', e.target.value)} className="input" />
        </Field>
        <Field label="Notes">
          <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} className="input min-h-[70px]" />
        </Field>

        {error && (
          <p className="text-sm text-signal-red bg-signal-red/10 border border-signal-red/30 rounded-lg px-3 py-2">{error}</p>
        )}

        <div className="flex gap-2">
          <button
            onClick={handleSave}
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

        <style jsx global>{`
          .input { width: 100%; border-radius: 0.5rem; border: 1px solid #3a4045; padding: 0.625rem 0.875rem; font-size: 0.875rem; color: #e9ebec; }
          .input:focus { border-color: #e8a33d; }
        `}</style>
      </div>
    );
  }

  return (
    <div className="bg-graphite-900 border border-graphite-700 rounded-xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-graphite-100">{customer.name}</h1>
          <p className="text-sm text-graphite-400 mt-1">
            {[customer.phone, customer.email].filter(Boolean).join(' · ') || 'No contact info on file'}
          </p>
          {customer.address && <p className="text-sm text-graphite-400 mt-0.5">{customer.address}</p>}
          {customer.notes && (
            <p className="text-sm text-graphite-300 mt-3 bg-graphite-800 rounded-lg px-3 py-2 whitespace-pre-wrap">
              {customer.notes}
            </p>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setEditing(true)}
            className="rounded-lg border border-graphite-600 text-graphite-300 text-xs font-medium px-3 py-1.5 hover:bg-graphite-800"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="rounded-lg border border-signal-red/40 text-signal-red text-xs font-medium px-3 py-1.5 hover:bg-signal-red/10"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-graphite-300 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
