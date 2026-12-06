import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BrandLockup } from '../components/common/BrandLockup';
import { Button } from '../components/common/Button';
import { db } from '../lib/storage';
import { LANDING_DATA } from '../data/landingData';

/**
 * Dedicated public Licence Renewal Assistance page matching `GEM • Licence renewal / Desktop` (node 3:26).
 */
export const LicenceRenewalPage: React.FC = () => {
  const navigate = useNavigate();
  const config = db.getLandingConfig();
  const phone = config?.phone || LANDING_DATA.schoolInfo.phone;
  const whatsappNumber = config?.whatsappNumber || LANDING_DATA.schoolInfo.whatsappNumber;

  const waHref = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hi GEM, I need assistance with driving licence renewal. Please let me know what documents are required and when we can speak.'
  )}`;

  return (
    <div className="min-h-screen bg-[#effbfa] text-[#14383b] flex flex-col">
      {/* Header */}
      <header className="bg-[#d4f3f1] border-b border-[#bde7e4]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-[18px] flex items-center justify-between gap-5">
          <Link to="/">
            <BrandLockup />
          </Link>
          <Link to="/">
            <Button variant="outline">Back to homepage</Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-[120px] py-10 lg:py-14 flex flex-col gap-8">
        <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#11656b]">
          PUBLIC SERVICE / NO LOGIN NEEDED
        </p>

        <div className="flex flex-col lg:flex-row items-start justify-between gap-10 lg:gap-20">
          {/* Left Copy */}
          <div className="flex-1 flex flex-col gap-5">
            <h1 className="text-[40px] sm:text-[56px] font-bold leading-[1.12] text-[#14383b]">
              Licence renewal
              <br />
              assistance
            </h1>
            <p className="text-[20px] font-semibold text-[#11656b] leading-[1.45]">
              Already drive? Start here.
            </p>
            <p className="text-[16px] text-[#48686b] leading-[1.45] max-w-xl">
              Speak to GEM about your renewal question. You don’t need to enrol in a driving course or use Staff Login.
            </p>
            <p className="text-[14px] font-medium text-[#48686b]">
              Serving Ballari, Toranagallu, Vaddu and JSW Township.
            </p>
          </div>

          {/* Right Conversation Card */}
          <div className="w-full lg:w-[480px] shrink-0 bg-white border border-[#d6e7e6] rounded-[16px] p-6 flex flex-col gap-5">
            <h2 className="text-[24px] font-semibold text-[#14383b] leading-[1.35]">
              Let’s start with a conversation.
            </h2>
            <p className="text-[14px] text-[#48686b]">When you message GEM, tell us:</p>

            <ul className="flex flex-col gap-3">
              {[
                'Your name and area',
                'Your licence renewal question',
                'A convenient time for a call',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] font-medium text-[#14383b]">
                  <span className="font-bold text-[#11656b]">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3 pt-1">
              <a href={waHref} target="_blank" rel="noopener noreferrer">
                <Button variant="primary" fullWidth>
                  Request renewal assistance
                </Button>
              </a>
              <a href={`tel:${phone.replace(/\s+/g, '')}`}>
                <Button variant="outline" fullWidth>
                  Call {phone}
                </Button>
              </a>
              <Button
                variant="subtle"
                fullWidth
                onClick={() => navigate('/contact?service=renewal')}
              >
                Or submit renewal details online
              </Button>
            </div>

            <p className="text-[12px] text-[#48686b] leading-[1.45]">
              The request button opens WhatsApp. Review your message before sending. No information is submitted here.
            </p>
          </div>
        </div>

        {/* Guidance Note Banner */}
        <div className="bg-[#d4f3f1] border border-[#bde7e4] rounded-[12px] p-6 flex flex-col gap-2.5">
          <h3 className="text-[18px] font-semibold text-[#14383b]">What happens next?</h3>
          <p className="text-[14px] text-[#48686b] leading-[1.45]">
            The GEM team will discuss your requirements, documents and next steps. Confirm any applicable service fees directly before proceeding.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#d4f3f1] border-t border-[#bde7e4]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-10 flex flex-col gap-2.5">
          <p className="text-[13px] font-bold text-[#11656b]">GEM DRIVING SCHOOL</p>
          <p className="text-[12px] text-[#48686b]">Ballari · Toranagallu · Vaddu · JSW Township</p>
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#48686b] hover:text-[#11656b] self-start"
          >
            <span>Staff Login</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </footer>
    </div>
  );
};
