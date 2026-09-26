import { useEffect, useSyncExternalStore } from "react";
import { DAILY_LIMIT, INITIAL_LEFT, kindFor, seedHistory, type AuthorId, type HistoryEntry } from "@/data/mock";

// Mock session held in memory and mirrored to localStorage. Replace with real auth later.
export type Modal = null | "signin" | "limit";
type State = {
  signedIn: boolean;
  guestUsed: boolean;
  selected: AuthorId[];
  history: HistoryEntry[];
  left: number;
  modal: Modal;
};
const KEY = "mimir-session-v2";
const initial: State = { signedIn: true, guestUsed: false, selected: ["wb", "pg"], history: seedHistory, left: INITIAL_LEFT, modal: null };

let state = initial;
let hydrated = false;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  if (typeof window !== "undefined") {
    const { modal: _m, ...persist } = state;
    localStorage.setItem(KEY, JSON.stringify(persist));
  }
  listeners.forEach((l) => l());
}

function hydrate() {
  if (hydrated) return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) set({ ...JSON.parse(raw), modal: null });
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
    openModal: (modal: Modal) => set({ modal }),
    signIn: () => set({ signedIn: true, left: DAILY_LIMIT, modal: null }),
    signOut: () => set({ signedIn: false, guestUsed: false, history: [], modal: null }),
    /** Returns the new entry id, or null when access rules open a modal instead. */
    ask: (ids: AuthorId[], question: string): string | null => {
      if (!state.signedIn && state.guestUsed) return set({ modal: "signin" }), null;
      if (state.signedIn && state.left === 0) return set({ modal: "limit" }), null;
      const authorsFor = state.signedIn ? ids : ids.slice(0, 1);
      const entry: HistoryEntry = { id: `q-${Date.now()}`, kind: kindFor(authorsFor, question), authors: authorsFor, question, day: "Today" };
      set(
        state.signedIn
          ? { history: [entry, ...state.history], left: state.left - 1 }
          : { history: [entry, ...state.history], guestUsed: true },
      );
      return entry.id;
    },
  };
}
