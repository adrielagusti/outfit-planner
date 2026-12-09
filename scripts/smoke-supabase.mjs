// End-to-end smoke test against local Supabase: auth, CRUD, storage, RLS isolation.
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8').split(/\r?\n/).filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => l.split(/=(.*)/s).slice(0, 2)),
);
// Node < 22 has no native WebSocket; realtime isn't used here, so a stub transport is enough.
const mk = () => createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
  realtime: { transport: globalThis.WebSocket ?? class StubWebSocket {} },
});
const ok = (cond, msg) => { if (!cond) throw new Error('FAIL: ' + msg); console.log('  ✓ ' + msg); };

const stamp = Date.now();
const a = mk(), b = mk();
const ua = await a.auth.signUp({ email: `a${stamp}@test.local`, password: 'secret123' });
if (ua.error) console.error('  signUp error:', ua.error.message);
ok(!ua.error && ua.data.session, 'user A signs up and gets a session');
const ub = await b.auth.signUp({ email: `b${stamp}@test.local`, password: 'secret123' });
ok(!ub.error && ub.data.session, 'user B signs up');

const ins = await a.from('items').insert({ name: 'White tee', slot: 'top', colors: ['white'] }).select().single();
ok(!ins.error && ins.data.owner_id === ua.data.user.id, 'A inserts item, owner_id defaulted to auth.uid()');

const path = `${ua.data.user.id}/${ins.data.id}.webp`;
const up = await a.storage.from('item-images').upload(path, new Blob([new Uint8Array([1, 2, 3])]), { contentType: 'image/webp' });
ok(!up.error, 'A uploads image into own folder');
const badUp = await a.storage.from('item-images').upload(`${ub.data.user.id}/x.webp`, new Blob([new Uint8Array([1])]), { contentType: 'image/webp' });
ok(!!badUp.error, "A cannot upload into B's folder");

const signed = await a.storage.from('item-images').createSignedUrls([path], 60);
ok(!signed.error && signed.data[0]?.signedUrl, 'A gets a signed URL');

const bList = await b.from('items').select('*');
ok(!bList.error && bList.data.length === 0, "B cannot see A's items (RLS)");
const bUpd = await b.from('items').update({ name: 'hacked' }).eq('id', ins.data.id).select();
ok(!bUpd.error && bUpd.data.length === 0, "B cannot update A's item (RLS)");

const bad = await a.from('items').insert({ name: 'x', slot: 'top', formality: 9 });
ok(!!bad.error, 'formality check constraint rejects 9');

await a.storage.from('item-images').remove([path]);
const del = await a.from('items').delete().eq('id', ins.data.id);
ok(!del.error, 'A deletes item + image');
console.log('\nAll smoke checks passed.');
