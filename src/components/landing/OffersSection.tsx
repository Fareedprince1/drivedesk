import React from 'react';
import { Tag, ArrowRight, CheckCircle2, Sparkles, Gift, Users, CreditCard, CalendarClock, MapPin } from 'lucide-react';
import type { LandingOfferConfig, Package } from '../../types';

interface OffersSectionProps {
  offers: LandingOfferConfig[];
  packages: Package[];
  onSelectOffer: (offer: LandingOfferConfig) => void;
}

export const OffersSection: React.FC<OffersSectionProps> = ({ offers, packages, onSelectOffer }) => {
  // Strictly render ONLY published offers on the public website
  const publishedOffers = (offers || []).filter((o) => {
    if (o.status !== 'published') return false;
    if (o.benefit_type === 'fixed_discount' && (!o.discount_amount || o.discount_amount <= 0)) {
      return false;
    }
    return true;
  });

  if (publishedOffers.length === 0) {
    return null;
  }

  const getOfferIcon = (offer: LandingOfferConfig) => {
    switch (offer.benefit_type) {
      case 'percentage_discount':
        return <Gift className="w-5 h-5 text-amber-400" />;
      case 'fixed_discount':
        return <Users className="w-5 h-5 text-emerald-400" />;
      case 'installment_plan':
        return <CreditCard className="w-5 h-5 text-sky-400" />;
      case 'schedule_change':
        return <CalendarClock className="w-5 h-5 text-purple-400" />;
      case 'route_practice':
        return <MapPin className="w-5 h-5 text-teal-400" />;
      default:
        return <Tag className="w-5 h-5 text-amber-400" />;
    }
  };

  const getApplicableLabel = (offer: LandingOfferConfig) => {
    if (!offer.applicable_package_ids || offer.applicable_package_ids.length === 0) {
      return 'All Training Packages';
    }
    const matched = packages
      .filter((p) => offer.applicable_package_ids.includes(p.id))
      .map((p) => p.name);
    return matched.length > 0 ? matched.join(', ') : 'Selected Packages';
  };

  const handleEnquireOffer = (offer: LandingOfferConfig) => {
    onSelectOffer(offer);
    const contactEl = document.querySelector('#contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="offers" className="py-20 md:py-24 bg-slate-950 text-white relative scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Special Admissions Offers</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            Current Offers & Learner Benefits
          </h2>
          <p className="text-base sm:text-lg text-slate-300">
            Save on your driving lessons or unlock flexible training benefits when enrolling directly with Gym Driving School.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 ${
            publishedOffers.length === 1
              ? 'max-w-2xl mx-auto'
              : publishedOffers.length === 2
              ? 'md:grid-cols-2 max-w-5xl mx-auto'
              : 'md:grid-cols-2 lg:grid-cols-3'
          } gap-6`}
        >
          {publishedOffers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800/90 border border-amber-400/40 p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-xl hover:border-amber-400 transition-all"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                    {getOfferIcon(offer)}
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-950">
                    {offer.badge || 'Active Offer'}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                    {offer.title}
                  </h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-slate-800 text-xs text-slate-300">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Eligibility:</strong> {offer.eligibility}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Tag className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Applicable Packages:</strong> {getApplicableLabel(offer)}
                    </span>
                  </div>
                  {offer.terms && (
                    <p className="text-[11px] text-slate-400 pl-6 leading-relaxed">
                      {offer.terms}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleEnquireOffer(offer)}
                className="w-full py-3.5 px-5 rounded-xl text-sm font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <span>{offer.cta_text || 'Enquire about this offer'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
