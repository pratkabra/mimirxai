import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import { gsiDisableAutoSelect } from "./google";
import { authorById, authorByName, copy, DAILY_LIMIT } from "./content";
import type { AnswerKind, AnswerResponse, AuthorId, HistoryEntry, Source } from "./types";
import { clearDemoStorage, DEMO_CODE_KEY, DEMO_HISTORY_KEY, DEMO_SELECTION_KEY } from "./demo-storage";

// App session: real Supabase auth, history from `questions` when signed in,
// in-memory history for guests.
export type Modal = null | "signin" | "limit" | "waitlist";
type User = { id: string; email: string | null };
type State = {
  authReady: boolean;
  user: User | null;
  demoCode: string | null;
  selected: AuthorId[];
  history: HistoryEntry[];
  remaining: number | null;
  unlimited: boolean;
  modal: Modal;
  asking: { question: string; authors: AuthorId[] } | null;
  error: string | null;
  signInError: string | null;
};
const SEL_KEY = "mimir-selected";
const initial: State = { authReady: false, user: null, demoCode: null, selected: ["wb"], history: [], remaining: null, unlimited: false, modal: null, asking: null, error: null, signInError: null };

let state = initial;
let started = false;
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  if (state.demoCode && !state.user) {
    try {
      sessionStorage.setItem(DEMO_HISTORY_KEY, JSON.stringify(state.history));
      sessionStorage.setItem(DEMO_SELECTION_KEY, JSON.stringify(state.selected));
    } catch { /* history remains available in memory */ }
  }
  listeners.forEach((l) => l());
}

const todayUtc = () => new Date().toISOString().slice(0, 10);

function toEntry(r: any): HistoryEntry {
  const { sources = [], lens, ...response } = (r.response ?? {}) as AnswerResponse & { sources?: Source[] };
  return {
    id: r.id,
    question: r.question ?? "",
    authors: ((r.authors ?? []) as string[]).map((n) => authorByName(n)?.id).filter(Boolean) as AuthorId[],
    kind: (r.kind ?? "answer") as AnswerKind,
    response,
    sources,
    lens,
    createdAt: r.created_at,
    starred: !!r.starred,
  };
}

async function loadHistory() {
  const { data, error } = await supabase
    .from("questions")
    .select("id, question, authors, kind, response, starred, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return console.error("history load failed", error.message);
  // Keep any lens results already fetched in this session.
  const lensById = new Map(state.history.filter((h) => h.lens).map((h) => [h.id, h.lens]));
  set({ history: (data ?? []).map((r) => {
    const entry = toEntry(r);
    return { ...entry, lens: entry.lens ?? lensById.get(r.id) };
  }) });
}

async function loadUsage(userId: string) {
  const { data } = await supabase.from("query_usage").select("query_count").eq("user_id", userId).eq("usage_date", todayUtc()).maybeSingle();
  if (state.user?.id === userId && !state.unlimited) set({ remaining: Math.max(0, DAILY_LIMIT - (data?.query_count ?? 0)) });
}

async function loadAccess(userId: string) {
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session || data.session.user.id !== userId) return;
    const result = await fetch("/api/me", { headers: { Authorization: `Bearer ${data.session.access_token}` } });
    const access = await result.json();
    if (state.user?.id !== userId) return;
    if (result.ok && access.unlimited === true) {
      set({ unlimited: true, remaining: null, ...(state.modal === "limit" ? { modal: null } : {}) });
      return;
    }
  } catch { /* ordinary limits remain the default */ }
  if (state.user?.id === userId && !state.unlimited) void loadUsage(userId);
}

function applyUser(u: { id: string; email?: string | null } | null) {
  const prev = state.user?.id ?? null;
  const user = u ? { id: u.id, email: u.email ?? null } : null;
  if (user?.id !== prev) set({ unlimited: false, remaining: null });
  if (user) {
    try { clearDemoStorage(); } catch { /* storage unavailable */ }
    set({ user, demoCode: null, authReady: true, ...(state.demoCode ? { history: [], remaining: null } : {}) });
  } else {
    try {
      const demoCode = sessionStorage.getItem(DEMO_CODE_KEY);
      if (demoCode && !state.demoCode) {
        const history = JSON.parse(sessionStorage.getItem(DEMO_HISTORY_KEY) ?? "[]");
        const selected = JSON.parse(sessionStorage.getItem(DEMO_SELECTION_KEY) ?? '["wb"]');
        set({ user: null, authReady: true, demoCode, history: Array.isArray(history) ? history : [], selected: Array.isArray(selected) ? selected : ["wb"], remaining: null, modal: null });
      } else set({ user: null, authReady: true });
    } catch { set({ user: null, authReady: true }); }
  }
  if (user && user.id !== prev) {
    if (state.modal === "signin") set({ modal: null, signInError: null });
    void loadHistory();
    void loadAccess(user.id);
  }
  if (!user && prev) set({ history: [], remaining: null });
}

