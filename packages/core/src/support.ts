/** Rules for when the optional "Support the app" sheet may appear. Pure, so it can be tested. */
export interface SupportPromptState {
  enabled: boolean;          // master switch from the config file (ships OFF)
  neverAsk: boolean;         // user chose "Don't ask again"
  lastShownAt: number | null;
}
const WEEKS = 3 * 7 * 24 * 3600 * 1000;

export function shouldShowSupportSheet(s: SupportPromptState, streakDays: number, now: number): boolean {
  if (!s.enabled || s.neverAsk) return false;
  if (streakDays < 7) return false;
  if (s.lastShownAt !== null && now - s.lastShownAt < WEEKS) return false;
  return true;
}
