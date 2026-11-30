import { useMemo, useState } from 'react';
import {
  Eye,
  MoreVertical,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
} from 'lucide-react';
import type { Campaign, CampaignStatus } from '@/types';
import { STATUS_STYLES, formatDate } from '@/lib/campaigns';

interface CampaignsPageProps {
  campaigns: Campaign[];
  search: string;
  onSearchChange: (value: string) => void;
  onCreateCampaign: () => void;
  onEditCampaign: (id: string) => void;
  onViewCampaign: (id: string) => void;
  onSetStatus: (id: string, status: CampaignStatus) => void;
  onDeleteCampaign: (id: string) => void;
}

const STATUS_FILTERS: ('All' | CampaignStatus)[] = ['All', 'Running', 'Paused', 'Draft', 'Completed'];

export function CampaignsPage({
  campaigns,
  search,
  onSearchChange,
  onCreateCampaign,
  onEditCampaign,
  onViewCampaign,
  onSetStatus,
  onDeleteCampaign,
}: CampaignsPageProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | CampaignStatus>('All');
  const [menuFor, setMenuFor] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return campaigns.filter((campaign) => {
      const matchesStatus = statusFilter === 'All' || campaign.status === statusFilter;
      const matchesQuery = query.length === 0 || campaign.name.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [campaigns, statusFilter, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === status
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Filter campaigns…"
              className="h-9 w-48 rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button
            type="button"
            onClick={onCreateCampaign}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition-all hover:shadow-md hover:shadow-blue-300 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" /> Create Campaign
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_120px] gap-4 border-b border-gray-100 bg-gray-50/70 px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-gray-400 md:grid">
          <span>Campaign</span>
          <span>Status</span>
          <span>Prospects</span>
          <span>Created</span>
          <span>Performance</span>
          <span className="text-right">Actions</span>
        </div>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <p className="text-sm font-semibold text-gray-900">No campaigns found</p>
            <p className="text-xs text-gray-400">Try a different search or status filter.</p>
          </div>
        ) : (
          filtered.map((campaign) => (
            <div
              key={campaign.id}
              className="grid grid-cols-1 gap-3 border-b border-gray-100 px-5 py-4 transition-colors last:border-0 hover:bg-gray-50/60 md:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_120px] md:items-center md:gap-4"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">{campaign.name}</p>
                <p className="text-xs text-gray-400 md:hidden">
                  {campaign.status} · {campaign.prospects.toLocaleString()} prospects · {formatDate(campaign.createdAt)}
                </p>
              </div>
              <div className="hidden md:block">
                <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${STATUS_STYLES[campaign.status]}`}>
                  {campaign.status}
                </span>
              </div>
              <p className="hidden text-sm text-gray-600 md:block">{campaign.prospects.toLocaleString()}</p>
              <p className="hidden text-sm text-gray-600 md:block">{formatDate(campaign.createdAt)}</p>
              <p className="hidden text-xs text-gray-500 md:block">
                {campaign.invitesSent.toLocaleString()} sent · {campaign.accepted} accepted · {campaign.replies} replies
              </p>
              <div className="flex items-center justify-end gap-1.5">
                <IconAction label="View campaign" onClick={() => onViewCampaign(campaign.id)}>
                  <Eye className="h-3.5 w-3.5" />
                </IconAction>
                <IconAction label="Edit campaign" onClick={() => onEditCampaign(campaign.id)}>
                  <Pencil className="h-3.5 w-3.5" />
                </IconAction>
                {campaign.status === 'Running' ? (
                  <IconAction label="Pause campaign" onClick={() => onSetStatus(campaign.id, 'Paused')}>
                    <Pause className="h-3.5 w-3.5" />
                  </IconAction>
                ) : campaign.status === 'Paused' || campaign.status === 'Draft' ? (
                  <IconAction label="Resume campaign" onClick={() => onSetStatus(campaign.id, 'Running')}>
                    <Play className="h-3.5 w-3.5" />
                  </IconAction>
                ) : null}
                <div className="relative">
                  <IconAction label="More actions" onClick={() => setMenuFor((current) => (current === campaign.id ? null : campaign.id))}>
                    <MoreVertical className="h-3.5 w-3.5" />
                  </IconAction>
                  {menuFor === campaign.id && (
                    <>
                      <button
                        type="button"
                        className="fixed inset-0 z-10 cursor-default"
                        aria-label="Close menu"
                        onClick={() => setMenuFor(null)}
                      />
                      <div className="absolute right-0 top-9 z-20 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                        {campaign.status === 'Running' && (
                          <MenuButton
                            onClick={() => {
                              onSetStatus(campaign.id, 'Paused');
                              setMenuFor(null);
                            }}
                          >
                            Pause
                          </MenuButton>
                        )}
                        {(campaign.status === 'Paused' || campaign.status === 'Draft') && (
                          <MenuButton
                            onClick={() => {
                              onSetStatus(campaign.id, 'Running');
                              setMenuFor(null);
                            }}
                          >
                            Resume
                          </MenuButton>
                        )}
                        <MenuButton
                          danger
                          onClick={() => {
                            onDeleteCampaign(campaign.id);
                            setMenuFor(null);
                          }}
                        >
                          Delete
                        </MenuButton>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <p className="text-xs text-gray-400">
        Showing {filtered.length} of {campaigns.length} campaigns · demo data stored in this browser
      </p>
    </div>
  );
}

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="rounded-md border border-gray-200 bg-white p-1.5 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
    >
      {children}
    </button>
  );
}

function MenuButton({
  onClick,
  danger,
  children,
}: {
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`block w-full px-3 py-1.5 text-left text-xs font-medium transition-colors ${
        danger ? 'text-red-600 hover:bg-red-50' : 'text-gray-700 hover:bg-gray-50'
      }`}
    >
      {children}
    </button>
  );
}
