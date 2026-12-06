import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  CreditCard,
  FileCheck2,
  Menu,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface MobileNavProps {
  onOpenDrawer: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ onOpenDrawer }) => {
  const { isAdmin } = useAuth();

  const primaryItems = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/candidates', label: 'Candidates', icon: Users },
    { to: '/appointments', label: 'Schedule', icon: CalendarDays },
    ...(isAdmin
      ? [{ to: '/payments', label: 'Payments', icon: CreditCard }]
      : [{ to: '/driving-tests', label: 'Tests', icon: FileCheck2 }]),
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-[#d6e7e6] dark:border-slate-800 pb-safe">
      <div className="flex items-center justify-around px-2 py-2">
        {primaryItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-3 rounded-[8px] transition-all ${
                  isActive
                    ? 'text-[#11656b] bg-[#d4f3f1] font-semibold dark:text-teal-300 dark:bg-teal-950/60'
                    : 'text-[#48686b] dark:text-slate-400 hover:text-[#14383b]'
                }`
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={onOpenDrawer}
          className="flex flex-col items-center justify-center py-1 px-3 rounded-[8px] text-[#48686b] dark:text-slate-400 hover:text-[#14383b]"
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">More</span>
        </button>
      </div>
    </div>
  );
};
