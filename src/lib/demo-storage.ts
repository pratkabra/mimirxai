export const DEMO_CODE_KEY = "mimir-demo-code";
export const DEMO_HISTORY_KEY = "mimir-demo-history";
export const DEMO_SELECTION_KEY = "mimir-demo-selected";

export function clearDemoStorage() {
  sessionStorage.removeItem(DEMO_CODE_KEY);
  sessionStorage.removeItem(DEMO_HISTORY_KEY);
  sessionStorage.removeItem(DEMO_SELECTION_KEY);
}