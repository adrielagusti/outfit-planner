import { useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error } =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) setError(error.message);
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <h2 className="text-lg font-medium">{mode === 'signIn' ? 'Sign in' : 'Create account'}</h2>
      <input
        type="email" required autoComplete="email" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2"
      />
      <input
        type="password" required minLength={6} placeholder="Password" value={password}
        autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2"
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-white py-2 font-medium text-zinc-900 disabled:opacity-50">
        {busy ? '…' : mode === 'signIn' ? 'Sign in' : 'Sign up'}
      </button>
      <button
        type="button"
        onClick={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}
        className="w-full text-sm text-zinc-400"
      >
        {mode === 'signIn' ? 'First time? Create an account' : 'Have an account? Sign in'}
      </button>
    </form>
  );
}
