import { useEffect, useState, useCallback } from 'react';
import { storage } from '@/src/utils/storage';

const KEY = 'creadx:saved-destinations';

let listeners: Array<(ids: string[]) => void> = [];
let cache: string[] = [];
let loaded = false;

async function load(): Promise<string[]> {
  if (loaded) return cache;
  const raw = await storage.getItem<string>(KEY, '[]');
  try {
    cache = raw ? JSON.parse(raw) : [];
  } catch {
    cache = [];
  }
  loaded = true;
  return cache;
}

async function persist(ids: string[]) {
  cache = ids;
  await storage.setItem(KEY, JSON.stringify(ids));
  listeners.forEach(l => l(ids));
}

export const savedStore = {
  async list(): Promise<string[]> { return load(); },
  async toggle(id: string): Promise<boolean> {
    const current = await load();
    const has = current.includes(id);
    const next = has ? current.filter(x => x !== id) : [...current, id];
    await persist(next);
    return !has;
  },
  async has(id: string): Promise<boolean> {
    const current = await load();
    return current.includes(id);
  },
};

export function useSaved() {
  const [ids, setIds] = useState<string[]>(cache);
  const [ready, setReady] = useState(loaded);

  useEffect(() => {
    let mounted = true;
    load().then(v => {
      if (mounted) { setIds(v); setReady(true); }
    });
    const fn = (v: string[]) => { setIds([...v]); };
    listeners.push(fn);
    return () => {
      mounted = false;
      listeners = listeners.filter(l => l !== fn);
    };
  }, []);

  const toggle = useCallback((id: string) => savedStore.toggle(id), []);
  return { ids, ready, toggle, has: (id: string) => ids.includes(id) };
}
