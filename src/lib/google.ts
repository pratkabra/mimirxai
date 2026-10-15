import { supabase } from "@/integrations/supabase/client";

/** Public Google OAuth web client ID (safe in client code). */
export const GOOGLE_CLIENT_ID = "15561885575-ahodpniuvsb5rmujkd5ks0vnp5093p64.apps.googleusercontent.com";
const GSI_SRC = "https://accounts.google.com/gsi/client";

type Gsi = {
  initialize: (o: Record<string, unknown>) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
  disableAutoSelect: () => void;
};
const gsi = (): Gsi | undefined => (window as any).google?.accounts?.id;

let loading: Promise<boolean> | null = null;
/** Loads the GSI script once. Resolves false if it can't load. */
export function loadGsi(): Promise<boolean> {
  if (gsi()) return Promise.resolve(true);
  if (loading) return loading;
  loading = new Promise<boolean>((resolve) => {
    const s = document.createElement("script");
    s.src = GSI_SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve(!!gsi());
    s.onerror = () => {
      loading = null;
      resolve(false);
    };
    const t = setTimeout(() => resolve(!!gsi()), 8000);
    s.addEventListener("load", () => clearTimeout(t));
    document.head.appendChild(s);
  });
  return loading;
}

async function sha256Hex(v: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Initialises GSI with a fresh nonce and renders the official button into `el`. */
export async function renderGoogleButton(el: HTMLElement, onError: (msg: string) => void): Promise<boolean> {
  if (!(await loadGsi())) return false;
  const id = gsi();
  if (!id) return false;
  const raw = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  const hashed = await sha256Hex(raw);
  id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    nonce: hashed,
    use_fedcm_for_prompt: true,
    callback: async (res: { credential?: string }) => {
      if (!res.credential) return onError("Google sign-in didn't complete. Please try again.");
      const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token: res.credential, nonce: raw });
      if (error) onError("Google sign-in didn't complete. Please try again.");
    },
  });
  el.innerHTML = "";
  id.renderButton(el, { theme: "filled_black", size: "large", text: "continue_with", shape: "pill", width: Math.min(el.clientWidth || 320, 400) });
  return true;
}

export function gsiDisableAutoSelect() {
  try {
    gsi()?.disableAutoSelect();
  } catch {
    /* ignore */
  }
}
