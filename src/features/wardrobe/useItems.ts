import { useCallback, useEffect, useState } from 'react';
import type { Item } from '../../domain/types';
import { formatError } from '../../lib/supabase';
import { listItems, signedImageUrls } from './itemsApi';

/** Loads all items + their image URLs (≈ binding a list to an OData entity set). */
export function useItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listItems();
      setItems(list);
      setImageUrls(await signedImageUrls(list.flatMap((i) => (i.imagePath ? [i.imagePath] : []))));
    } catch (e) {
      setError(formatError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const urlFor = (item: Item) => (item.imagePath ? imageUrls[item.imagePath] : undefined);

  return { items, loading, error, reload, urlFor };
}
