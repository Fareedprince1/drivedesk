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
    <section id="testimonials" className="bg-[#effbfa] text-[#14383b] scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-16">
        <div className="max-w-2xl mb-8 space-y-2">
          <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#11656b]">
            STUDENT EXPERIENCES
          </p>
          <h2 className="text-[28px] sm:text-[36px] font-bold text-[#14383b]">
            Hear from our learners
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {testimonials.map((test) => (
            <div
              key={test.id}
              className="p-6 rounded-[16px] bg-white border border-[#d6e7e6] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#11656b] text-[#11656b]" />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#48686b]">{test.date}</span>
                </div>
                <p className="text-[13px] text-[#14383b] leading-[1.5]">
                  “{test.comment}”
                </p>
              </div>
              <div className="pt-3 border-t border-[#d6e7e6]">
                <p className="text-[13px] font-semibold text-[#14383b]">{test.author}</p>
                <p className="text-[11px] text-[#48686b]">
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
