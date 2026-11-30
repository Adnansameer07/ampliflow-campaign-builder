import type { LucideIcon } from 'lucide-react';
import {
  Play,
  UserSearch,
  UserPlus,
  Clock,
  GitBranch,
  MessageSquare,
  Mail,
  StickyNote,
} from 'lucide-react';

export type NodeKind =
  | 'start'
  | 'visit-profile'
  | 'connection-request'
  | 'wait'
  | 'check-connection'
  | 'follow-up-message'
  | 'email'
  | 'note';

export type TimeUnit = 'hours' | 'days' | 'weeks';

export const DELAY_UNITS: { value: TimeUnit; label: string; max: number }[] = [
  { value: 'hours', label: 'Hours', max: 72 },
  { value: 'days', label: 'Days', max: 30 },
  { value: 'weeks', label: 'Weeks', max: 12 },
];

export const MESSAGE_LIMIT = 300;

export function formatDelay(amount: number | undefined, unit: TimeUnit | undefined): string {
  const safeAmount = Math.max(1, amount ?? 1);
  const safeUnit = unit ?? 'days';
  const plural = safeAmount === 1 ? safeUnit.slice(0, -1) : safeUnit;
  return `${safeAmount} ${plural}`;
}

export const PROFILE_ACTIONS: { value: string; label: string; description: string }[] = [
  {
    value: 'view',
    label: 'View profile',
    description: 'A single profile visit to warm up the prospect.',
  },
  {
    value: 'view-follow',
    label: 'View + follow profile',
    description: 'Visit the profile and follow the prospect’s updates.',
  },
  {
    value: 'view-endorse',
    label: 'View + endorse a skill',
    description: 'Visit the profile and endorse their top listed skill.',
  },
  {
    value: 'repeat-visit',
    label: 'Repeat visits (3 days)',
    description: 'Visit the profile once a day for three days.',
  },
];

export interface NodeConfig {
  kind: NodeKind;
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  accentBg: string;
  hasMessage?: boolean;
  hasDelay?: boolean;
  hasSubject?: boolean;
  hasCondition?: boolean;
  hasAction?: boolean;
}

export const NODE_LIBRARY: NodeConfig[] = [
  {
    kind: 'start',
    title: 'Start Campaign',
    description: 'Entry point that kicks off the automation for your audience.',
    icon: Play,
    accent: 'text-emerald-600',
    accentBg: 'bg-emerald-50 border-emerald-200',
  },
  {
    kind: 'visit-profile',
    title: 'Visit LinkedIn Profile',
    description: 'Warm up the prospect with a profile visit before outreach.',
    icon: UserSearch,
    accent: 'text-sky-600',
    accentBg: 'bg-sky-50 border-sky-200',
    hasAction: true,
  },
  {
    kind: 'connection-request',
    title: 'Send Connection Request',
    description: 'Send an invitation with a personalized note.',
    icon: UserPlus,
    accent: 'text-blue-600',
    accentBg: 'bg-blue-50 border-blue-200',
    hasMessage: true,
  },
  {
    kind: 'wait',
    title: 'Wait',
    description: 'Pause the sequence before the next step runs.',
    icon: Clock,
    accent: 'text-amber-600',
    accentBg: 'bg-amber-50 border-amber-200',
    hasDelay: true,
  },
  {
    kind: 'check-connection',
    title: 'Check Connection Status',
    description: 'Branch based on whether the prospect accepted your request.',
    icon: GitBranch,
    accent: 'text-violet-600',
    accentBg: 'bg-violet-50 border-violet-200',
    hasCondition: true,
  },
  {
    kind: 'follow-up-message',
    title: 'Send Follow-up Message',
    description: 'Message new connections to start the conversation.',
    icon: MessageSquare,
    accent: 'text-blue-600',
    accentBg: 'bg-blue-50 border-blue-200',
    hasMessage: true,
  },
  {
    kind: 'email',
    title: 'Send Email',
    description: 'Reach out over email as a parallel channel.',
    icon: Mail,
    accent: 'text-cyan-600',
    accentBg: 'bg-cyan-50 border-cyan-200',
    hasSubject: true,
    hasMessage: true,
  },
  {
    kind: 'note',
    title: 'Internal Note',
    description: 'Leave a comment for your team inside the workflow.',
    icon: StickyNote,
    accent: 'text-gray-600',
    accentBg: 'bg-gray-100 border-gray-200',
  },
];

export const NODE_CONFIG: Record<NodeKind, NodeConfig> = NODE_LIBRARY.reduce(
  (acc, config) => {
    acc[config.kind] = config;
    return acc;
  },
  {} as Record<NodeKind, NodeConfig>,
);

export interface WorkflowNode {
  id: string;
  kind: NodeKind;
  x: number;
  y: number;
  message?: string;
  subject?: string;
  /** Legacy field from earlier drafts; migrated to delayAmount/delayUnit on load. */
  delayDays?: number;
  delayAmount?: number;
  delayUnit?: TimeUnit;
  action?: string;
  condition?: string;
}

export interface WorkflowConnection {
  id: string;
  from: string;
  to: string;
}

export interface WorkflowState {
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
}

export type PageKey = 'dashboard' | 'campaigns' | 'builder' | 'analytics' | 'settings';

export type CampaignStatus = 'Running' | 'Paused' | 'Draft' | 'Completed';

export interface CampaignActivity {
  id: string;
  label: string;
  detail: string;
  at: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  prospects: number;
  invitesSent: number;
  accepted: number;
  replies: number;
  followUps: number;
  createdAt: string;
  activity: CampaignActivity[];
}

export interface AmpliflowSettings {
  profile: { name: string; email: string; role: string };
  notifications: {
    milestones: boolean;
    dailyDigest: boolean;
    connectionAlerts: boolean;
    weeklySummary: boolean;
  };
  safety: {
    dailyInviteLimit: number;
    weeklyInviteLimit: number;
    requirePersonalization: boolean;
    businessHoursOnly: boolean;
  };
  general: {
    autoSave: boolean;
    pageAnimations: boolean;
  };
}
