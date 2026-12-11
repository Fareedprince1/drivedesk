import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Moon,
  Sun,
  Menu,
  LogOut,
  Copy,
  Check,
  Bell,
  RefreshCw,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/storage';
import { formatDate } from '../../lib/formatters';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenChangePassword?: () => void;
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/enquiries': 'Enquiries',
  '/candidates': 'Candidates',
  '/appointments': 'Appointments',
  '/instructors': 'Instructors',
  '/vehicles': 'Vehicles',
  '/driving-tests': 'Driving Tests',
  '/renewals': 'Licence Renewals',
  '/payments': 'Payments',
  '/pending-balance': 'Pending Balance',
  '/expenses': 'Expenses',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export const Header: React.FC<HeaderProps> = ({
  onToggleMobileMenu,
  onOpenSearch,
  onOpenChangePassword,
}) => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [copiedAdminEmail, setCopiedAdminEmail] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');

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

  const pageName =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/candidates/') ? 'Candidate Details' : 'Workspace');

  const todayFormatted = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[#d5e1f0] dark:border-slate-800 px-4 sm:px-8 py-[12px] transition-colors">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger + Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-[8px] text-[#071e40] dark:text-slate-300 hover:bg-[#f4f7fc] dark:hover:bg-slate-800 transition"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <span className="text-[13px] font-medium text-[#435878] dark:text-slate-400 truncate">
            Workspace &nbsp;/&nbsp; <span className="text-[#071e40] dark:text-white">{pageName}</span>
          </span>
        </div>

        {/* Center: Search Trigger */}
        <div className="hidden md:block flex-1 max-w-sm">
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3 py-1.5 text-[12px] text-[#435878] dark:text-slate-400 bg-[#f4f7fc] dark:bg-slate-800 hover:bg-[#dde9f8]/60 rounded-[8px] border border-[#d5e1f0] dark:border-slate-700 transition cursor-pointer"
          >
            <div className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-[#042d65] dark:text-teal-300 shrink-0" />
              <span className="truncate">Search candidates, mobile, vehicles...</span>
            </div>
            <kbd className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[#435878] bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-700 rounded">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Right Actions: Sync Pill, Date, Notifications, Theme, Sign out */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenSearch}
            className="md:hidden p-2 rounded-[8px] text-[#435878] hover:bg-[#f4f7fc]"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#dde9f8] dark:bg-slate-800 text-[#042d65] dark:text-teal-300 border border-[#c6daf6] dark:border-slate-700 px-2.5 py-1 rounded-[6px] text-[11px] font-semibold">
            <CheckCircle2 className="w-3 h-3" />
            Sync complete
          </span>

          <span className="hidden xl:inline text-[12px] font-medium text-[#435878] dark:text-slate-400">
            {todayFormatted}
          </span>

          {isAdmin && user?.email && user.email !== 'kavya@drive.example' && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(user.email);
                setCopiedAdminEmail(true);
                setTimeout(() => setCopiedAdminEmail(false), 2000);
              }}
              title="Copy Admin Email to share with Staff members"
              className="hidden xl:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#042d65] dark:text-teal-300 bg-[#f4f7fc] dark:bg-slate-800 border border-[#d5e1f0] dark:border-slate-700 rounded-[6px] hover:bg-[#dde9f8] dark:hover:bg-slate-700 transition cursor-pointer"
            >
              {copiedAdminEmail ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedAdminEmail ? 'Copied!' : 'Admin Email'}</span>
            </button>
          )}

          {/* Renewal Notifications */}
          {isAdmin && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Renewal notifications"
                className="relative p-2 rounded-[8px] text-[#435878] dark:text-slate-400 hover:text-[#071e40] hover:bg-[#f4f7fc] dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {totalNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#9d3439] text-white text-[10px] font-bold flex items-center justify-center">
                    {totalNotifications > 99 ? '99+' : totalNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-[12px] bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 shadow-xl z-40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#d5e1f0] dark:border-slate-800 flex items-center justify-between bg-[#f4f7fc] dark:bg-slate-800/80">
                      <div className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 text-[#042d65] dark:text-teal-300" />
                        <span className="text-[11px] font-bold text-[#071e40] dark:text-white uppercase tracking-wider">
                          Licence Renewal Alerts
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/renewals');
                        }}
                        className="text-[11px] font-semibold text-[#042d65] dark:text-teal-300 hover:underline cursor-pointer"
                      >
                        View All
                      </button>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-[#d5e1f0] dark:divide-slate-800">
                      {dueRenewals.length === 0 && unknownRenewals.length === 0 ? (
                        <div className="p-6 text-center text-[12px] text-[#435878]">
                          No licence renewals due within 30 days or needing follow-up.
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
                              className="w-full text-left px-4 py-3 hover:bg-[#f4f7fc] dark:hover:bg-slate-800/60 transition flex items-start justify-between gap-3 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="text-[12px] font-semibold text-[#071e40] dark:text-white truncate">
                                  {rc.full_name}
                                </div>
                                <div className="text-[11px] text-[#435878] mt-0.5">
                                  Expiry: {rc.licence_expiry_date ? formatDate(rc.licence_expiry_date) : '—'}
                                </div>
                              </div>
                              <span
                                className={`shrink-0 px-2 py-0.5 rounded-[6px] text-[10px] font-semibold ${
                                  rc.isOverdue
                                    ? 'bg-[#fde9e8] text-[#9d3439]'
                                    : 'bg-[#fff0db] text-[#8a4117]'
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
                              className="w-full text-left px-4 py-3 hover:bg-[#f4f7fc] dark:hover:bg-slate-800/60 transition flex items-start justify-between gap-3 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="text-[12px] font-semibold text-[#071e40] dark:text-white truncate">
                                  {rc.full_name}
                                </div>
                                <div className="text-[11px] text-[#435878] mt-0.5">
                                  Expiry date unknown
                                </div>
                              </div>
                              <span className="shrink-0 px-2 py-0.5 rounded-[6px] text-[10px] font-semibold bg-[#b7cef2] text-[#071e40]">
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

          {/* Change Password (Admin & Staff) */}
          {onOpenChangePassword && (
            <button
              type="button"
              onClick={onOpenChangePassword}
              title="Change Password"
              aria-label="Change password"
              className="p-2 rounded-[8px] text-[#435878] dark:text-slate-400 hover:text-[#042d65] dark:hover:text-teal-300 hover:bg-[#f4f7fc] dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
            </button>
          )}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-[8px] text-[#435878] dark:text-slate-400 hover:text-[#071e40] hover:bg-[#f4f7fc] dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={() => logout()}
            title="Sign Out"
            className="p-2 rounded-[8px] text-[#435878] hover:text-[#9d3439] hover:bg-[#fde9e8] dark:hover:bg-rose-950/40 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
