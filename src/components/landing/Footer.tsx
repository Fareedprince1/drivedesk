import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LANDING_DATA } from '../../data/landingData';
import type { LandingPageConfig } from '../../types';
import { BrandLockup } from '../common/BrandLockup';

interface FooterProps {
  onLoginClick?: () => void;
  config?: LandingPageConfig;
}

export const Footer: React.FC<FooterProps> = ({ onLoginClick, config }) => {
  const tagline = config?.tagline || LANDING_DATA.schoolInfo.tagline;
  const serviceArea = config?.operatingDays || 'Ballari · Toranagallu · Vaddu · JSW Township';

  return (
    <footer className="bg-[#dde9f8] text-[#071e40] border-t border-[#c6daf6]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <BrandLockup />
          <div className="flex flex-col gap-1.5">
            <p className="text-[13px] font-medium text-[#071e40]">{tagline}</p>
            <p className="text-[12px] text-[#435878]">{serviceArea}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#c6daf6] text-[#435878]">
          <p className="text-[11px]">© GEM Driving School. All rights reserved.</p>
          <a
            href="/login"
            onClick={(e) => {
              if (onLoginClick) {
                e.preventDefault();
                onLoginClick();
              }
            }}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#435878] hover:text-[#042d65]"
          >
            <span>Staff Login</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
};
