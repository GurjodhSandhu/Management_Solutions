const REFRESH_KEY = "fleet.refreshToken";

// Access token lives only in memory. A page reload clears it on purpose.
let accessToken: string | null = null;

// Listeners for "the session is over and the user must log in again".
type SessionEndedListener = () => void;
const sessionEndedListeners = new Set<SessionEndedListener>();

// localStorage can throw (private mode, storage disabled, quota),
// so every access is wrapped. If it fails, we degrade to "not remembered".
function readRefresh(): string | null {
  try {
    return localStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

function writeRefresh(token: string | null): void {
  try {
    if (token === null) localStorage.removeItem(REFRESH_KEY);
    else localStorage.setItem(REFRESH_KEY, token);
  } catch {
    /* ignore: user just won't stay logged in across reloads */
  }
}

export const tokenStore = {
  getAccess(): string | null {
    return accessToken;
  },

  getRefresh(): string | null {
    return readRefresh();
  },

  /**
   * Store new tokens. `refresh` is optional so a response that only
   * returns a new access token doesn't wipe the existing refresh token.
   * (Your backend rotates refresh tokens, so normally you'll pass both.)
   */
  set(tokens: { access: string; refresh?: string }): void {
    accessToken = tokens.access;
    if (tokens.refresh !== undefined) writeRefresh(tokens.refresh);
  },

  /** Forget everything. Does NOT notify listeners (see endSession). */
  clear(): void {
    accessToken = null;
    writeRefresh(null);
  },

  /** Subscribe to session-ended events. Returns an unsubscribe function. */
  onSessionEnded(listener: SessionEndedListener): () => void {
    sessionEndedListeners.add(listener);
    return () => sessionEndedListeners.delete(listener);
  },

  /** Clear tokens AND tell the app. apiClient calls this when refresh fails. */
  endSession(): void {
    this.clear();
    sessionEndedListeners.forEach((listener) => listener());
  },
};