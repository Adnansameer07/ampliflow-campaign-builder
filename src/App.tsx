import { useCallback, useEffect, useMemo, useState } from 'react';
import { Header, PageShell, Sidebar } from '@/components/Chrome';
import { CampaignDetail } from '@/components/CampaignDetail';
import { ConfirmDialog } from '@/components/FormField';
import { ToastStack, useToasts } from '@/components/Toasts';
import { makeCampaign, saveCampaigns, loadCampaigns } from '@/lib/campaigns';
import type { ToastPush } from '@/lib/toast';
import { loadSettings, saveSettings } from '@/lib/settings';
import type { AmpliflowSettings, Campaign, CampaignStatus, PageKey } from '@/types';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { BuilderPage } from '@/pages/BuilderPage';
import { CampaignsPage } from '@/pages/CampaignsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SettingsPage } from '@/pages/SettingsPage';

const PAGE_TITLES: Record<PageKey, string> = {
  dashboard: 'Dashboard',
  campaigns: 'Campaigns',
  builder: 'Campaign Builder',
  analytics: 'Analytics',
  settings: 'Settings',
};

export default function App() {
  const { toasts, push, dismiss } = useToasts();
  const [page, setPage] = useState<PageKey>('dashboard');
  const [search, setSearch] = useState('');
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => loadCampaigns());
  const [settings, setSettings] = useState<AmpliflowSettings>(() => loadSettings());
  const [detailCampaignId, setDetailCampaignId] = useState<string | null>(null);
  const [pendingDeleteCampaignId, setPendingDeleteCampaignId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState('');

  useEffect(() => {
    document.title = `Ampliflow — ${PAGE_TITLES[page]}`;
  }, [page]);

  useEffect(() => {
    saveCampaigns(campaigns);
  }, [campaigns]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const navigate = useCallback((next: PageKey) => {
    setPage(next);
    setSearch('');
    setDetailCampaignId(null);
  }, []);

  const detailCampaign = useMemo(
    () => campaigns.find((campaign) => campaign.id === detailCampaignId) ?? null,
    [campaigns, detailCampaignId],
  );

  const pendingDeleteCampaign = useMemo(
    () => campaigns.find((campaign) => campaign.id === pendingDeleteCampaignId) ?? null,
    [campaigns, pendingDeleteCampaignId],
  );

  const handleSetStatus = useCallback(
    (id: string, status: CampaignStatus) => {
      setCampaigns((current) =>
        current.map((campaign) => {
          if (campaign.id !== id) return campaign;
          const label = status === 'Paused' ? 'Campaign paused' : status === 'Running' ? 'Campaign resumed' : `Status set to ${status}`;
          return {
            ...campaign,
            status,
            activity: [
              { id: `act-${Date.now()}`, label, detail: 'Changed from the campaigns list', at: new Date().toISOString() },
              ...campaign.activity,
            ].slice(0, 8),
          };
        }),
      );
      const campaign = campaigns.find((c) => c.id === id);
      push(
        status === 'Paused' ? 'info' : 'success',
        status === 'Paused' ? 'Campaign paused' : 'Campaign updated',
        `“${campaign?.name ?? 'Campaign'}” is now ${status.toLowerCase()}.`,
      );
    },
    [campaigns, push],
  );

  const handleDeleteCampaign = useCallback(
    (id: string) => {
      setCampaigns((current) => current.filter((campaign) => campaign.id !== id));
      setDetailCampaignId(null);
      push('info', 'Campaign deleted', 'The campaign and its activity were removed.');
    },
    [push],
  );

  const handleCreateCampaign = useCallback(() => {
    setCreateOpen(true);
  }, []);

  const handleConfirmCreate = useCallback(() => {
    const name = newCampaignName.trim() || 'Untitled campaign';
    const campaign = makeCampaign(name);
    setCampaigns((current) => [campaign, ...current]);
    setCreateOpen(false);
    setNewCampaignName('');
    push('success', 'Campaign created', `“${name}” is ready — design its workflow next.`);
    setPage('builder');
  }, [newCampaignName, push]);

 const handleOpenBuilderForCampaign = useCallback(
  () => {
    push('info', 'Opening builder', 'The shared workflow draft opens in the builder.');
    setPage('builder');
  },
  [push],
);
  const commonProps = {
    onNavigate: navigate,
    notificationCount: campaigns.filter((c) => c.status === 'Running').length,
    onNotifications: () => push('info', 'Notifications', 'All campaigns are running smoothly in simulation mode.'),
  } as const;

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 antialiased">
      <Sidebar
        page={page}
        onNavigate={navigate}
        profileName={settings.profile.name}
        profileRole={settings.profile.role}
        animations={settings.general.pageAnimations}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          page={page}
          search={search}
          onSearchChange={setSearch}
          {...commonProps}
        />

        {page === 'builder' ? (
          <BuilderPage push={push as ToastPush} autoSave={settings.general.autoSave} />
        ) : (
          <PageShell animations={settings.general.pageAnimations} pageKey={page}>
            {page === 'dashboard' && (
              <DashboardPage
                campaigns={campaigns}
                onCreateCampaign={handleCreateCampaign}
                onOpenBuilder={() => navigate('builder')}
                onOpenCampaigns={() => navigate('campaigns')}
              />
            )}
            {page === 'campaigns' && (
              <CampaignsPage
                campaigns={campaigns}
                search={search}
                onSearchChange={setSearch}
                onCreateCampaign={handleCreateCampaign}
                onEditCampaign={handleOpenBuilderForCampaign}
                onViewCampaign={setDetailCampaignId}
                onSetStatus={handleSetStatus}
                onDeleteCampaign={setPendingDeleteCampaignId}
              />
            )}
            {page === 'analytics' && <AnalyticsPage campaigns={campaigns} />}
            {page === 'settings' && <SettingsPage settings={settings} onChange={setSettings} />}
          </PageShell>
        )}
      </div>

      <CampaignDetail
        campaign={detailCampaign}
        onClose={() => setDetailCampaignId(null)}
        onEdit={handleOpenBuilderForCampaign}
      />

      <ConfirmDialog
        open={createOpen}
        title="Create a new campaign"
        body="Name your campaign — you will design its outreach workflow next in the builder."
        confirmLabel="Create & open builder"
        onCancel={() => {
          setCreateOpen(false);
          setNewCampaignName('');
        }}
        onConfirm={handleConfirmCreate}
      >
        <input
          type="text"
          value={newCampaignName}
          onChange={(event) => setNewCampaignName(event.target.value)}
          placeholder="e.g. Q1 Founders Outreach"
          className="mt-4 h-9 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
          autoFocus
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={pendingDeleteCampaignId !== null}
        title="Delete this campaign?"
        body={`“${pendingDeleteCampaign?.name ?? 'This campaign'}” and its activity history will be removed. This cannot be undone.`}
        confirmLabel="Delete campaign"
        danger
        onCancel={() => setPendingDeleteCampaignId(null)}
        onConfirm={() => {
          if (pendingDeleteCampaignId) handleDeleteCampaign(pendingDeleteCampaignId);
          setPendingDeleteCampaignId(null);
        }}
      />

      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
