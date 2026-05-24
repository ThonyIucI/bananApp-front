/**
 * One-time migration of legacy localStorage keys from CultivApp → GaIA brand.
 * Idempotent; safe to call on every boot.
 */
const LEGACY_TO_NEW_KEYS: Record<string, string> = {
  cultiv_at: 'gaia_at',
  cultiv_last_user: 'gaia_last_user',
  cultiv_pwa_dismissed_until: 'gaia_pwa_dismissed_until',
};

export const migrateLegacyStorage = (): void => {
  if (typeof window === 'undefined') return;

  for (const [oldKey, newKey] of Object.entries(LEGACY_TO_NEW_KEYS)) {
    const oldValue = localStorage.getItem(oldKey);
    if (!oldValue) continue;
    if (localStorage.getItem(newKey)) {
      localStorage.removeItem(oldKey);
      continue;
    }
    localStorage.setItem(newKey, oldValue);
    localStorage.removeItem(oldKey);
  }
};
