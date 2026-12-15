const SAVE_KEY = 'yusa_chronicle_save_v1';

export function saveGame(state) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    // Strip transient UI flags before saving
    const serializable = {
      ...state,
      toast: null,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(serializable));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.party)) {
      return null;
    }
    return {
      ...parsed,
      toast: null,
    };
  } catch {
    return null;
  }
}

export function hasSavedGame() {
  return loadGame() !== null;
}

export function clearSavedGame() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore storage errors
  }
}
