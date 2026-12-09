import React from 'react';

interface HowItWorksProps {
  onLoginClick?: () => void;
  onEnquireClick?: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = () => {
  const steps = [
    {
      stepNumber: '01',
      title: 'Choose your course',
      description: 'Compare class counts and total fees to find your starting point.',
    },
    {
      stepNumber: '02',
      title: 'Talk to GEM',
      description: 'Ask about training, the birthday offer or licence renewal assistance.',
    },
    {
      stepNumber: '03',
      title: 'Plan your next step',
      description: 'Discuss suitable timings and enrolment details with the team.',
    },
  ];

  return (
    <section id="how-it-works" className="bg-[#f4f7fc] text-[#071e40] scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-14 flex flex-col gap-7">
        <h2 className="text-[28px] sm:text-[36px] font-bold leading-[1.3] text-[#071e40]">
          From your first question to your first class.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div key={step.stepNumber} className="flex flex-col gap-2.5">
              <span className="text-[24px] font-bold text-[#042d65] leading-[1.3]">
                {step.stepNumber}
              </span>
              <h3 className="text-[18px] font-semibold text-[#071e40] leading-[1.4]">
                {step.title}
              </h3>
              <p className="text-[14px] text-[#435878] leading-[1.45]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
