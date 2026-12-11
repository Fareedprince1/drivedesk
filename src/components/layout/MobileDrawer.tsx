import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  X,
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
  LogOut,
  Globe,
  MessageSquare,
  RefreshCw,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLockup } from '../common/BrandLockup';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenChangePassword?: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  isOpen,
  onClose,
  onOpenChangePassword,
}) => {
  const { role, isAdmin, user, logout } = useAuth();

  if (!isOpen) return null;

  const allItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/enquiries', label: 'Enquiries', icon: MessageSquare },
    { to: '/renewals', label: 'Renewals', icon: RefreshCw },
    { to: '/candidates', label: 'Candidates', icon: Users },
    { to: '/appointments', label: 'Appointments', icon: CalendarDays },
    { to: '/instructors', label: 'Instructors', icon: GraduationCap },
    { to: '/vehicles', label: 'Vehicles', icon: Car },
    { to: '/driving-tests', label: 'Driving Tests', icon: FileCheck2 },
    ...(isAdmin
      ? [
          { to: '/payments', label: 'Payments', icon: CreditCard },
          { to: '/pending-balance', label: 'Pending Balance', icon: AlertCircle },
          { to: '/expenses', label: 'Expenses', icon: TrendingDown },
          { to: '/reports', label: 'Reports', icon: BarChart3 },
          { to: '/settings', label: 'Settings', icon: Settings },
        ]
      : []),
    { to: '/landing', label: 'Public Website', icon: Globe },
  ];

  return (
    <div className="fixed inset-0 z-50 lg:hidden animate-fade-in">
      <div className="fixed inset-0 bg-[#071e40]/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed inset-y-0 left-0 w-4/5 max-w-xs bg-[#dde9f8] dark:bg-slate-900 border-r border-[#c6daf6] dark:border-slate-800 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-[#c6daf6] dark:border-slate-800">
          <BrandLockup compact />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[8px] text-[#071e40] dark:text-slate-200 hover:bg-[#d0e1f8] dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {allItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium text-[13px] transition-all ${
                    isActive
                      ? 'bg-[#b7cef2] dark:bg-slate-800 text-[#071e40] dark:text-white font-semibold'
                      : 'text-[#071e40] dark:text-slate-300 hover:bg-[#d0e1f8] dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-[#042d65] dark:text-teal-300" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#c6daf6] dark:border-slate-800 space-y-3">
          <div className="bg-white dark:bg-slate-800 border border-[#d5e1f0] dark:border-slate-700 rounded-[12px] p-3">
            <p className="text-[13px] font-semibold text-[#071e40] dark:text-white truncate">
              {user?.name || user?.email || 'Kavya Rao'}
            </p>
            <p className="text-[11px] text-[#435878] dark:text-slate-400 truncate">
              {role === 'admin' ? 'Admin access' : 'Staff access'} · Ballari
            </p>
          </div>
          {onOpenChangePassword && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenChangePassword();
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[12px] font-semibold text-[#042d65] dark:text-teal-300 bg-white dark:bg-slate-800 hover:bg-[#f4f7fc] dark:hover:bg-slate-700 rounded-[8px] border border-[#d5e1f0] dark:border-slate-700 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>Change Password</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              logout();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[12px] font-semibold text-[#9d3439] bg-white dark:bg-slate-800 hover:bg-[#fde9e8] dark:hover:bg-rose-950/40 rounded-[8px] border border-[#d5e1f0] dark:border-slate-700 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
