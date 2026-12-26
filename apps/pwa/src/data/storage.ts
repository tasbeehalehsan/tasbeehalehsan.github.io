import { DEFAULT_SETTINGS } from '@misbaha/core';
import type { CountEvent, Settings } from '@misbaha/core';

/** Everything the app saves goes through this interface, so web/Android/other stores can be swapped later. */
export interface Storage {
  loadEvents(): Promise<CountEvent[]>;
  addEvent(e: CountEvent): Promise<void>;
  loadSettings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<void>;
  loadKV<T>(key: string, fallback: T): Promise<T>;
  saveKV(key: string, value: unknown): Promise<void>;
  readonly persistent: boolean;
}

export function createMemoryStorage(): Storage {
  const events: CountEvent[] = [];
  let settings = { ...DEFAULT_SETTINGS };
  const kv = new Map<string, unknown>();
  return {
    persistent: false,
    loadEvents: async () => [...events],
    addEvent: async (e) => { events.push(e); },
    loadSettings: async () => ({ ...settings }),
    saveSettings: async (s) => { settings = { ...s }; },
    loadKV: async (k, f) => (kv.has(k) ? (kv.get(k) as never) : f),
    saveKV: async (k, v) => { kv.set(k, v); },
  };
}

const DB = 'misbaha';
const req = <T,>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

export async function createIndexedDbStorage(): Promise<Storage> {
  const db = await new Promise<IDBDatabase>((ok, no) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore('events', { keyPath: 'id' });
      open.result.createObjectStore('kv');
    };
    open.onsuccess = () => ok(open.result);
    open.onerror = () => no(open.error);
  });
  const store = (name: string, mode: IDBTransactionMode) => db.transaction(name, mode).objectStore(name);
  const getKV = async <T,>(k: string, f: T): Promise<T> => {
    const v = await req(store('kv', 'readonly').get(k));
    return v === undefined ? f : (v as T);
  };
  return {
    persistent: true,
    async loadEvents() {
      const all = (await req(store('events', 'readonly').getAll())) as CountEvent[];
      return all.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    },
    async addEvent(e) { await req(store('events', 'readwrite').put(e)); },
    async loadSettings() { return { ...DEFAULT_SETTINGS, ...(await getKV<Partial<Settings>>('settings', {})) }; },
    async saveSettings(s) { await req(store('kv', 'readwrite').put(s, 'settings')); },
    loadKV: getKV,
    async saveKV(k, v) { await req(store('kv', 'readwrite').put(v, k)); },
  };
}

export async function openStorage(): Promise<Storage> {
  try {
    if (typeof indexedDB === 'undefined') throw new Error('no idb');
    return await createIndexedDbStorage();
  } catch {
    return createMemoryStorage(); // private mode etc.: still works, just not saved
  }
}
