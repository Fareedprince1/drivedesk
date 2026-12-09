import React from 'react';
import { Star } from 'lucide-react';
import { LANDING_DATA } from '../../data/landingData';
import type { LandingTestimonialConfig } from '../../types';

interface TestimonialsProps {
  testimonials?: LandingTestimonialConfig[];
}

export const Testimonials: React.FC<TestimonialsProps> = ({ testimonials: passedTestimonials }) => {
  const testimonials =
    passedTestimonials && passedTestimonials.length > 0
      ? passedTestimonials
      : LANDING_DATA.testimonials;

  return (
    <section id="testimonials" className="bg-[#f4f7fc] text-[#071e40] scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-16">
        <div className="max-w-2xl mb-8 space-y-2">
          <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#042d65]">
            STUDENT EXPERIENCES
          </p>
          <h2 className="text-[28px] sm:text-[36px] font-bold text-[#071e40]">
            Hear from our learners
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {testimonials.map((test) => (
            <div
              key={test.id}
              className="p-6 rounded-[16px] bg-white border border-[#d5e1f0] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#042d65] text-[#042d65]" />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#435878]">{test.date}</span>
                </div>
                <p className="text-[13px] text-[#071e40] leading-[1.5]">
                  “{test.comment}”
                </p>
              </div>
              <div className="pt-3 border-t border-[#d5e1f0]">
                <p className="text-[13px] font-semibold text-[#071e40]">{test.author}</p>
                <p className="text-[11px] text-[#435878]">
                  {test.role} · {test.course}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
