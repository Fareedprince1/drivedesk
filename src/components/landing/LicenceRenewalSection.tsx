import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../common/Button';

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

  const steps = [
    { num: '01', text: 'Tell us what you need' },
    { num: '02', text: 'Discuss documents and next steps' },
    { num: '03', text: 'Get guidance from the GEM team' },
  ];

  return (
    <section id="licence-renewal" className="bg-white text-[#14383b] scroll-mt-16 border-y border-[#d6e7e6]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-16">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-16">
          {/* Left Copy */}
          <div className="flex-1 flex flex-col items-start gap-4">
            <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#11656b]">
              ALREADY HAVE A LICENCE?
            </p>
            <h2 className="text-[32px] sm:text-[40px] font-bold leading-[1.25] text-[#14383b]">
              Renewal help,
              <br />
              without the guesswork.
            </h2>
            <p className="text-[16px] leading-[1.45] text-[#48686b] max-w-xl">
              You don’t need to book driving classes to ask for licence renewal assistance. Start a separate enquiry with GEM.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="primary" onClick={handleClick}>
                Get licence renewal assistance
              </Button>
              <Link to="/licence-renewal">
                <Button variant="outline">View renewal guide</Button>
              </Link>
            </div>
          </div>

          {/* Right Steps Card */}
          <div className="bg-[#effbfa] border border-[#d6e7e6] rounded-[16px] p-7 w-full lg:w-[480px] shrink-0 flex flex-col gap-5">
            {steps.map((s) => (
              <div key={s.num} className="flex items-start gap-4">
                <span className="text-[13px] font-bold text-[#11656b] shrink-0">{s.num}</span>
                <p className="text-[15px] font-medium text-[#14383b] leading-[1.4]">{s.text}</p>
              </div>
            ))}
            <p className="text-[12px] text-[#48686b] pt-1">
              No public account or staff login required.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
