import React from 'react';
import { Award, Clock, ShieldCheck, BarChart3, FileCheck, HeartHandshake, CheckCircle } from 'lucide-react';
import { LANDING_DATA, type WhyUsItem } from '../../data/landingData';

export const WhyChooseUs: React.FC = () => {
  const getIcon = (iconName: WhyUsItem['iconName']) => {
    const cls = 'w-5 h-5 text-[#11656b]';
    switch (iconName) {
      case 'Award':
        return <Award className={cls} />;
      case 'Clock':
        return <Clock className={cls} />;
      case 'ShieldCheck':
        return <ShieldCheck className={cls} />;
      case 'BarChart3':
        return <BarChart3 className={cls} />;
      case 'FileCheck':
        return <FileCheck className={cls} />;
      case 'HeartHandshake':
        return <HeartHandshake className={cls} />;
      default:
        return <CheckCircle className={cls} />;
    }
  };

  return (
    <section id="why-us" className="bg-[#effbfa] text-[#14383b] scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-16">
        <div className="max-w-2xl mb-10 space-y-2.5">
          <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#11656b]">
            WHY TRAIN WITH US
          </p>
          <h2 className="text-[30px] sm:text-[36px] font-bold leading-[1.25] text-[#14383b]">
            Designed for nervous beginners to confident drivers
          </h2>
          <p className="text-[15px] text-[#48686b]">
            Stress-free safety habits, dual-control cars, and patient individual attention.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {LANDING_DATA.whyChooseUs.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-[16px] bg-white border border-[#d6e7e6] flex flex-col gap-3"
            >
              <div className="w-10 h-10 rounded-[10px] bg-[#d4f3f1] flex items-center justify-center">
                {getIcon(item.iconName)}
              </div>
              <h3 className="text-[17px] font-semibold text-[#14383b]">{item.title}</h3>
              <p className="text-[13px] text-[#48686b] leading-[1.45]">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
