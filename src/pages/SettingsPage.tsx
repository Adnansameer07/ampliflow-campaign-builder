import { useState } from 'react';
import { Bell, Check, Shield, SlidersHorizontal, User } from 'lucide-react';
import type { AmpliflowSettings } from '@/types';

interface SettingsPageProps {
  settings: AmpliflowSettings;
  onChange: (settings: AmpliflowSettings) => void;
}

type Tab = 'profile' | 'notifications' | 'safety' | 'general';

const TABS: { key: Tab; label: string; icon: typeof User }[] = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'safety', label: 'Campaign safety', icon: Shield },
  { key: 'general', label: 'General', icon: SlidersHorizontal },
];

export function SettingsPage({ settings, onChange }: SettingsPageProps) {
  const [tab, setTab] = useState<Tab>('profile');
  const [savedFlash, setSavedFlash] = useState(false);

  const update = (patch: Partial<AmpliflowSettings>) => {
    onChange({ ...settings, ...patch });
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1400);
  };

  const updateProfile = (patch: Partial<AmpliflowSettings['profile']>) =>
    update({ profile: { ...settings.profile, ...patch } });

  const updateNotifications = (patch: Partial<AmpliflowSettings['notifications']>) =>
    update({ notifications: { ...settings.notifications, ...patch } });

  const updateSafety = (patch: Partial<AmpliflowSettings['safety']>) =>
    update({ safety: { ...settings.safety, ...patch } });

  const updateGeneral = (patch: Partial<AmpliflowSettings['general']>) =>
    update({ general: { ...settings.general, ...patch } });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-gray-900">Settings</h2>
          <p className="mt-0.5 text-sm text-gray-500">Preferences are saved automatically in this browser.</p>
        </div>
        <span
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
            savedFlash ? 'bg-emerald-50 text-emerald-700 opacity-100' : 'opacity-0'
          }`}
        >
          <Check className="h-3.5 w-3.5" /> Saved
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === item.key
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
            }`}
          >
            <item.icon className="h-3.5 w-3.5" /> {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        {tab === 'profile' && (
          <div className="max-w-md space-y-4">
            <SectionTitle title="Profile" hint="Shown across the workspace and in campaign footers." />
            <InputRow label="Full name" value={settings.profile.name} onChange={(value) => updateProfile({ name: value })} />
            <InputRow label="Email" value={settings.profile.email} onChange={(value) => updateProfile({ email: value })} />
            <InputRow label="Role" value={settings.profile.role} onChange={(value) => updateProfile({ role: value })} />
          </div>
        )}

        {tab === 'notifications' && (
          <div className="max-w-xl space-y-1">
            <SectionTitle title="Notification preferences" hint="Choose what Ampliflow tells you about." />
            <ToggleRow
              label="Campaign milestones"
              hint="Alert me when a campaign hits 25%, 50%, and 100% of its audience."
              checked={settings.notifications.milestones}
              onChange={(value) => updateNotifications({ milestones: value })}
            />
            <ToggleRow
              label="Daily digest"
              hint="One email each morning summarizing invites sent and replies."
              checked={settings.notifications.dailyDigest}
              onChange={(value) => updateNotifications({ dailyDigest: value })}
            />
            <ToggleRow
              label="New connection alerts"
              hint="Notify me as each prospect accepts a connection request."
              checked={settings.notifications.connectionAlerts}
              onChange={(value) => updateNotifications({ connectionAlerts: value })}
            />
            <ToggleRow
              label="Weekly performance summary"
              hint="A Monday recap of accept and reply rates across campaigns."
              checked={settings.notifications.weeklySummary}
              onChange={(value) => updateNotifications({ weeklySummary: value })}
            />
          </div>
        )}

        {tab === 'safety' && (
          <div className="max-w-xl space-y-5">
            <SectionTitle
              title="Campaign safety"
              hint="Guardrails that keep simulated outreach volume conservative and human-looking."
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <NumberRow
                label="Daily invite limit"
                value={settings.safety.dailyInviteLimit}
                min={5}
                max={100}
                onChange={(value) => updateSafety({ dailyInviteLimit: value })}
              />
              <NumberRow
                label="Weekly invite limit"
                value={settings.safety.weeklyInviteLimit}
                min={20}
                max={500}
                step={10}
                onChange={(value) => updateSafety({ weeklyInviteLimit: value })}
              />
            </div>
            <ToggleRow
              label="Require personalized invitation notes"
              hint="Block steps that send connection requests without a custom message."
              checked={settings.safety.requirePersonalization}
              onChange={(value) => updateSafety({ requirePersonalization: value })}
            />
            <ToggleRow
              label="Send only during business hours"
              hint="Pause sequences outside 8am–6pm in the prospect's timezone."
              checked={settings.safety.businessHoursOnly}
              onChange={(value) => updateSafety({ businessHoursOnly: value })}
            />
            <p className="rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2.5 text-xs leading-5 text-blue-800">
              These limits are demo guardrails for the prototype. Nothing is sent to LinkedIn from this app.
            </p>
          </div>
        )}

        {tab === 'general' && (
          <div className="max-w-xl space-y-1">
            <SectionTitle title="General preferences" hint="How the workspace behaves on this device." />
            <ToggleRow
              label="Auto-save drafts"
              hint="Persist workflow changes automatically as you edit."
              checked={settings.general.autoSave}
              onChange={(value) => updateGeneral({ autoSave: value })}
            />
            <ToggleRow
              label="Page transitions"
              hint="Play the subtle fade animation when switching pages."
              checked={settings.general.pageAnimations}
              onChange={(value) => updateGeneral({ pageAnimations: value })}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function SectionTitle({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="pb-1">
      <h3 className="text-sm font-bold text-gray-900">{title}</h3>
      <p className="mt-0.5 text-xs text-gray-400">{hint}</p>
    </div>
  );
}

function InputRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-gray-700">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-900 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}

function NumberRow({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-gray-700">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (!Number.isFinite(next)) return;
          onChange(Math.min(max, Math.max(min, Math.round(next))));
        }}
        className="h-9 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-900 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-50 py-3.5 last:border-0">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="mt-0.5 text-xs leading-5 text-gray-400">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-blue-600' : 'bg-gray-200'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
            checked ? 'left-4.5' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}
