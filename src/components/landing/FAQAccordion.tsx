import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { LANDING_DATA } from '../../data/landingData';
import type { LandingFAQConfig } from '../../types';

interface FAQAccordionProps {
  faqs?: LandingFAQConfig[];
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({ faqs: passedFaqs }) => {
  const faqList = passedFaqs && passedFaqs.length > 0 ? passedFaqs : LANDING_DATA.faqs;
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section id="faq" className="bg-white text-[#071e40] scroll-mt-16 border-t border-[#d5e1f0]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-14">
        <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-20">
          {/* Left Intro */}
          <div className="w-full lg:w-[360px] shrink-0 flex flex-col gap-3">
            <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#042d65]">
              A FEW HELPFUL ANSWERS
            </p>
            <h2 className="text-[30px] sm:text-[36px] font-bold leading-[1.3] text-[#071e40]">
              Good questions.
              <br />
              Clear answers.
            </h2>
          </div>

          {/* Right Question List */}
          <div className="flex-1 w-full divide-y divide-[#d5e1f0]">
            {faqList.map((faq) => {
              const isExpanded = openId === null ? true : openId === faq.id;
              return (
                <div key={faq.id} className="py-5 first:pt-0">
                  <button
                    type="button"
                    onClick={() => setOpenId(openId === faq.id ? '' : faq.id)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer focus:outline-none"
                    aria-expanded={isExpanded}
                  >
                    <span className="text-[16px] font-semibold text-[#071e40] leading-[1.45]">
                      {faq.question}
                    </span>
                    <span className="text-[#435878] shrink-0 lg:hidden">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>
                  {isExpanded && (
                    <p className="mt-2.5 text-[14px] text-[#435878] leading-[1.5]">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
