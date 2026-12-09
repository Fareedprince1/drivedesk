import React from 'react';
import type { LandingOfferConfig, Package } from '../../types';
import { Button } from '../common/Button';
import { formatINR } from '../../lib/formatters';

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

  const primaryOffer = publishedOffers[0];
  const extraOffers = publishedOffers.slice(1);

  const examplePkg =
    packages.find((p) => p.name.toLowerCase().includes('four-wheeler')) ||
    packages.find((p) => p.fee === 8000) ||
    packages[0];

  const handleEnquireOffer = (offer: LandingOfferConfig) => {
    onSelectOffer(offer);
    const contactEl = document.querySelector('#contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const renderExampleCard = (offer: LandingOfferConfig) => {
    const origFee = examplePkg?.fee || 8000;
    let discountedFee = origFee;
    let headline = offer.badge || 'Active Offer';

    if (offer.benefit_type === 'percentage_discount' && offer.discount_percent) {
      headline = `${offer.discount_percent}% OFF`;
      discountedFee = Math.round(origFee * (1 - offer.discount_percent / 100));
    } else if (offer.benefit_type === 'fixed_discount' && offer.discount_amount) {
      headline = `${formatINR(offer.discount_amount)} OFF`;
      discountedFee = Math.max(0, origFee - offer.discount_amount);
    }

    const savings = origFee - discountedFee;

    return (
      <div className="bg-white rounded-[16px] p-7 border border-[#d5e1f0] flex flex-col gap-4 w-full lg:w-[380px] shrink-0">
        <p className="text-[42px] sm:text-[48px] font-bold leading-[1.1] text-[#042d65]">
          {headline}
        </p>
        <p className="text-[13px] font-medium text-[#435878]">
          Example: {examplePkg?.name || 'Four-Wheeler Comprehensive'}
        </p>
        {savings > 0 ? (
          <>
            <div className="flex items-baseline gap-3.5">
              <span className="text-[20px] font-medium text-[#435878] line-through">
                {formatINR(origFee)}
              </span>
              <span className="text-[34px] font-bold text-[#042d65]">
                {formatINR(discountedFee)}
              </span>
            </div>
            <p className="text-[13px] font-medium text-[#435878]">
              Save {formatINR(savings)} on the full course fee
            </p>
          </>
        ) : (
          <p className="text-[13px] text-[#435878] leading-[1.45]">
            {offer.eligibility || offer.description}
          </p>
        )}
      </div>
    );
  };

  return (
    <section id="offers" className="bg-[#dde9f8] text-[#071e40] scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-16 flex flex-col gap-8">
        {/* Featured primary offer (matches Figma Birthday Offer band) */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-20">
          <div className="flex-1 flex flex-col items-start gap-4">
            <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#042d65]">
              {primaryOffer.slug === 'birthday-month'
                ? 'THE BIRTHDAY MONTH OFFER'
                : (primaryOffer.badge || 'SPECIAL OFFER').toUpperCase()}
            </p>
            <h2 className="text-[32px] sm:text-[40px] font-bold leading-[1.25] text-[#071e40]">
              {primaryOffer.slug === 'birthday-month' ? (
                <>
                  A little celebration.
                  <br />A confident new start.
                </>
              ) : (
                primaryOffer.title
              )}
            </h2>
            <p className="text-[16px] leading-[1.45] text-[#435878] max-w-xl">
              {primaryOffer.description}
            </p>
            <Button variant="primary" onClick={() => handleEnquireOffer(primaryOffer)}>
              {primaryOffer.cta_text || 'Enquire about this offer'}
            </Button>
          </div>

          {renderExampleCard(primaryOffer)}
        </div>

        {/* Additional published offers if admin publishes more */}
        {extraOffers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#c6daf6]">
            {extraOffers.map((offer) => (
              <div
                key={offer.id}
                className="bg-white border border-[#d5e1f0] rounded-[16px] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[1.1px] text-[#042d65]">
                    {offer.badge || 'ACTIVE OFFER'}
                  </span>
                  <h3 className="text-[20px] font-semibold text-[#071e40]">{offer.title}</h3>
                  <p className="text-[14px] text-[#435878] leading-[1.45]">{offer.description}</p>
                </div>
                <div>
                  <Button variant="outline" size="sm" onClick={() => handleEnquireOffer(offer)}>
                    {offer.cta_text || 'Enquire about this offer'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
