import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Building2,
  Calendar,
  ClipboardCheck,
  Compass,
  FileBarChart2,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Shield,
  Target,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OfficialLogo } from '@/components/OfficialLogo';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useAuth } from '@/context/AuthContext';
import { useAppData } from '@/context/DataContext';
import type { AppRole } from '@/types/domain';
import { cn } from '@/lib/utils';

interface NavEntry {
  label: string;
  to: string;
  icon: React.ReactNode;
}

function getNavForRole(role: AppRole): NavEntry[] {
  const iconCls = 'h-4 w-4 shrink-0';
  switch (role) {
    case 'super_admin':
      return [
        { label: 'Overview', to: '/portal/super-admin', icon: <LayoutDashboard className={iconCls} /> },
        { label: 'Website Editor', to: '/portal/super-admin/editor', icon: <ClipboardCheck className={iconCls} /> },
        { label: 'Users & Roles', to: '/portal/super-admin/users', icon: <Users className={iconCls} /> },
        { label: 'Branches & Zones', to: '/portal/super-admin#branches', icon: <Building2 className={iconCls} /> },
        { label: 'Approvals', to: '/portal/super-admin#approvals', icon: <UserCheck className={iconCls} /> },
        { label: 'Analytics', to: '/portal/super-admin#analytics', icon: <FileBarChart2 className={iconCls} /> },
        { label: 'Audit Logs', to: '/portal/super-admin#audit', icon: <Shield className={iconCls} /> },
      ];
    case 'admin':
      return [
        { label: 'Branch Dashboard', to: '/portal/admin', icon: <LayoutDashboard className={iconCls} /> },
        { label: 'Approvals', to: '/portal/admin#approvals', icon: <UserCheck className={iconCls} /> },
        { label: 'Events & Programmes', to: '/portal/admin#events', icon: <Calendar className={iconCls} /> },
        { label: 'Reports', to: '/portal/admin#reports', icon: <FileBarChart2 className={iconCls} /> },
      ];
    case 'professor':
      return [
        { label: 'Professor Dashboard', to: '/portal/professor', icon: <LayoutDashboard className={iconCls} /> },
        { label: 'Assigned Students', to: '/portal/professor#students', icon: <Users className={iconCls} /> },
        { label: 'Recommendations', to: '/portal/professor#recs', icon: <BookOpen className={iconCls} /> },
      ];
    case 'mentor':
      return [
        { label: 'Mentor Dashboard', to: '/portal/mentor', icon: <LayoutDashboard className={iconCls} /> },
        { label: 'Appointments', to: '/portal/mentor#appointments', icon: <Calendar className={iconCls} /> },
        { label: 'Confidential Notes', to: '/portal/mentor#notes', icon: <Lock className={iconCls} /> },
        { label: 'Action Plans', to: '/portal/mentor#plans', icon: <Target className={iconCls} /> },
      ];
    case 'parent':
      return [
        { label: 'Parent Dashboard', to: '/portal/parent', icon: <LayoutDashboard className={iconCls} /> },
        { label: 'Consent & Access', to: '/portal/parent#consent', icon: <Shield className={iconCls} /> },
        { label: 'Appointments', to: '/portal/parent#appointments', icon: <Calendar className={iconCls} /> },
      ];
    case 'student':
    default:
      return [
        { label: 'Dashboard', to: '/portal/student', icon: <LayoutDashboard className={iconCls} /> },
        { label: 'Career Assessment', to: '/portal/student/assessment', icon: <ClipboardCheck className={iconCls} /> },
        { label: 'Career Explorer', to: '/career-explorer', icon: <Compass className={iconCls} /> },
        { label: 'Appointments', to: '/portal/student#appointments', icon: <Calendar className={iconCls} /> },
        { label: 'Action Plan', to: '/portal/student#action-plan', icon: <Target className={iconCls} /> },
        { label: 'Resources', to: '/resources', icon: <BookOpen className={iconCls} /> },
      ];
  }
}

export const DashboardLayout: React.FC = () => {
  const { user, logout, isDemoMode } = useAuth();
  const { notifications, markNotificationRead } = useAppData();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, location.hash]);
  const [notifOpen, setNotifOpen] = useState(false);

  if (!user) return null;

  const navItems = getNavForRole(user.role);
  const myNotifications = notifications.filter(
    (n) => n.userId === user.id || n.roleTarget === user.role || n.roleTarget === 'all'
  );
  const unreadCount = myNotifications.filter((n) => !n.isRead).length;

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 start-0 z-50 flex w-64 flex-col bg-emeraldBrand-dark text-white transition-transform lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <Link to="/">
            <OfficialLogo variant="light" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-white/10 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-goldBrand-light">
            {t(`roles.${user.role}`)}
          </p>
          <p className="mt-0.5 truncate text-sm font-bold">{user.fullName}</p>
          <p className="truncate text-[11px] text-white/70">{user.branchName}</p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => {
                const [basePath, hash] = item.to.split('#');
                const active = hash
                  ? location.pathname === basePath && location.hash === `#${hash}`
                  : isActive && !location.hash;
                return cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-emeraldBrand text-white shadow-sm'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                );
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="space-y-1 border-t border-white/10 p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            {t('common.logout')}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-sm font-bold text-slate-900 sm:text-base">
                {t(`roles.${user.role}`)} Portal
              </h1>
              {isDemoMode && (
                <p className="text-[11px] font-medium text-goldBrand-dark">
                  Local Demo Mode — Supabase credentials not configured
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher variant="dark" />
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -end-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute end-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-medium text-emeraldBrand hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 space-y-2 overflow-y-auto">
                    {myNotifications.length === 0 ? (
                      <p className="p-3 text-center text-xs text-slate-500">No notifications yet.</p>
                    ) : (
                      myNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={cn(
                            'w-full rounded-xl border p-2.5 text-start text-xs transition',
                            n.isRead
                              ? 'border-slate-100 bg-slate-50 text-slate-600'
                              : 'border-emeraldBrand-200 bg-emeraldBrand-50 text-slate-900'
                          )}
                        >
                          <p className="font-bold">{n.title}</p>
                          <p className="mt-0.5 text-[11px] opacity-85">{n.body}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 pb-28 sm:p-6 sm:pb-10 lg:pb-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>

        {/* Mobile Bottom Navigation Bar for Students (Home, Explore, Goals, Profile) */}
        {user.role === 'student' && (
          <nav
            aria-label="Student mobile navigation"
            className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white/95 px-2 py-1.5 backdrop-blur lg:hidden no-print"
          >
            {[
              { to: '/portal/student', label: 'Home', icon: <Home className="h-4 w-4" /> },
              { to: '/career-explorer', label: 'Explore', icon: <Compass className="h-4 w-4" /> },
              { to: '/portal/student#action-plan', label: 'Goals', icon: <Target className="h-4 w-4" /> },
              { to: '/portal/student/assessment', label: 'Profile', icon: <User className="h-4 w-4" /> },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold text-slate-700 hover:bg-emeraldBrand-50 hover:text-emeraldBrand"
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
};
