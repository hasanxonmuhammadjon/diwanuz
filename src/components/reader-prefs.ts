// Reader preferences that apply across the whole site: the home country.
// Kept in localStorage; a signed-in reader's country also lives on their account.

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private mode: lasts for this page only.
  }
  memory.set(key, value);
  listeners.forEach((l) => l());
};

const memory = new Map<string, string | null>();
const get = (key: string) => (memory.has(key) ? memory.get(key)! : read(key));
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useCountry(): [string | null, (slug: string) => void] {
  const value = useSyncExternalStore(subscribe, () => get("country"), () => null);
  return [value, (slug) => write("country", slug)];
}
