'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import Navbar from '@/components/Navbar';

export default function NewCustomerPage() {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', notes: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }

    setSaving(true);
    const { data, error } = await supabase
      .from('customers')
      .insert({
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        address: form.address.trim() || null,
        notes: form.notes.trim() || null,
      })
      .select()
      .single();
    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push(`/customers/${data.id}`);
  }

  return (
    <div className="min-h-screen bg-graphite-950">
      <Navbar />
      <main className="max-w-xl mx-auto px-4 py-6">
        <div className="flex items-center gap-2 mb-5 text-sm text-graphite-400">
          <Link href="/customers" className="hover:text-graphite-200">Customers</Link>
          <span>/</span>
          <span className="text-graphite-200">New</span>
        </div>

        <h1 className="text-lg font-semibold text-graphite-100 mb-5">Add Customer</h1>

        <form onSubmit={handleSubmit} className="space-y-4 bg-graphite-900 border border-graphite-700 rounded-xl p-5">
          <Field label="Full name" required>
            <input
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="input"
              placeholder="Juan Dela Cruz"
            />
          </Field>

          <Field label="Phone">
            <input
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="input"
              placeholder="09xx xxx xxxx"
            />
          </Field>

          <Field label="Email">
            <input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              className="input"
              placeholder="juan@email.com"
            />
          </Field>

          <Field label="Address">
            <input
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              className="input"
              placeholder="Km 5, La Trinidad, Benguet"
            />
          </Field>

          <Field label="Notes">
            <textarea
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              className="input min-h-[80px]"
              placeholder="Optional internal notes"
            />
          </Field>

          {error && (
            <p className="text-sm text-signal-red bg-signal-red/10 border border-signal-red/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-signal-amber text-graphite-950 text-sm font-medium px-4 py-2.5 hover:brightness-110 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Customer'}
            </button>
            <Link
              href="/customers"
              className="rounded-lg border border-graphite-600 text-graphite-300 text-sm font-medium px-4 py-2.5 hover:bg-graphite-800"
            >
              Cancel
            </Link>
          </div>
        </form>
      </main>

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid #3a4045;
          padding: 0.625rem 0.875rem;
          font-size: 0.875rem;
          color: #e9ebec;
        }
        .input::placeholder {
          color: #7a828a;
        }
        .input:focus {
          border-color: #e8a33d;
        }
      `}</style>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-graphite-300 mb-1.5">
        {label} {required && <span className="text-signal-red">*</span>}
      </label>
      {children}
    </div>
  );
}
