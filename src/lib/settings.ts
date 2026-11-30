import type { AmpliflowSettings } from '@/types';

const KEY = 'ampliflow.settings.v1';

export const DEFAULT_SETTINGS: AmpliflowSettings = {
  profile: {
    name: 'Sarah Reyes',
    email: 'sarah.reyes@ampliflow.demo',
    role: 'Growth Lead',
  },
  notifications: {
    milestones: true,
    dailyDigest: true,
    connectionAlerts: false,
    weeklySummary: true,
  },
  safety: {
    dailyInviteLimit: 40,
    weeklyInviteLimit: 200,
    requirePersonalization: true,
    businessHoursOnly: true,
  },
  general: {
    autoSave: true,
    pageAnimations: true,
  },
};

function mergeSettings(stored: Partial<AmpliflowSettings> | null): AmpliflowSettings {
  if (!stored) return DEFAULT_SETTINGS;
  return {
    profile: { ...DEFAULT_SETTINGS.profile, ...(stored.profile ?? {}) },
    notifications: { ...DEFAULT_SETTINGS.notifications, ...(stored.notifications ?? {}) },
    safety: { ...DEFAULT_SETTINGS.safety, ...(stored.safety ?? {}) },
    general: { ...DEFAULT_SETTINGS.general, ...(stored.general ?? {}) },
  };
}

export function loadSettings(): AmpliflowSettings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return mergeSettings(JSON.parse(raw) as Partial<AmpliflowSettings>);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AmpliflowSettings): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Best-effort persistence.
  }
}
