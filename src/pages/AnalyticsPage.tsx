import { useMemo, useState } from 'react';
import { CalendarDays, Info } from 'lucide-react';
import type { Campaign } from '@/types';

interface AnalyticsPageProps {
  campaigns: Campaign[];
}

type RangeKey = '7d' | '30d' | '90d';

const RANGES: { key: RangeKey; label: string; days: number }[] = [
  { key: '7d', label: 'Last 7 days', days: 7 },
  { key: '30d', label: 'Last 30 days', days: 30 },
  { key: '90d', label: 'Last 90 days', days: 90 },
];

interface Point {
  label: string;
  sent: number;
  accepted: number;
  replies: number;
  followUps: number;
}

/** Deterministic pseudo-random walk so the demo chart is stable between renders. */
function seededValue(seed: number, min: number, max: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  const fraction = x - Math.floor(x);
  return Math.round(min + fraction * (max - min));
}

function buildSeries(range: RangeKey, campaigns: Campaign[]): Point[] {
  const days = RANGES.find((r) => r.key === range)?.days ?? 30;
  const bucketCount = range === '7d' ? 7 : range === '30d' ? 10 : 12;
  const dailySent = Math.max(1, Math.round(campaigns.reduce((sum, c) => sum + c.invitesSent, 0) / 120));
  const points: Point[] = [];
  for (let index = bucketCount - 1; index >= 0; index -= 1) {
    const seed = days * 31 + index * 7 + campaigns.length;
    const sent = seededValue(seed, dailySent, dailySent * 3);
    const accepted = Math.round(sent * (0.28 + (seededValue(seed + 1, 0, 12) / 100)));
    const replies = Math.round(accepted * (0.3 + seededValue(seed + 2, 0, 15) / 100));
    const followUps = Math.round(accepted * (0.55 + seededValue(seed + 3, 0, 25) / 100));
    const pointDate = new Date(Date.now() - index * (days / bucketCount) * 24 * 60 * 60 * 1000);
    points.push({
      label: pointDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      sent,
      accepted,
      replies,
      followUps,
    });
  }
  return points;
}

export function AnalyticsPage({ campaigns }: AnalyticsPageProps) {
  const [range, setRange] = useState<RangeKey>('30d');

  const series = useMemo(() => buildSeries(range, campaigns), [range, campaigns]);

  const totals = useMemo(
    () =>
      series.reduce(
        (acc, point) => ({
          sent: acc.sent + point.sent,
          accepted: acc.accepted + point.accepted,
          replies: acc.replies + point.replies,
          followUps: acc.followUps + point.followUps,
        }),
        { sent: 0, accepted: 0, replies: 0, followUps: 0 },
      ),
    [series],
  );

  const totalsForRange = useMemo(() => {
    const days = RANGES.find((r) => r.key === range)?.days ?? 30;
    const scale = days / 30;
    return {
      sent: Math.round(campaigns.reduce((sum, c) => sum + c.invitesSent, 0) * 0.55 * scale),
      accepted: Math.round(campaigns.reduce((sum, c) => sum + c.accepted, 0) * 0.55 * scale),
      replies: Math.round(campaigns.reduce((sum, c) => sum + c.replies, 0) * 0.55 * scale),
      followUps: Math.round(campaigns.reduce((sum, c) => sum + c.followUps, 0) * 0.55 * scale),
    };
  }, [campaigns, range]);

  const maxSent = Math.max(...series.map((point) => point.sent), 1);

  const cards = [
    { label: 'Requests sent', value: totalsForRange.sent, tone: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Accepted', value: totalsForRange.accepted, tone: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Response rate', value: `${totalsForRange.sent > 0 ? Math.round((totalsForRange.replies / totalsForRange.sent) * 100) : 0}%`, tone: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Follow-ups sent', value: totalsForRange.followUps, tone: 'text-cyan-600', bg: 'bg-cyan-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-gray-900">Performance analytics</h2>
          <p className="mt-0.5 text-sm text-gray-500">Simulated demo metrics — not live data.</p>
        </div>
        <div className="flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 text-gray-400" />
          {RANGES.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setRange(option.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                range === option.key
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className={`inline-flex rounded-lg px-2 py-1 text-xs font-bold ${card.bg} ${card.tone}`}>
              {card.value.toLocaleString()}
            </div>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-gray-400">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Daily outreach volume</h3>
            <p className="text-xs text-gray-400">Requests sent over the selected period</p>
          </div>
          <span className="flex items-center gap-1.5 text-[11px] text-gray-400">
            <Info className="h-3 w-3" /> Simulated data
          </span>
        </div>
        <div className="mt-6 flex h-48 items-end gap-2 md:gap-3">
          {series.map((point, index) => (
            <div key={`${point.label}-${index}`} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[10px] font-semibold text-gray-400 opacity-0 transition-opacity group-hover:opacity-100">
                {point.sent}
              </span>
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-blue-500 to-indigo-400 transition-all duration-200 group-hover:from-blue-600 group-hover:to-indigo-500"
                style={{ height: `${Math.max(6, (point.sent / maxSent) * 100)}%` }}
              />
              <span className="text-[10px] text-gray-400">{point.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900">Funnel breakdown</h3>
          <div className="mt-4 space-y-3">
            {[
              { label: 'Requests sent', value: totals.sent, color: 'bg-blue-500' },
              { label: 'Accepted requests', value: totals.accepted, color: 'bg-emerald-500' },
              { label: 'Follow-ups sent', value: totals.followUps, color: 'bg-indigo-400' },
              { label: 'Replies received', value: totals.replies, color: 'bg-cyan-500' },
            ].map((stage) => (
              <div key={stage.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-gray-600">{stage.label}</span>
                  <span className="text-gray-400">{stage.value.toLocaleString()}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full ${stage.color}`}
                    style={{ width: `${Math.max(4, (stage.value / Math.max(totals.sent, 1)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900">Campaign leaderboard</h3>
          <div className="mt-4 space-y-3">
            {[...campaigns]
              .sort((a, b) => b.replies - a.replies)
              .map((campaign, index) => (
                <div key={campaign.id} className="flex items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      index === 0 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-gray-900">{campaign.name}</p>
                    <p className="text-[11px] text-gray-400">
                      {campaign.invitesSent.toLocaleString()} sent · {campaign.accepted} accepted · {campaign.replies} replies
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-gray-700">
                    {campaign.invitesSent > 0 ? Math.round((campaign.replies / campaign.invitesSent) * 100) : 0}%
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
