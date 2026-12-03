import { useSyncExternalStore } from 'react';

/**
 * A value kept in localStorage as JSON, shared by every component that reads it and kept in step
 * across tabs. Storage can be missing or full (private windows, the build's prerender), so every
 * access is in try/catch and the value then lives in memory for this page.
 */
export function createStoredValue<T>(key: string, parse: (raw: unknown) => T, fallback: T) {
  const listeners = new Set<() => void>();
  let memory: string | null = null;
  let cache: { raw: string | null; value: T } | undefined;

  const readRaw = () => {
    try {
      return window.localStorage.getItem(key) ?? memory;
    } catch {
      return memory;
    }
  };

  const get = (): T => {
    const raw = readRaw();
    if (cache && cache.raw === raw) return cache.value;
    let value = fallback;
    try {
      if (raw !== null) value = parse(JSON.parse(raw));
    } catch {
      value = fallback;
    }
    cache = { raw, value };
    return value;
  };

  const set = (value: T) => {
    const raw = JSON.stringify(value);
    memory = raw;
    try {
      window.localStorage.setItem(key, raw);
    } catch {
      // Storage is unavailable; the value stays in memory.
    }
    for (const listener of listeners) listener();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  };

  return { get, set, subscribe, fallback };
}

export type StoredValue<T> = ReturnType<typeof createStoredValue<T>>;

/** Reads a stored value and renders again when it changes. The fallback is used before hydration. */
export function useStoredValue<T>(store: StoredValue<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, () => store.fallback);
}
