import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { LANDING_DATA, type TrafficSignItem } from '../../data/landingData';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export const TrafficRulesPreview: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Mandatory' | 'Cautionary' | 'Informatory'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredSigns =
    selectedCategory === 'All'
      ? LANDING_DATA.trafficSigns
      : LANDING_DATA.trafficSigns.filter((s) => s.category === selectedCategory);

  const renderSignGraphic = (sign: TrafficSignItem) => {
    switch (sign.iconType) {
      case 'stop':
        return (
          <div className="w-14 h-14 rounded-xl bg-[#9d3439] flex items-center justify-center text-white font-bold text-xs tracking-wider">
            STOP
          </div>
        );
      case 'giveway':
        return (
          <div className="w-14 h-14 flex items-center justify-center">
            <div className="w-0 h-0 border-l-[26px] border-l-transparent border-r-[26px] border-r-transparent border-t-[44px] border-t-[#9d3439] relative flex items-center justify-center">
              <span className="absolute -top-9 text-[8px] font-bold text-white text-center leading-tight">
                GIVE<br />WAY
              </span>
            </div>
          </div>
        );
      case 'speed50':
        return (
          <div className="w-14 h-14 rounded-full border-4 border-[#9d3439] bg-white flex items-center justify-center text-[#14383b] font-bold text-base">
            50
          </div>
        );
      case 'noUturn':
        return (
          <div className="w-14 h-14 rounded-full border-4 border-[#9d3439] bg-white relative flex items-center justify-center">
            <div className="w-6 h-6 border-t-4 border-l-4 border-[#14383b] rounded-tl-full rotate-45" />
            <div className="absolute w-10 h-1 bg-[#9d3439] rotate-45" />
          </div>
        );
      case 'pedestrian':
        return (
          <div className="w-14 h-14 flex items-center justify-center">
            <div className="w-0 h-0 border-l-[26px] border-l-transparent border-r-[26px] border-r-transparent border-b-[44px] border-b-amber-500 relative flex items-center justify-center">
              <span className="absolute top-3.5 text-[8px] font-bold text-[#14383b]">CROSS</span>
            </div>
          </div>
        );
      case 'parking':
        return (
          <div className="w-14 h-14 rounded-xl bg-[#11656b] flex items-center justify-center text-white font-bold text-xl">
            P
          </div>
        );
      default:
        return (
          <div className="w-14 h-14 rounded-full bg-[#d4f3f1] flex items-center justify-center text-[#11656b] font-bold">
            SIGN
          </div>
        );
    }
  };

  return (
    <section id="traffic-rules" className="bg-white text-[#14383b] scroll-mt-16 border-t border-[#d6e7e6]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#11656b]">
              ROAD SAFETY &amp; RTO TEST PREP
            </p>
            <h2 className="text-[28px] sm:text-[36px] font-bold text-[#14383b]">
              Traffic Rules &amp; Road Signs
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['All', 'Mandatory', 'Cautionary', 'Informatory'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-[8px] text-[12px] font-semibold transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#11656b] text-white'
                    : 'bg-[#effbfa] text-[#48686b] border border-[#d6e7e6] hover:text-[#14383b]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSigns.map((sign) => (
            <div
              key={sign.id}
              className="p-5 rounded-[12px] bg-[#effbfa] border border-[#d6e7e6] flex items-center gap-4"
            >
              <div className="shrink-0 p-2 rounded-[10px] bg-white border border-[#d6e7e6]">
                {renderSignGraphic(sign)}
              </div>
              <div className="space-y-1">
                <span className="inline-block text-[10px] font-bold uppercase text-[#11656b] bg-[#d4f3f1] px-2 py-0.5 rounded-[4px]">
                  {sign.category}
                </span>
                <h3 className="text-[15px] font-semibold text-[#14383b]">{sign.name}</h3>
                <p className="text-[12px] text-[#48686b] leading-[1.4]">{sign.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <Button variant="outline" onClick={() => setIsModalOpen(true)}>
            <BookOpen className="w-4 h-4" />
            Learn more about road safety &amp; signs
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Understanding Indian Road Signs"
        description="Essential knowledge for your RTO Learner’s Test and safe everyday driving."
      >
        <div className="space-y-3 text-[13px] text-[#48686b]">
          <div className="p-4 rounded-[10px] bg-[#fde9e8] border border-[#f4c7c5] text-[#9d3439]">
            <p className="font-semibold">1. Mandatory Signs (Circular with Red Border)</p>
            <p className="mt-1">Legally binding regulatory signs such as Stop, No Entry, and Speed Limits.</p>
          </div>
          <div className="p-4 rounded-[10px] bg-[#fff0db] border border-[#f4d7ac] text-[#8a4117]">
            <p className="font-semibold">2. Cautionary Signs (Triangular)</p>
            <p className="mt-1">Warn drivers of curves, school zones, and pedestrian crossings ahead.</p>
          </div>
          <div className="p-4 rounded-[10px] bg-[#d4f3f1] border border-[#bde7e4] text-[#11656b]">
            <p className="font-semibold">3. Informatory Signs (Rectangular)</p>
            <p className="mt-1">Show parking areas, hospitals, petrol pumps, and route guidance.</p>
          </div>
        </div>
      </Modal>
    </section>
  );
};
