import { SLOTS } from '../../domain/types';

/** Placeholder — Phase 1 adds item CRUD backed by Supabase. */
export default function WardrobePage() {
  return (
    <section className="space-y-3">
      <p className="text-sm text-zinc-400">Your clothes, grouped by slot. Adding items comes in Phase 1.</p>
      <ul className="grid grid-cols-2 gap-3">
        {SLOTS.map((slot) => (
          <li key={slot} className="rounded-xl border border-zinc-800 p-4 capitalize">
            <span className="block text-lg font-medium">{slot}</span>
            <span className="text-sm text-zinc-500">0 items</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
