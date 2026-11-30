import type { Campaign, CampaignStatus } from '@/types';

const KEY = 'ampliflow.campaigns.v1';

const DAY = 24 * 60 * 60 * 1000;

function iso(daysAgo: number, hour = 9): string {
  const date = new Date(Date.now() - daysAgo * DAY);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

function relTime(at: string): string {
  const diff = Date.now() - new Date(at).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 60) return `${Math.max(1, minutes)}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export function campaignRelTime(at: string): string {
  return relTime(at);
}

export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function seedCampaigns(): Campaign[] {
  return [
    {
      id: 'camp-q4-saas',
      name: 'Q4 SaaS Founders Outreach',
      status: 'Running',
      prospects: 1240,
      invitesSent: 412,
      accepted: 140,
      replies: 58,
      followUps: 96,
      createdAt: iso(42),
      activity: [
        { id: 'a1', label: '42 invites sent', detail: 'Batch sent to SaaS founders in the US', at: iso(0, 8) },
        { id: 'a2', label: '18 new connections', detail: 'Prospects accepted the connection request', at: iso(1, 14) },
        { id: 'a3', label: '9 replies received', detail: 'Follow-up messages generated responses', at: iso(2, 11) },
      ],
    },
    {
      id: 'camp-emea-marketing',
      name: 'Marketing Leaders — EMEA',
      status: 'Running',
      prospects: 860,
      invitesSent: 268,
      accepted: 78,
      replies: 31,
      followUps: 64,
      createdAt: iso(28),
      activity: [
        { id: 'a4', label: '24 invites sent', detail: 'Batch sent to marketing leads in EMEA', at: iso(0, 10) },
        { id: 'a5', label: '11 new connections', detail: 'Prospects accepted the connection request', at: iso(1, 16) },
      ],
    },
    {
      id: 'camp-design-agencies',
      name: 'Design Agencies Follow-up',
      status: 'Completed',
      prospects: 520,
      invitesSent: 173,
      accepted: 71,
      replies: 24,
      followUps: 41,
      createdAt: iso(95),
      activity: [
        { id: 'a6', label: 'Campaign completed', detail: 'All 173 invites processed', at: iso(12, 17) },
        { id: 'a7', label: '8 replies received', detail: 'Final week of responses', at: iso(15, 9) },
      ],
    },
    {
      id: 'camp-fintech-cfos',
      name: 'Fintech CFOs — Pilot',
      status: 'Paused',
      prospects: 300,
      invitesSent: 64,
      accepted: 22,
      replies: 7,
      followUps: 12,
      createdAt: iso(14),
      activity: [
        { id: 'a8', label: 'Campaign paused', detail: 'Paused manually from the campaigns list', at: iso(3, 15) },
        { id: 'a9', label: '12 invites sent', detail: 'Batch sent to finance leaders', at: iso(4, 8) },
      ],
    },
    {
      id: 'camp-revops-draft',
      name: 'RevOps Managers — Spring',
      status: 'Draft',
      prospects: 0,
      invitesSent: 0,
      accepted: 0,
      replies: 0,
      followUps: 0,
      createdAt: iso(2),
      activity: [
        { id: 'a10', label: 'Draft created', detail: 'Workflow is being built in the builder', at: iso(2, 12) },
      ],
    },
  ];
}

function isCampaign(value: unknown): value is Campaign {
  const campaign = value as Campaign;
  return (
    typeof campaign?.id === 'string' &&
    typeof campaign?.name === 'string' &&
    typeof campaign?.status === 'string' &&
    Array.isArray(campaign?.activity)
  );
}

export function loadCampaigns(): Campaign[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return seedCampaigns();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || !parsed.every(isCampaign)) return seedCampaigns();
    return parsed;
  } catch {
    return seedCampaigns();
  }
}

export function saveCampaigns(campaigns: Campaign[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(campaigns));
  } catch {
    // Best-effort persistence.
  }
}

export function makeCampaign(name: string): Campaign {
  return {
    id: `camp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    status: 'Draft',
    prospects: 0,
    invitesSent: 0,
    accepted: 0,
    replies: 0,
    followUps: 0,
    createdAt: new Date().toISOString(),
    activity: [
      { id: 'act-1', label: 'Draft created', detail: 'Campaign was set up from the dashboard', at: new Date().toISOString() },
    ],
  };
}

export const STATUS_STYLES: Record<CampaignStatus, string> = {
  Running: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Paused: 'bg-amber-50 text-amber-700 ring-amber-200',
  Draft: 'bg-gray-100 text-gray-600 ring-gray-200',
  Completed: 'bg-blue-50 text-blue-700 ring-blue-200',
};
