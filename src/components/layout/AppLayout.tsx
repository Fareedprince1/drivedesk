import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { MobileDrawer } from './MobileDrawer';
import { GlobalSearchModal } from '../common/GlobalSearchModal';
import { ChangePasswordModal } from '../common/ChangePasswordModal';
import { Plus, UserPlus, CalendarPlus, CreditCard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AppLayout: React.FC = () => {
  const { isAdmin } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f4f7fc] dark:bg-slate-950 text-[#071e40] dark:text-slate-100 flex flex-col antialiased">
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-20 lg:pb-8">
          <Header
            onToggleMobileMenu={() => setMobileDrawerOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenChangePassword={() => setChangePasswordOpen(true)}
          />

          <main className="dd-portal flex-1 p-4 sm:p-6 lg:p-8 max-w-[1360px] mx-auto w-full">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile Drawer */}
      <MobileDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        onOpenChangePassword={() => setChangePasswordOpen(true)}
      />

      {/* Mobile Bottom Navigation */}
      <MobileNav onOpenDrawer={() => setMobileDrawerOpen(true)} />

      {/* Global Search Dialog (Ctrl+K) */}
      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
      />

      {/* Account Password Modal (Admin & Staff) */}
      <ChangePasswordModal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />

      {/* Floating Action Button (FAB) */}
      <div className="fixed bottom-20 lg:bottom-6 right-5 z-30">
        {fabOpen && (
          <div className="flex flex-col gap-2 mb-3 items-end animate-fade-in">
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                navigate('/candidates?action=add');
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 text-[#071e40] dark:text-slate-200 rounded-[10px] shadow-lg border border-[#d5e1f0] dark:border-slate-800 text-[12px] font-semibold hover:bg-[#dde9f8] transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-[#042d65]" />
              <span>Add Candidate</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                navigate('/appointments?action=book');
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 text-[#071e40] dark:text-slate-200 rounded-[10px] shadow-lg border border-[#d5e1f0] dark:border-slate-800 text-[12px] font-semibold hover:bg-[#dde9f8] transition cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4 text-[#042d65]" />
              <span>Book Appointment</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setFabOpen(false);
                  navigate('/payments?action=record');
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 text-[#071e40] dark:text-slate-200 rounded-[10px] shadow-lg border border-[#d5e1f0] dark:border-slate-800 text-[12px] font-semibold hover:bg-[#dde9f8] transition cursor-pointer"
              >
                <CreditCard className="w-4 h-4 text-[#042d65]" />
                <span>Record Payment</span>
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setFabOpen(!fabOpen)}
          className={`w-13 h-13 p-3.5 rounded-full flex items-center justify-center text-white shadow-lg transition-all cursor-pointer ${
            fabOpen
              ? 'bg-[#071e40] rotate-45'
              : 'bg-[#042d65] hover:bg-[#032350]'
          }`}
          aria-label="Quick Actions"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
