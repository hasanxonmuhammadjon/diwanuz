// Client cache of follow and reaction state, so static pages can show live counts.
// Requests made in the same tick are batched into one /api/state call.

import { useEffect, useSyncExternalStore } from "react";

export interface TargetState {
  likes: number;
  liked: boolean;
  faved: boolean;
}

export interface PoetState {
  followers: number;
  following: boolean;
}

const targets = new Map<string, TargetState>();
const poets = new Map<string, PoetState>();
const pendingTargets = new Set<string>();
const pendingPoets = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
let timer: ReturnType<typeof setTimeout> | null = null;

function emit() {
  version++;
  listeners.forEach((l) => l());
}

function schedule() {
  if (timer) return;
  timer = setTimeout(async () => {
    timer = null;
    const t = [...pendingTargets];
    const p = [...pendingPoets];
    pendingTargets.clear();
    pendingPoets.clear();
    if (!t.length && !p.length) return;
    try {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targets: t, poets: p }),
      });
      if (!res.ok) return;
      const d = (await res.json()) as {
        likes: Record<string, number>;
        mine: string[];
        followers: Record<string, number>;
        following: string[];
      };
      const mine = new Set(d.mine);
      for (const id of t) {
        targets.set(id, { likes: d.likes[id] ?? 0, liked: mine.has(`like:${id}`), faved: mine.has(`fav:${id}`) });
      }
      for (const slug of p) {
        poets.set(slug, { followers: d.followers[slug] ?? 0, following: d.following.includes(slug) });
      }
      emit();
    } catch {
      // Offline: buttons simply show their default state.
    }
  }, 30);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const useVersion = () => useSyncExternalStore(subscribe, () => version, () => 0);

export function useTarget(id: string): TargetState {
  useVersion();
  useEffect(() => {
    if (!targets.has(id)) {
      pendingTargets.add(id);
      schedule();
    }
  }, [id]);
  return targets.get(id) ?? { likes: 0, liked: false, faved: false };
}

export function usePoet(slug: string): PoetState {
  useVersion();
  useEffect(() => {
    if (!poets.has(slug)) {
      pendingPoets.add(slug);
      schedule();
    }
  }, [slug]);
  return poets.get(slug) ?? { followers: 0, following: false };
}

/** Feed responses already carry state; store it so buttons don't refetch. */
export function seedTarget(id: string, state: TargetState) {
  if (!targets.has(id)) targets.set(id, state);
}

export function patchTarget(id: string, patch: Partial<TargetState>) {
  targets.set(id, { likes: 0, liked: false, faved: false, ...targets.get(id), ...patch });
  emit();
}

export function patchPoet(slug: string, patch: Partial<PoetState>) {
  poets.set(slug, { followers: 0, following: false, ...poets.get(slug), ...patch });
  emit();
}

export function clearSocial() {
  targets.clear();
  poets.clear();
  emit();
}
