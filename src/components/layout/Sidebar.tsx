import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  CreditCard,
  AlertCircle,
  GraduationCap,
  Car,
  FileCheck2,
  TrendingDown,
  BarChart3,
  Settings,
  Globe,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/storage';
import { BrandLockup } from '../common/BrandLockup';

export const Sidebar: React.FC = () => {
  const { user, role, isAdmin } = useAuth();
  const [newEnquiryCount, setNewEnquiryCount] = React.useState(() => db.getEnquiries('new').length);
  const [dueRenewalCount, setDueRenewalCount] = React.useState(() => db.getDueRenewalCases().length);

  React.useEffect(() => {
    const updateCount = () => {
      setNewEnquiryCount(db.getEnquiries('new').length);
      setDueRenewalCount(db.getDueRenewalCases().length);
    };
    window.addEventListener('storage', updateCount);
    window.addEventListener('drivedesk_sync_complete', updateCount);
    return () => {
      window.removeEventListener('storage', updateCount);
      window.removeEventListener('drivedesk_sync_complete', updateCount);
    };
  }, []);

  const workspaceItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      to: '/enquiries',
      label: 'Enquiries',
      icon: MessageSquare,
      badge: newEnquiryCount > 0 ? newEnquiryCount : undefined,
    },
    { to: '/candidates', label: 'Candidates', icon: Users },
    { to: '/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/instructors', label: 'Instructors', icon: GraduationCap },
    { to: '/vehicles', label: 'Vehicles', icon: Car },
    { to: '/driving-tests', label: 'Driving Tests', icon: FileCheck2 },
    {
      to: '/renewals',
      label: 'Renewals',
      icon: RefreshCw,
      badge: isAdmin && dueRenewalCount > 0 ? dueRenewalCount : undefined,
    },
  ];

  const adminItems = isAdmin
    ? [
        { to: '/payments', label: 'Payments', icon: CreditCard },
        { to: '/pending-balance', label: 'Pending Balance', icon: AlertCircle },
        { to: '/expenses', label: 'Expenses', icon: TrendingDown },
        { to: '/reports', label: 'Reports', icon: BarChart3 },
        { to: '/settings', label: 'Settings', icon: Settings },
      ]
    : [];

  const renderNavItem = (item: {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === '/'}
        className={({ isActive }) =>
          `flex items-center gap-[10px] h-[38px] px-[10px] rounded-[8px] text-[13px] transition-colors ${
            isActive
              ? 'bg-[#9adfda] text-[#14383b] font-semibold dark:bg-teal-900/70 dark:text-white'
              : 'text-[#14383b] font-medium hover:bg-[#c3ece9] dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`
        }
      >
        <Icon className="w-[17px] h-[17px] shrink-0 text-[#11656b] dark:text-teal-300" />
        <span className="truncate">{item.label}</span>
        {item.badge !== undefined && (
          <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-[6px] bg-[#11656b] text-white">
            {item.badge}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <aside className="hidden lg:flex flex-col w-[236px] bg-[#d4f3f1] dark:bg-slate-900 border-r border-[#bde7e4] dark:border-slate-800 shrink-0 h-screen sticky top-0 z-30 select-none px-4 pt-6 pb-4 gap-4">
      {/* DriveDesk Brand Header (node 13:463) */}
      <div className="px-2 flex flex-col gap-1.5">
        <BrandLockup compact />
        <p className="text-[23px] font-bold leading-[1.32] text-[#14383b] dark:text-white mt-1">
          DriveDesk
        </p>
        <p className="text-[11px] font-bold leading-[1.32] text-[#11656b] dark:text-teal-300 uppercase tracking-wide">
          PRIVATE WORKSPACE
        </p>
      </div>

      {/* Role Navigation */}
      <nav className="flex-1 overflow-y-auto flex flex-col gap-[3px] pr-0.5">
        <div className="px-2 py-1.5">
          <span className="text-[11px] font-bold text-[#11656b] dark:text-teal-300 uppercase tracking-wider">
            WORKSPACE
          </span>
        </div>
        {workspaceItems.map(renderNavItem)}

        {adminItems.length > 0 && (
          <>
            <div className="px-2 py-1.5 mt-2">
              <span className="text-[11px] font-bold text-[#11656b] dark:text-teal-300 uppercase tracking-wider">
                ADMIN ONLY
              </span>
            </div>
            {adminItems.map(renderNavItem)}
          </>
        )}

        <div className="mt-2 pt-2 border-t border-[#bde7e4] dark:border-slate-800">
          {renderNavItem({ to: '/landing', label: 'Public Website', icon: Globe })}
        </div>
      </nav>

      {/* Signed-in Profile Card (node 13:524) */}
      <div className="bg-white dark:bg-slate-800 border border-[#d6e7e6] dark:border-slate-700 rounded-[12px] p-3 flex flex-col gap-0.5">
        <p className="text-[13px] font-semibold text-[#14383b] dark:text-white truncate">
          {user?.name || user?.email?.split('@')[0] || 'Kavya Rao'}
        </p>
        <p className="text-[11px] text-[#48686b] dark:text-slate-400 truncate">
          {role === 'admin' ? 'Admin access' : 'Staff access'} · Ballari
        </p>
      </div>
    </aside>
  );
};
