import { useEffect, useSyncExternalStore } from "react";
import { INITIAL_LEFT, seedHistory, type AuthorId, type HistoryEntry } from "@/data/mock";

// Mock session held in memory and mirrored to localStorage. Replace with real auth later.
type State = { selected: AuthorId[]; history: HistoryEntry[]; left: number };
const KEY = "mimir-session";
const initial: State = { selected: ["wb", "pg"], history: seedHistory, left: INITIAL_LEFT };

let state = initial;
let hydrated = false;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

function hydrate() {
  if (hydrated) return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) set(JSON.parse(raw));
  } catch {
    /* ignore corrupt storage */
  }
}

export function useSession() {
  useEffect(hydrate, []);
  const s = useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
    () => initial,
  );
  return {
    ...s,
    setSelected: (selected: AuthorId[]) => set({ selected }),
    ask: (author: AuthorId, question: string) => {
      const entry: HistoryEntry = { id: `q-${Date.now()}`, author, question, day: "Today" };
      set({ history: [entry, ...state.history], left: Math.max(0, state.left - 1) });
      return entry.id;
    },
  };
}
