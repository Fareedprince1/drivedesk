import React from 'react';
import { LANDING_DATA } from '../../data/landingData';
import type { LandingCourseConfig } from '../../types';
import { Button } from '../common/Button';

interface CoursesProps {
  onSelectCourse?: (courseTitle: string) => void;
  courses?: LandingCourseConfig[];
}

export const Courses: React.FC<CoursesProps> = ({ onSelectCourse, courses: passedCourses }) => {
  const courseList = passedCourses && passedCourses.length > 0 ? passedCourses : LANDING_DATA.courses;

  const handleEnquire = (courseTitle: string) => {
    if (onSelectCourse) {
      onSelectCourse(courseTitle);
    }
    const contactSection = document.querySelector('#contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="courses" className="bg-[#f4f7fc] text-[#071e40] scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-16 flex flex-col gap-7">
        {/* Section Intro */}
        <div className="flex flex-col gap-2.5 max-w-2xl">
          <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#042d65]">
            FIND YOUR STARTING POINT
          </p>
          <h2 className="text-[32px] sm:text-[40px] font-bold leading-[1.2] text-[#071e40]">
            Your course. Your next chapter.
          </h2>
          <p className="text-[16px] leading-[1.45] text-[#435878]">
            Compare the full package fee and class count. Choose a course, then talk to GEM.
          </p>
        </div>

        {/* Course Cards Grid (4-column on desktop matching Figma) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
          {courseList.map((course, idx) => {
            const categoryLabel =
              course.badge && course.badge.includes('/')
                ? course.badge
                : `0${idx + 1}  /  ${(course.badge || 'TRAINING').toUpperCase()}`;

            return (
              <div
                key={course.id}
                className="bg-white border border-[#d5e1f0] rounded-[16px] p-6 flex flex-col justify-between gap-4 hover:border-[#b7cef2] transition-colors"
              >
                <div className="flex flex-col gap-4">
                  <p className="text-[10px] font-bold tracking-[1.1px] uppercase text-[#042d65]">
                    {categoryLabel}
                  </p>

                  <h3 className="text-[20px] font-semibold leading-[1.35] text-[#071e40] min-h-[56px]">
                    {course.title}
                  </h3>

                  <div className="flex flex-col gap-1.5 pt-1">
                    <p className="text-[13px] font-medium text-[#435878]">
                      {course.sessions}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-[32px] font-bold leading-[1.2] text-[#071e40]">
                        {course.fee}
                      </span>
                      <span className="text-[11px] text-[#435878]">total fee</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => handleEnquire(course.title)}
                  >
                    Enquire about this course
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[12px] text-[#435878] leading-[1.4]">
          All amounts shown are total package fees. Ask GEM about timings and enrolment details.
        </p>
      </div>
    </section>
  );
};
