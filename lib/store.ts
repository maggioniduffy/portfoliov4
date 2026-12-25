import { useSyncExternalStore } from "react";

/** A value shared between the page's controls and its engine without wrapping the page in React state. */
export function createStore<T>(initial: T) {
  let value = initial;
  const subs = new Set<(v: T) => void>();
  return {
    initial,
    get: () => value,
    set(next: T) {
      if (Object.is(next, value)) return;
      value = next;
      subs.forEach((f) => f(next));
    },
    subscribe(f: (v: T) => void) {
      subs.add(f);
      return () => void subs.delete(f);
    },
  };
}

export type Store<T> = ReturnType<typeof createStore<T>>;

export const useStore = <T,>(s: Store<T>) => useSyncExternalStore(s.subscribe, s.get, () => s.initial);