function start() {
  if (started) return;
  started = true;
  try {
    const s = localStorage.getItem(SEL_KEY);
    if (s) set({ selected: JSON.parse(s) });
  } catch {
    /* ignore corrupt storage */
  }
  // OAuth failures come back as error params in the URL.
  const params = new URLSearchParams(`${window.location.search.slice(1)}&${window.location.hash.slice(1)}`);
  const err = params.get("error_description") ?? params.get("error");
  if (err) set({ modal: "signin", signInError: "Google sign-in didn't complete. Please try again." });
  supabase.auth.onAuthStateChange((event, session) => {
    if (event !== "INITIAL_SESSION" && event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
    // Defer so Supabase calls don't run inside the auth callback.
    setTimeout(() => applyUser(session?.user ?? null), 0);
  });
}

type CallResult = { ok: true; data: any } | { ok: false; message: string | null };

async function callAsk(body: object): Promise<CallResult> {
  try {
    const { data } = await supabase.auth.getSession();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (data.session) headers["Authorization"] = `Bearer ${data.session.access_token}`;
    else if (state.demoCode) headers["x-demo-code"] = state.demoCode;
    const r = await fetch("/api/ask", { method: "POST", headers, body: JSON.stringify(body) });
    let j: any = null;
    try {
      j = await r.json();
    } catch {
      /* non-JSON */
    }
    if (r.ok && j) {
      if (data.session && state.user?.id === data.session.user.id && typeof j.unlimited === "boolean") {
        set({ unlimited: j.unlimited, ...(j.unlimited ? { remaining: null, ...(state.modal === "limit" ? { modal: null } : {}) } : {}) });
      }
      if (typeof j.remaining === "number" && !state.unlimited) set({ remaining: j.remaining });
      return { ok: true, data: j };
    }
    if (r.status === 401) return state.demoCode && !data.session ? { ok: false, message: "Demo access is no longer available. Exit demo and try again." } : (set({ modal: "signin" }), { ok: false, message: null });
    if (r.status === 429) return (state.demoCode && !data.session) || state.unlimited ? { ok: false, message: copy.errors.busy } : (set({ modal: "limit", remaining: 0 }), { ok: false, message: null });
    if (r.status === 503) return { ok: false, message: copy.errors.busy };
    if (r.status === 502) return { ok: false, message: copy.errors.generation };
    return { ok: false, message: copy.errors.generic };
  } catch {
    return { ok: false, message: copy.errors.generic };
  }
}

const names = (ids: AuthorId[]) => ids.map((a) => authorById(a)!.name);

export async function signInWithGoogle(): Promise<string | null> {
  try {
    const url = import.meta.env["VITE_SUPABASE_URL"];
    const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    const r = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } });
    const s = await r.json();
    if (!s?.external?.google) return "Google sign-in isn't set up yet. Please try again later.";
  } catch {
    /* fall through and let Supabase report */
  }
  const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/app` } });
  return error ? "Google sign-in couldn't start. Please try again." : null;
}

export function useSession() {
  useEffect(start, []);
  const s = useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
    () => initial,
  );
  return {
    ...s,
    signedIn: !!s.user,
    demoMode: !!s.demoCode && !s.user,
    canCompare: !!s.user || !!s.demoCode,
    enterDemo: (code: string) => {
      if (state.user) return;
      sessionStorage.setItem(DEMO_CODE_KEY, code);
      set({ demoCode: code, history: [], remaining: null, modal: null, error: null });
    },
    exitDemo: () => {
      clearDemoStorage();
      set({ demoCode: null, history: [], selected: ["wb"], remaining: null, modal: null, error: null });
    },
    setSelected: (selected: AuthorId[]) => {
      if (!state.demoCode || state.user) localStorage.setItem(SEL_KEY, JSON.stringify(selected));
      set({ selected });
    },
    openModal: (modal: Modal) => set({ modal: modal === "limit" && state.unlimited ? null : modal, signInError: null }),
    setSignInError: (signInError: string | null) => set({ signInError }),
    clearError: () => set({ error: null }),
    signOut: async () => {
      await supabase.auth.signOut();
      gsiDisableAutoSelect();
      set({ user: null, history: [], remaining: null, unlimited: false, modal: null });
    },
    /** Asks a question. Resolves to the new entry id, or null on failure (a modal or error is shown). */
    ask: async (question: string, ids: AuthorId[]): Promise<string | null> => {
      if (state.asking) return null;
      set({ asking: { question, authors: ids }, error: null });
      const r = await callAsk({ question, authors: names(ids) });
      if (!r.ok) return set({ asking: null, error: r.message }), null;
      const d = r.data;
      const entry: HistoryEntry = {
        id: d.id ?? `local-${crypto.randomUUID()}`,
        question,
        authors: ids,
        kind: d.kind,
        response: d.response ?? {},
        sources: d.sources ?? [],
        lens: d.response?.lens,
        createdAt: new Date().toISOString(),
        starred: false,
      };
      try { if (!state.demoCode || state.user) localStorage.setItem(SEL_KEY, JSON.stringify(ids)); } catch { /* ignore */ }
      set({ asking: null, history: [entry, ...state.history], selected: ids });
      return entry.id;
    },
    /** Fetches the principles lens for a not_addressed entry. Resolves to an error message or null. */
    applyLens: async (entryId: string): Promise<string | null> => {
      const e = state.history.find((h) => h.id === entryId);
      if (!e) return copy.errors.generic;
      const r = await callAsk({ question: e.question, authors: names(e.authors), mode: "lens" });
      if (!r.ok) return r.message ?? "";
      const lens = { response: r.data.response ?? {}, sources: r.data.sources ?? [] };
      set({ history: state.history.map((h) => (h.id === entryId ? { ...h, lens } : h)) });
      return null;
    },
    toggleStar: async (id: string) => {
      const e = state.history.find((h) => h.id === id);
      if (!e) return;
      const starred = !e.starred;
      set({ history: state.history.map((h) => (h.id === id ? { ...h, starred } : h)) });
      if (state.user && !id.startsWith("local-")) {
        const { error } = await supabase.from("questions").update({ starred }).eq("id", id);
        if (error) set({ history: state.history.map((h) => (h.id === id ? { ...h, starred: !starred } : h)) });
      }
    },
  };
}
