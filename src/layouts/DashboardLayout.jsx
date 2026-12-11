import {
  BarChart3,
  Bell,
  Bookmark,
  Bot,
  Briefcase,
  CalendarClock,
  CheckSquare,
  FileText,
  Kanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Scale,
  Settings,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { DbStatusNotice, ToastBanner } from '../components/common/UI.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/profile', label: 'My Profile', icon: User },
  { to: '/dashboard/skills', label: 'My Skills', icon: Wrench },
  { to: '/dashboard/jobs', label: 'Discover Jobs', icon: Briefcase },
  { to: '/dashboard/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
  { to: '/dashboard/analyzer', label: 'Job Analyzer', icon: Scale },
  { to: '/dashboard/applications', label: 'My Applications', icon: Kanban },
  { to: '/dashboard/resumes', label: 'Resume Manager', icon: FileText },
  { to: '/dashboard/ai-assistant', label: 'AI Career Assistant', icon: Bot },
  { to: '/dashboard/follow-ups', label: 'Follow-ups', icon: CheckSquare },
  { to: '/dashboard/interviews', label: 'Interviews', icon: CalendarClock },
  { to: '/dashboard/analytics', label: 'Career Analytics', icon: BarChart3 },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, uiPreviewMode, logout, dbStatus, toast, dismissToast } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  const currentItem =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) || NAV_ITEMS[0];

  useEffect(() => {
    if (uiPreviewMode) {
      setUnreadCount(0);
      return undefined;
    }
    let active = true;
    async function loadUnread() {
      try {
        const res = await api.get('/notifications');
        if (active) setUnreadCount(Number(res.data?.data?.unreadCount ?? 0));
      } catch {
        // Ignore if DB not connected yet
      }
    }
    loadUnread();
    return () => {
      active = false;
    };
  }, [location.pathname, uiPreviewMode]);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-[#E8E8E5] px-5 py-4">
        <span className="font-display text-lg font-bold tracking-tight text-[#17243A]">
          CareerPilot
        </span>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-[#17243A]/70 hover:bg-[#F8F7F4] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#17243A] text-white'
                    : 'text-[#17243A]/75 hover:bg-[#F8F7F4] hover:text-[#17243A]'
                }`
              }
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.to === '/dashboard/notifications' && unreadCount > 0 && (
                <span className="font-mono text-xs tabular-nums">{unreadCount}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#E8E8E5] p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#C65C5C] transition-colors hover:bg-[#C65C5C]/10"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>{uiPreviewMode ? 'Exit UI Preview' : 'Logout'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8F7F4] text-[#17243A]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E8E8E5] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#17243A]/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 border-r border-[#E8E8E5] bg-white">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E8E8E5] bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg border border-[#E8E8E5] p-2 text-[#17243A] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden text-[#17243A]/55 sm:inline">CareerPilot</span>
              <span className="hidden text-[#17243A]/40 sm:inline">/</span>
              <span className="truncate font-display font-semibold text-[#17243A]">
                {currentItem.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/dashboard/notifications')}
              aria-label="View notifications"
              className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 text-xs font-medium text-[#17243A] hover:bg-[#E8E8E5]/50 whitespace-nowrap shrink-0"
            >
              <Bell className="h-4 w-4" />
              <span className="font-mono tabular-nums">{unreadCount}</span>
            </button>
            <span className="hidden text-sm font-medium text-[#17243A]/80 sm:inline truncate max-w-[180px]">
              {user?.full_name || user?.email}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl space-y-6">
            <DbStatusNotice dbStatus={dbStatus} compact />
            {uiPreviewMode && (
              <div className="rounded-xl border border-[#E8E8E5] bg-white px-4 py-3 text-xs text-[#17243A]/80">
                <strong className="text-[#17243A]">Frontend UI Preview Mode:</strong> Exploring
                dashboard screens without database credentials. Displayed metrics are empty states;
                no fake records are saved permanently.
              </div>
            )}
            <Outlet />
          </div>
        </main>
      </div>

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
