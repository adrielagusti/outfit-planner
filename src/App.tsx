import { NavLink, Route, Routes } from 'react-router-dom';
import WardrobePage from './features/wardrobe/WardrobePage';
import OutfitsPage from './features/outfits/OutfitsPage';
import { isSupabaseConfigured } from './lib/supabase';

const tabs = [
  { to: '/', label: 'Wardrobe' },
  { to: '/outfits', label: 'Outfits' },
];

export default function App() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="px-4 pb-2 pt-6">
        <h1 className="text-2xl font-semibold tracking-tight">Outfit Planner</h1>
        {!isSupabaseConfigured && (
          <p className="mt-2 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
            Supabase not configured — copy <code>.env.example</code> to <code>.env.local</code>.
          </p>
        )}
      </header>

      <main className="flex-1 px-4 pb-24">
        <Routes>
          <Route path="/" element={<WardrobePage />} />
          <Route path="/outfits" element={<OutfitsPage />} />
        </Routes>
      </main>

      <nav className="fixed inset-x-0 bottom-0 mx-auto flex max-w-md border-t border-zinc-800 bg-zinc-950/95 backdrop-blur">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end
            className={({ isActive }) =>
              `flex-1 py-4 text-center text-sm font-medium ${isActive ? 'text-white' : 'text-zinc-500'}`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
