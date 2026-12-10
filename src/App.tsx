import { NavLink, Route, Routes } from 'react-router-dom';
import WardrobePage from './features/wardrobe/WardrobePage';
import ItemFormPage from './features/wardrobe/ItemFormPage';
import OutfitsPage from './features/outfits/OutfitsPage';
import LoginPage from './features/auth/LoginPage';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { useAuth } from './lib/auth';

const tabs = [
  { to: '/', label: 'Wardrobe' },
  { to: '/outfits', label: 'Outfits' },
];

export default function App() {
  const { session, loading } = useAuth();

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="flex items-center justify-between px-4 pb-2 pt-6">
        <div className="flex items-baseline gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Outfit Planner</h1>
          <span className="text-[11px] text-zinc-500">v{__APP_VERSION__}</span>
        </div>
        {session && (
          <button onClick={() => void supabase?.auth.signOut()} className="text-xs text-zinc-500">
            Sign out
          </button>
        )}
      </header>

      <main className="flex-1 px-4 pb-24">
        {!isSupabaseConfigured ? (
          <p className="mt-4 rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-300">
            Supabase not configured — copy <code>.env.example</code> to <code>.env.local</code>.
          </p>
        ) : loading ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : !session ? (
          <LoginPage />
        ) : (
          <Routes>
            <Route path="/" element={<WardrobePage />} />
            <Route path="/items/new" element={<ItemFormPage />} />
            <Route path="/items/:id" element={<ItemFormPage />} />
            <Route path="/outfits" element={<OutfitsPage />} />
          </Routes>
        )}
      </main>

      {session && (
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
      )}
    </div>
  );
}
