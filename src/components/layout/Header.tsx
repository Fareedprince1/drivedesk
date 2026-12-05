import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Moon,
  Sun,
  ShieldCheck,
  ShieldAlert,
  Menu,
  LogOut,
  Copy,
  Check,
  Bell,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/storage';
import { formatDate } from '../../lib/formatters';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
  onOpenSearch?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu, onOpenSearch }) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [copiedAdminEmail, setCopiedAdminEmail] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    const refresh = () => setRefreshTick((t) => t + 1);
    window.addEventListener('storage', refresh);
    window.addEventListener('drivedesk_sync_complete', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('drivedesk_sync_complete', refresh);
    };
  }, []);

  void refreshTick;
  const dueRenewals = isAdmin ? db.getDueRenewalCases() : [];
  const unknownRenewals = isAdmin ? db.getUnknownExpiryRenewalCases() : [];
  const totalNotifications = dueRenewals.length + unknownRenewals.length;

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <header className="sticky top-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 transition-colors">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Center: Global Search Bar */}
        <div className="flex-1 max-w-md">
          <button
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3.5 py-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 transition group cursor-pointer"
          >
            <div className="flex items-center gap-2 truncate">
              <Search className="w-4 h-4 text-slate-400 group-hover:text-teal-600 transition-colors" />
              <span className="truncate">Search candidates, mobile, receipts, vehicles...</span>
            </div>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-semibold text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded shadow-2xs">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Right Actions: Dark Mode, Real User Profile & Logout */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Role & School Badge */}
          <div className="hidden sm:flex items-center gap-1.5">
            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${
              isAdmin
                ? 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800'
                : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
            }`}>
              {isAdmin ? (
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              )}
              <span>{isAdmin ? 'ADMIN' : 'STAFF'}</span>
            </div>

            {isAdmin && user?.email && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(user.email);
                  setCopiedAdminEmail(true);
                  setTimeout(() => setCopiedAdminEmail(false), 2000);
                }}
                title="Copy Admin Email to share with Staff members"
                className="hidden lg:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 rounded-lg hover:bg-teal-100 transition cursor-pointer"
              >
                {copiedAdminEmail ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>Email Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-teal-600" />
                    <span>Copy Admin Email for Staff</span>
                  </>
                )}
              </button>
            )}

            {!isAdmin && user?.adminEmail && (
              <div
                title={`Linked to Admin: ${user.adminEmail}`}
                className="hidden lg:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg"
              >
                <span>Linked to:</span>
                <span className="font-bold truncate max-w-[120px]">{user.adminEmail}</span>
              </div>
            )}
          </div>

          {/* In-Portal Renewal Notifications (Admin Only) */}
          {isAdmin && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Renewal notifications"
                className="relative p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {totalNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs">
                    {totalNotifications > 99 ? '99+' : totalNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 text-teal-600" />
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                          Licence Renewal Alerts
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/renewals');
                        }}
                        className="text-[11px] font-bold text-teal-600 hover:underline cursor-pointer"
                      >
                        View All
                      </button>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {dueRenewals.length === 0 && unknownRenewals.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">
                          No licence renewals due within 30 days or needing date follow-up.
                        </div>
                      ) : (
                        <>
                          {dueRenewals.map((rc) => (
                            <button
                              key={rc.id}
                              type="button"
                              onClick={() => {
                                setNotifOpen(false);
                                navigate(`/renewals?caseId=${rc.id}`);
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition flex items-start justify-between gap-3 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {rc.full_name}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  Expiry: {rc.licence_expiry_date ? formatDate(rc.licence_expiry_date) : '—'} • {rc.follow_up_status.replace('_', ' ')}
                                </div>
                              </div>
                              <span
                                className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                  rc.isOverdue
                                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                                }`}
                              >
                                {rc.isOverdue
                                  ? `${Math.abs(rc.daysRemaining)}d overdue`
                                  : rc.daysRemaining === 0
                                    ? 'Due today'
                                    : `${rc.daysRemaining}d left`}
                              </span>
                            </button>
                          ))}
                          {unknownRenewals.map((rc) => (
                            <button
                              key={rc.id}
                              type="button"
                              onClick={() => {
                                setNotifOpen(false);
                                navigate(`/renewals?caseId=${rc.id}`);
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition flex items-start justify-between gap-3 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {rc.full_name}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  Expiry date unknown • Follow-up needed
                                </div>
                              </div>
                              <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                Unknown Date
                              </span>
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Real User Profile Menu & Logout */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="hidden md:block text-right">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[140px]">
                {user?.name || user?.email?.split('@')[0] || 'User'}
              </div>
              <div className="text-[10px] text-slate-400 truncate max-w-[140px]">
                {user?.email}
              </div>
            </div>
            <button
              onClick={() => logout()}
              title="Sign Out"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
