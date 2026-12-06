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
    <footer className="bg-[#d4f3f1] text-[#14383b] border-t border-[#bde7e4]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <BrandLockup />
          <div className="flex flex-col gap-1.5">
            <p className="text-[13px] font-medium text-[#14383b]">{tagline}</p>
            <p className="text-[12px] text-[#48686b]">{serviceArea}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#bde7e4] text-[#48686b]">
          <p className="text-[11px]">© GEM Driving School. All rights reserved.</p>
          <a
            href="/login"
            onClick={(e) => {
              if (onLoginClick) {
                e.preventDefault();
                onLoginClick();
              }
            }}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#48686b] hover:text-[#11656b]"
          >
            <span>Staff Login</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
};
