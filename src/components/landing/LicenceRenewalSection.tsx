import React from 'react';
import { FileCheck2, ShieldCheck, CalendarCheck, ArrowRight, CheckCircle2 } from 'lucide-react';

interface LicenceRenewalSectionProps {
  onEnquireRenewal: () => void;
}

export const LicenceRenewalSection: React.FC<LicenceRenewalSectionProps> = ({ onEnquireRenewal }) => {
  const handleClick = () => {
    onEnquireRenewal();
    const contactEl = document.querySelector('#contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="licence-renewal"
      className="py-16 md:py-20 bg-slate-900 border-y border-slate-800/80 text-white relative scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-slate-800/95 via-slate-900 to-blue-950/70 border border-blue-700/40 p-7 sm:p-10 lg:p-12 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/60 border border-blue-700/60 text-blue-300 text-xs font-semibold uppercase tracking-wider">
              <FileCheck2 className="w-3.5 h-3.5 text-amber-400" />
              <span>RTO Documentation & Licensing</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              Licence Renewal Assistance
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Is your Driving Licence expiring soon or already expired? Let our RTO coordinators handle your Form 1A medical verification, Sarathi online application, and document submission without needing any driving training package.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200 bg-slate-900/70 px-3.5 py-2.5 rounded-xl border border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>No training package needed</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200 bg-slate-900/70 px-3.5 py-2.5 rounded-xl border border-slate-800">
                <CalendarCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>30-day renewal reminders</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200 bg-slate-900/70 px-3.5 py-2.5 rounded-xl border border-slate-800">
                <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Full RTO tracking support</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-stretch lg:items-end justify-center gap-3">
            <button
              type="button"
              onClick={handleClick}
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl text-sm sm:text-base font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 active:scale-95 transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <span>Enquire about renewal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-xs text-slate-400 text-center lg:text-right">
              Submit your name, mobile number &amp; expiry date if known.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
