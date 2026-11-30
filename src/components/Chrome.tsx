import type { ReactNode } from 'react';
import {
  BarChart3,
  Bell,
  ChevronDown,
  LayoutDashboard,
  Megaphone,
  Search,
  Settings,
  User,
  Workflow as WorkflowIcon,
} from 'lucide-react';
import type { PageKey } from '@/types';

export const PAGE_META: Record<PageKey, { title: string; breadcrumb: string[] }> = {
  dashboard: { title: 'Dashboard', breadcrumb: ['Workspace', 'Overview'] },
  campaigns: { title: 'Campaigns', breadcrumb: ['Workspace', 'Campaigns'] },
  builder: { title: 'Campaign Builder', breadcrumb: ['Workspace', 'Campaigns', 'Builder'] },
  analytics: { title: 'Analytics', breadcrumb: ['Workspace', 'Insights'] },
  settings: { title: 'Settings', breadcrumb: ['Workspace', 'Preferences'] },
};

const NAV_ITEMS: { key: PageKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'campaigns', label: 'Campaigns', icon: Megaphone },
  { key: 'builder', label: 'Workflow Builder', icon: WorkflowIcon },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  page: PageKey;
  onNavigate: (page: PageKey) => void;
  profileName: string;
  profileRole: string;
  animations: boolean;
}

export function Sidebar({ page, onNavigate, profileName, profileRole }: SidebarProps) {
  const initials = profileName
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="flex h-16 items-center gap-2.5 border-b border-gray-100 px-5 text-left"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 14l4-8 4 10 4-6 4 4" />
          </svg>
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold tracking-tight text-gray-900">Ampliflow</p>
          <p className="text-[10px] font-medium text-gray-400">Campaign Builder</p>
        </div>
      </button>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = page === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              aria-current={active ? 'page' : undefined}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon className={`h-4 w-4 ${active ? 'text-blue-600' : 'text-gray-400'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-gray-100 p-3">
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-gray-50"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-blue-500 text-xs font-bold text-white">
            {initials || 'SR'}
          </div>
          <div className="min-w-0 flex-1 text-left">
            <p className="truncate text-sm font-semibold text-gray-900">{profileName}</p>
            <p className="truncate text-xs text-gray-400">{profileRole}</p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 rotate-[-90deg] text-gray-400" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
        >
          <User className="h-3.5 w-3.5 text-gray-400" /> Profile & preferences
        </button>
      </div>
    </aside>
  );
}

interface HeaderProps {
  page: PageKey;
  search: string;
  onSearchChange: (value: string) => void;
  onNavigate: (page: PageKey) => void;
  onSaveDraft?: () => void;
  onLaunch?: () => void;
  notificationCount?: number;
  onNotifications?: () => void;
}

export function Header({
  page,
  search,
  onSearchChange,
  onNavigate,
  onSaveDraft,
  onLaunch,
  notificationCount = 0,
  onNotifications,
}: HeaderProps) {
  const meta = PAGE_META[page];
  const isBuilder = page === 'builder';

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-4 md:px-6">
      <div className="hidden min-w-0 lg:block">
        <div className="flex items-center gap-1.5 text-sm">
          {meta.breadcrumb.map((crumb, index) => {
            const last = index === meta.breadcrumb.length - 1;
            const target: PageKey = index === 0 ? 'dashboard' : meta.breadcrumb[index - 1] === 'Campaigns' ? 'campaigns' : page;
            return (
              <span key={`${crumb}-${index}`} className="flex items-center gap-1.5">
                {index > 0 && <span className="text-gray-300">/</span>}
                {last ? (
                  <span className="font-semibold text-gray-900">{crumb}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate(target)}
                    className="text-gray-400 transition-colors hover:text-gray-600"
                  >
                    {crumb}
                  </button>
                )}
              </span>
            );
          })}
        </div>
        <h1 className="truncate text-lg font-bold tracking-tight text-gray-900">{meta.title}</h1>
      </div>
      <h1 className="truncate text-base font-bold tracking-tight text-gray-900 lg:hidden">{meta.title}</h1>

      <div className="ml-auto flex items-center gap-2 md:gap-3">
        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={isBuilder ? 'Search steps, settings…' : 'Search campaigns…'}
            className="h-9 w-44 rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:w-56 focus:border-blue-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 lg:w-56 lg:focus:w-64"
          />
        </div>
        <button
          type="button"
          onClick={onNotifications}
          className="relative rounded-lg border border-gray-200 bg-white p-2 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {notificationCount > 0 && (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
          )}
        </button>
        {isBuilder && (
          <>
            <button
              type="button"
              onClick={onSaveDraft}
              className="hidden h-9 items-center rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-semibold text-gray-700 shadow-sm transition-colors hover:bg-gray-50 sm:flex"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={onLaunch}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition-all hover:shadow-md hover:shadow-blue-300 active:scale-[0.98]"
            >
              Launch Campaign
            </button>
          </>
        )}
      </div>
    </header>
  );
}

interface PageShellProps {
  animations: boolean;
  pageKey: PageKey;
  children: ReactNode;
}

export function PageShell({ animations, pageKey, children }: PageShellProps) {
  return (
    <div
      key={pageKey}
      className={`min-h-0 flex-1 overflow-y-auto ${
        animations ? 'animate-page-in' : ''
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">{children}</div>
    </div>
  );
}
