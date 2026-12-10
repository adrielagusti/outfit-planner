import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  COLORS, ITEM_STATUSES, PATTERNS, SEASONS, SLOTS,
  type ColorName, type Item, type Level, type Season,
} from '../../domain/types';
import { formatError } from '../../lib/supabase';
import { compressImage } from '../../lib/image';
import { createItem, deleteItem, getItem, signedImageUrls, tagItemPhoto, updateItem, uploadItemImage, type ItemDraft } from './itemsApi';

const EMPTY: ItemDraft = {
  name: '', slot: 'top', subcategory: null, colors: [], pattern: 'solid', material: null,
  formality: 3, warmth: 3, seasons: [...SEASONS], status: 'available', favorite: false, notes: null,
};

const FORMALITY_HINT = ['', 'gym / lounge', 'casual', 'smart casual', 'business', 'formal'];
const WARMTH_HINT = ['', 'very light', 'light', 'medium', 'warm', 'very warm'];

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">{label}</span>
      {children}
    </label>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button" onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm capitalize ${active ? 'border-white bg-white text-zinc-900' : 'border-zinc-700 text-zinc-300'}`}
    >
      {children}
    </button>
  );
}

const inputCls = 'w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2';

export default function ItemFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();

  const [draft, setDraft] = useState<ItemDraft>(EMPTY);
  const [existing, setExisting] = useState<Item | null>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tagging, setTagging] = useState(false);
  const [tagNote, setTagNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getItem(id)
      .then(async (item) => {
        setExisting(item);
        const { id: _i, createdAt: _c, imagePath, ...rest } = item;
        setDraft(rest);
        if (imagePath) setPreview((await signedImageUrls([imagePath]))[imagePath] ?? null);
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  const set = <K extends keyof ItemDraft>(key: K, value: ItemDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  async function analyzePhoto(blob: Blob) {
    setTagging(true);
    setTagNote(null);
    try {
      const suggestion = await tagItemPhoto(blob);
      setDraft((d) => ({ ...d, ...suggestion }));
      setTagNote('Pre-filled by AI — review and save.');
    } catch (err) {
      setTagNote(`Auto-fill skipped: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setTagging(false);
    }
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    const blob = await compressImage(file);
    setPhoto(blob);
    setPreview(URL.createObjectURL(blob));
    if (isNew) void analyzePhoto(blob);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const saved = isNew ? await createItem(draft) : (await updateItem(id, draft), existing!);
      if (photo) await uploadItemImage(saved.id, photo, existing?.imagePath ?? null);
      navigate('/');
    } catch (err) {
      setError(formatError(err));
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!existing || !confirm(`Delete "${existing.name}"?`)) return;
    setBusy(true);
    try {
      await deleteItem(existing);
      navigate('/');
    } catch (err) {
      setError(formatError(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => navigate(-1)} className="text-sm text-zinc-400">← Back</button>
        <h2 className="text-lg font-medium">{isNew ? 'New item' : 'Edit item'}</h2>
        <span className="w-12" />
      </div>

      {preview ? (
        <img src={preview} alt="" className="aspect-square w-full rounded-xl bg-zinc-900 object-cover" />
      ) : (
        <div className="flex aspect-square w-full items-center justify-center rounded-xl border border-dashed border-zinc-700 text-zinc-500">
          No photo yet
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {/* `capture` opens the camera directly; without it, the OS shows the photo library / files picker. */}
        <label className="cursor-pointer rounded-lg border border-zinc-700 py-2 text-center text-sm font-medium text-zinc-200">
          📷 Take photo
          <input
            type="file" accept="image/*" capture="environment" className="hidden"
            onChange={(e) => { void onPhoto(e.target.files?.[0]); e.target.value = ''; }}
          />
        </label>
        <label className="cursor-pointer rounded-lg border border-zinc-700 py-2 text-center text-sm font-medium text-zinc-200">
          🖼️ From library
          <input
            type="file" accept="image/*" className="hidden"
            onChange={(e) => { void onPhoto(e.target.files?.[0]); e.target.value = ''; }}
          />
        </label>
      </div>

      {photo && (
        <div className="space-y-1">
          <button
            type="button"
            disabled={tagging}
            onClick={() => void analyzePhoto(photo)}
            className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 disabled:opacity-50"
          >
            {tagging ? 'Analyzing photo…' : '✨ Auto-fill from photo'}
          </button>
          {tagNote && <p className="text-xs text-zinc-400">{tagNote}</p>}
        </div>
      )}

      <Field label="Name">
        <input required value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Navy oxford shirt" className={inputCls} />
      </Field>

      <Field label="Slot">
        <div className="flex flex-wrap gap-2">
          {SLOTS.map((s) => <Chip key={s} active={draft.slot === s} onClick={() => set('slot', s)}>{s}</Chip>)}
        </div>
      </Field>

      <Field label="Type (optional)">
        <input value={draft.subcategory ?? ''} onChange={(e) => set('subcategory', e.target.value || null)} placeholder="t-shirt, jeans, sneakers, watch…" className={inputCls} />
      </Field>

      <Field label="Colors (main first)">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(COLORS) as ColorName[]).map((c) => {
            const idx = draft.colors.indexOf(c);
            return (
              <button
                key={c} type="button" title={c} onClick={() => set('colors', toggle(draft.colors, c))}
                className={`relative h-8 w-8 rounded-full border-2 ${idx >= 0 ? 'border-white' : 'border-zinc-800'}`}
                style={{ backgroundColor: COLORS[c] }}
              >
                {idx >= 0 && <span className="absolute -right-1 -top-1 rounded-full bg-white px-1 text-[10px] font-bold text-zinc-900">{idx + 1}</span>}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-zinc-500">{draft.colors.join(', ') || 'none selected'}</span>
      </Field>

      <Field label="Pattern">
        <div className="flex flex-wrap gap-2">
          {PATTERNS.map((p) => <Chip key={p} active={draft.pattern === p} onClick={() => set('pattern', p)}>{p}</Chip>)}
        </div>
      </Field>

      <Field label={`Formality: ${draft.formality} — ${FORMALITY_HINT[draft.formality]}`}>
        <input type="range" min={1} max={5} value={draft.formality} onChange={(e) => set('formality', Number(e.target.value) as Level)} className="w-full" />
      </Field>

      <Field label={`Warmth: ${draft.warmth} — ${WARMTH_HINT[draft.warmth]}`}>
        <input type="range" min={1} max={5} value={draft.warmth} onChange={(e) => set('warmth', Number(e.target.value) as Level)} className="w-full" />
      </Field>

      <Field label="Seasons">
        <div className="flex flex-wrap gap-2">
          {SEASONS.map((s) => <Chip key={s} active={draft.seasons.includes(s)} onClick={() => set('seasons', toggle<Season>(draft.seasons, s))}>{s}</Chip>)}
        </div>
      </Field>

      <Field label="Status">
        <div className="flex flex-wrap gap-2">
          {ITEM_STATUSES.map((s) => <Chip key={s} active={draft.status === s} onClick={() => set('status', s)}>{s}</Chip>)}
        </div>
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={draft.favorite} onChange={(e) => set('favorite', e.target.checked)} /> Favorite
      </label>

      <Field label="Notes (optional)">
        <textarea value={draft.notes ?? ''} onChange={(e) => set('notes', e.target.value || null)} rows={2} className={inputCls} />
      </Field>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button disabled={busy} className="w-full rounded-lg bg-white py-3 font-medium text-zinc-900 disabled:opacity-50">
        {busy ? 'Saving…' : 'Save'}
      </button>
      {!isNew && (
        <button type="button" disabled={busy} onClick={() => void onDelete()} className="w-full py-2 text-sm text-red-400">
          Delete item
        </button>
      )}
    </form>
  );
}
