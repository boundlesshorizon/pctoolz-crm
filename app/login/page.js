'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (error) {
      setError('Email or password is incorrect.');
      return;
    }

    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-graphite-950">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-signal-amber/10 border border-signal-amber/30 mb-4">
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-signal-amber" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M14 4l-2 2M9 9l-5 5a2 2 0 000 3l1 1a2 2 0 003 0l5-5M9 9l5-5a2 2 0 013 0l1 1a2 2 0 010 3l-5 5M9 9l5 5" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-graphite-100">PC TOOLZ CRM</h1>
          <p className="text-sm text-graphite-400 mt-1">Sign in to manage tickets</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-graphite-900 border border-graphite-700 rounded-xl p-6">
          <div>
            <label className="block text-xs font-medium text-graphite-300 mb-1.5" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-graphite-600 px-3 py-2.5 text-sm text-graphite-100 placeholder-graphite-500 focus:border-signal-amber"
              placeholder="you@pctoolz.com"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-graphite-300 mb-1.5" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-graphite-600 px-3 py-2.5 text-sm text-graphite-100 placeholder-graphite-500 focus:border-signal-amber"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-sm text-signal-red bg-signal-red/10 border border-signal-red/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-signal-amber text-graphite-950 font-medium py-2.5 text-sm hover:brightness-110 disabled:opacity-60 transition"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-xs text-graphite-500 text-center mt-6">
          Accounts are created in the Supabase dashboard — see README for setup.
        </p>
      </div>
    </div>
  );
}
