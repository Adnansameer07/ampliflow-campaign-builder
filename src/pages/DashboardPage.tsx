import { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  MousePointerClick,
  Plus,
  Reply,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { Campaign } from '@/types';
import { campaignRelTime } from '@/lib/campaigns';

interface DashboardPageProps {
  campaigns: Campaign[];
  onCreateCampaign: () => void;
  onOpenBuilder: () => void;
  onOpenCampaigns: () => void;
}

interface StatCard {
  label: string;
  value: string;
  sub: string;
  icon: typeof Users;
  tone: string;
}

export function DashboardPage({ campaigns, onCreateCampaign, onOpenBuilder, onOpenCampaigns }: DashboardPageProps) {
  const stats = useMemo(() => {
    const total = campaigns.length;
    const active = campaigns.filter((c) => c.status === 'Running').length;
    const prospects = campaigns.reduce((sum, c) => sum + c.prospects, 0);
    const sent = campaigns.reduce((sum, c) => sum + c.invitesSent, 0);
    const accepted = campaigns.reduce((sum, c) => sum + c.accepted, 0);
    const replies = campaigns.reduce((sum, c) => sum + c.replies, 0);
    const acceptRate = sent > 0 ? Math.round((accepted / sent) * 100) : 0;
    return { total, active, prospects, sent, accepted, replies, acceptRate };
  }, [campaigns]);

  const recentActivity = useMemo(
    () =>
      campaigns
        .flatMap((campaign) =>
          campaign.activity.map((entry) => ({ ...entry, campaignName: campaign.name, campaignId: campaign.id })),
        )
        .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
        .slice(0, 5),
    [campaigns],
  );

  const statCards: StatCard[] = [
    {
      label: 'Total campaigns',
      value: String(stats.total),
      sub: `${stats.active} currently running`,
      icon: Activity,
      tone: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Active campaigns',
      value: String(stats.active),
      sub: `${campaigns.filter((c) => c.status === 'Paused').length} paused`,
      icon: TrendingUp,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total prospects',
      value: stats.prospects.toLocaleString(),
      sub: 'Across all audiences',
      icon: Users,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Invites sent',
      value: stats.sent.toLocaleString(),
      sub: `${stats.acceptRate}% accepted · ${stats.replies} replies`,
      icon: MousePointerClick,
      tone: 'bg-cyan-50 text-cyan-600',
    },
  ];

  const maxSent = Math.max(...campaigns.map((c) => c.invitesSent), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-900">Welcome back, Sarah</h2>
          <p className="mt-1 text-sm text-gray-500">
            Here is how your outreach is performing today. All data is simulated demo data.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateCampaign}
          className="flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition-all hover:shadow-md hover:shadow-blue-300 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" /> Create campaign
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{card.label}</p>
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.tone}`}>
                <card.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-gray-900">{card.value}</p>
            <p className="mt-0.5 text-xs text-gray-400">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Campaign performance</h3>
              <p className="text-xs text-gray-400">Invites sent and replies per campaign</p>
            </div>
            <button
              type="button"
              onClick={onOpenCampaigns}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View all <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-4 space-y-3.5">
            {campaigns.map((campaign) => (
              <div key={campaign.id}>
                <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-gray-700">{campaign.name}</span>
                  <span className="shrink-0 text-gray-400">
                    {campaign.invitesSent.toLocaleString()} sent · {campaign.replies} replies
                  </span>
                </div>
                <div className="flex h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full bg-blue-500 transition-all"
                    style={{ width: `${(campaign.invitesSent / maxSent) * 100}%` }}
                  />
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${(campaign.replies / maxSent) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4 border-t border-gray-100 pt-3 text-[11px] text-gray-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500" /> Invites sent
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Replies
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-gray-900">Recent activity</h3>
          </div>
          <div className="mt-4 space-y-4">
            {recentActivity.map((entry) => (
              <div key={entry.id} className="flex gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500 ring-4 ring-blue-50" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-gray-900">
                    {entry.label} · {entry.campaignName}
                  </p>
                  <p className="truncate text-xs text-gray-400">{entry.detail}</p>
                  <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-gray-300">
                    {campaignRelTime(entry.at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={onCreateCampaign}
          className="group rounded-xl border border-gray-200 bg-white p-5 text-left shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Plus className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-gray-900">Create a new campaign</p>
              <p className="text-xs text-gray-400">Set up an audience and design its workflow</p>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-500" />
          </div>
        </button>
        <button
          type="button"
          onClick={onOpenBuilder}
          className="group rounded-xl border border-gray-200 bg-white p-5 text-left shadow-sm transition-all hover:border-indigo-200 hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Reply className="h-5 w-5 rotate-180" />
            </span>
            <div>
              <p className="text-sm font-semibold text-gray-900">Open Workflow Builder</p>
              <p className="text-xs text-gray-400">Keep editing your outreach sequence</p>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500" />
          </div>
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold text-gray-900">Connection request statistics</h3>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: 'Invites sent', value: stats.sent, tone: 'text-blue-600' },
            { label: 'Accepted', value: stats.accepted, tone: 'text-emerald-600' },
            { label: 'Accept rate', value: `${stats.acceptRate}%`, tone: 'text-indigo-600' },
            { label: 'Replies', value: stats.replies, tone: 'text-cyan-600' },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-gray-50 p-3.5">
              <p className={`text-xl font-bold tracking-tight ${item.tone}`}>{item.value.toLocaleString()}</p>
              <p className="mt-0.5 text-xs text-gray-400">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs leading-5 text-blue-800">
        Demo notice: Ampliflow is a front-end prototype. All campaigns, prospects, and statistics are simulated —
        no real LinkedIn invitations or messages are sent.
      </div>
    </div>
  );
}