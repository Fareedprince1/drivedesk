import React from 'react';
import { LANDING_DATA } from '../../data/landingData';
import type { LandingPageConfig } from '../../types';
import { Button } from '../common/Button';

interface HeroProps {
  onLoginClick?: () => void;
  onExploreClick?: () => void;
  config?: LandingPageConfig;
}

export const Hero: React.FC<HeroProps> = ({ onExploreClick, config }) => {
  const handleScrollToCourses = () => {
    if (onExploreClick) {
      onExploreClick();
      return;
    }
    const element = document.querySelector('#courses');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const badgeText = config?.hero?.badge || 'LOCAL ROADS. REAL CONFIDENCE.';
  const headline = config?.hero?.headline || 'Learn to drive';
  const highlightWord = config?.hero?.highlightWord || 'in Ballari';
  const subheadline =
    config?.hero?.subheadline ||
    config?.tagline ||
    LANDING_DATA.schoolInfo.subheadline;
  const phone = config?.phone || LANDING_DATA.schoolInfo.phone;
  const exploreText = config?.hero?.ctaExploreText || 'Explore courses';

  const serviceAreas = ['Ballari', 'Toranagallu', 'Vaddu', 'JSW Township'];

  return (
    <>
      <section id="hero" className="bg-[#effbfa] text-[#14383b]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] pt-8 sm:pt-12 lg:pt-14 pb-12 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 flex flex-col items-start gap-5">
              <p className="text-[11px] font-bold tracking-[1.5px] uppercase text-[#11656b]">
                {badgeText}
              </p>

              <h1 className="text-[44px] sm:text-[56px] lg:text-[68px] font-bold leading-[1.08] tracking-[-1.6px] text-[#14383b]">
                {headline}
                <br />
                {highlightWord}
              </h1>

              <p className="text-[16px] sm:text-[18px] leading-[1.45] text-[#48686b] max-w-[520px]">
                {subheadline}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto pt-1">
                <Button variant="primary" size="lg" onClick={handleScrollToCourses}>
                  {exploreText}
                </Button>
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" fullWidth>
                    Call {phone}
                  </Button>
                </a>
              </div>

              <p className="text-[12px] text-[#48686b] leading-[1.4]">
                Compare fees. Ask questions. No login needed.
              </p>
            </div>

            {/* Right Image */}
            <div className="lg:col-span-6">
              <div className="relative rounded-[20px] overflow-hidden border border-[#d6e7e6] bg-[#d4f3f1] aspect-[600/438]">
                <img
                  src="/images/hero-training-car.png"
                  alt="Learner and instructor inside GEM Driving School training car"
                  className="w-full h-full object-cover"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Local Service Strip (node 3:16) */}
      <div className="bg-[#11656b] text-white">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-5 flex flex-col gap-3">
          <p className="text-[10px] font-bold tracking-[1.4px] uppercase text-[#d4f3f1]">
            YOUR NEIGHBOURHOOD DRIVING SCHOOL
          </p>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-2 text-[15px] sm:text-[16px] font-medium text-white">
            {serviceAreas.map((area) => (
              <span key={area}>{area}</span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
