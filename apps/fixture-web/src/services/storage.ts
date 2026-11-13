/**
 * Storage seam — the ONLY file in the app that touches localStorage.
 * The analyzer inventories it, the planner flags it as an auth boundary,
 * the transformer leaves it alone, the verifier fails the gate on it,
 * and the report tells the human exactly how to rewrite it
 * (expo-secure-store + bearer token; OAuth → openAuthSessionAsync).
 */
export const storage = {
  get(key: string): string | null {
    return localStorage.getItem(key);
  },
  set(key: string, value: string): void {
    localStorage.setItem(key, value);
  },
  remove(key: string): void {
    localStorage.removeItem(key);
  },
};
