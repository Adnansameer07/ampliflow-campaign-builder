import { X } from 'lucide-react';
import type { Campaign } from '@/types';
import { STATUS_STYLES, campaignRelTime, formatDate } from '@/lib/campaigns';

interface CampaignDetailProps {
  campaign: Campaign | null;
  onClose: () => void;
  onEdit: (id: string) => void;
}

export function CampaignDetail({ campaign, onClose, onEdit }: CampaignDetailProps) {
  if (!campaign) return null;

  const acceptRate = campaign.invitesSent > 0 ? Math.round((campaign.accepted / campaign.invitesSent) * 100) : 0;
  const replyRate = campaign.invitesSent > 0 ? Math.round((campaign.replies / campaign.invitesSent) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={campaign.name}
    >
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 p-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-base font-bold tracking-tight text-gray-900">{campaign.name}</h2>
              <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${STATUS_STYLES[campaign.status]}`}>
                {campaign.status}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-gray-400">Created {formatDate(campaign.createdAt)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
          {[
            { label: 'Prospects', value: campaign.prospects },
            { label: 'Sent', value: campaign.invitesSent },
            { label: 'Accepted', value: campaign.accepted },
            { label: 'Replies', value: campaign.replies },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg bg-gray-50 p-3 text-center">
              <p className="text-lg font-bold tracking-tight text-gray-900">{stat.value.toLocaleString()}</p>
              <p className="text-[11px] text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="px-5 pb-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-gray-100 p-3">
              <p className="text-xs font-semibold text-gray-500">Accept rate</p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${acceptRate}%` }} />
              </div>
              <p className="mt-1 text-xs font-bold text-gray-700">{acceptRate}%</p>
            </div>
            <div className="rounded-lg border border-gray-100 p-3">
              <p className="text-xs font-semibold text-gray-500">Reply rate</p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-blue-500" style={{ width: `${replyRate}%` }} />
              </div>
              <p className="mt-1 text-xs font-bold text-gray-700">{replyRate}%</p>
            </div>
          </div>

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-gray-400">Recent activity</h3>
          <div className="mt-2 space-y-3">
            {campaign.activity.map((entry) => (
              <div key={entry.id} className="flex gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500 ring-4 ring-blue-50" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-900">{entry.label}</p>
                  <p className="text-xs text-gray-400">{entry.detail}</p>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-gray-300">
                    {campaignRelTime(entry.at)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onEdit(campaign.id)}
              className="h-9 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md"
            >
              Edit workflow
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
