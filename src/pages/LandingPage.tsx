import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Header } from '../components/landing/Header';
import { Hero } from '../components/landing/Hero';
import { Courses } from '../components/landing/Courses';
import { OffersSection } from '../components/landing/OffersSection';
import { LicenceRenewalSection } from '../components/landing/LicenceRenewalSection';
import { VideoGallerySection } from '../components/landing/VideoGallerySection';
import { WhyChooseUs } from '../components/landing/WhyChooseUs';
import { HowItWorks } from '../components/landing/HowItWorks';
import { TrafficRulesPreview } from '../components/landing/TrafficRulesPreview';
import { Testimonials } from '../components/landing/Testimonials';
import { FAQAccordion } from '../components/landing/FAQAccordion';
import { ContactSection } from '../components/landing/ContactSection';
import { Footer } from '../components/landing/Footer';
import { db } from '../lib/storage';
import { supabase } from '../lib/supabase';
import type { EnquiryServiceType, LandingOfferConfig, LandingPageConfig } from '../types';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [landingConfig, setLandingConfig] = useState<LandingPageConfig>(() => db.getLandingConfig());
  const [packages, setPackages] = useState(() => db.getPackages(true));
  const [publishedOffers, setPublishedOffers] = useState<LandingOfferConfig[]>(() =>
    db.getPublishedOffers()
  );
  const [publishedVideos, setPublishedVideos] = useState(() => db.getVideos(true));

  // Campaign & URL query parameters
  const urlSource = searchParams.get('source');
  const urlCampaign = searchParams.get('campaign');
  const urlOffer = searchParams.get('offer');
  const urlService = searchParams.get('service');
  const urlPackage = searchParams.get('package') || searchParams.get('course');

  const initialCourse = useMemo(() => {
    if (urlPackage) {
      const matched = packages.find(
        (p) =>
          p.id === urlPackage ||
          p.name.toLowerCase() === urlPackage.toLowerCase() ||
          p.name.toLowerCase().includes(urlPackage.toLowerCase())
      );
      if (matched) return matched.name;
    }
    return landingConfig.courses[0]?.title || 'Four-Wheeler Comprehensive';
  }, [urlPackage, packages, landingConfig.courses]);

  const [selectedCourseForEnquiry, setSelectedCourseForEnquiry] = useState<string>(initialCourse);
  const [selectedService, setSelectedService] = useState<EnquiryServiceType>(() =>
    urlService === 'renewal' || urlService === 'licence_renewal' ? 'licence_renewal' : 'training'
  );
  const [selectedOfferSlug, setSelectedOfferSlug] = useState<string | null>(() => urlOffer || null);

  useEffect(() => {
    const handleUpdate = () => {
      setLandingConfig(db.getLandingConfig());
      setPackages(db.getPackages(true));
      setPublishedOffers(db.getPublishedOffers());
      setPublishedVideos(db.getVideos(true));
    };
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('drivedesk_sync_complete', handleUpdate);

    // Fetch public catalog (published offers, packages, videos & CMS settings) safely without private records
    db.syncPublicCatalogFromCloud();

    const handleFocus = () => {
      db.syncPublicCatalogFromCloud();
    };
    window.addEventListener('focus', handleFocus);

    const channel = supabase
      ?.channel('public_landing_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'landing_settings' }, () => {
        db.syncPublicCatalogFromCloud();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'packages' }, () => {
        db.syncPublicCatalogFromCloud();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offers' }, () => {
        db.syncPublicCatalogFromCloud();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'school_videos' }, () => {
        db.syncPublicCatalogFromCloud();
      })
      .subscribe();

    return () => {
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('drivedesk_sync_complete', handleUpdate);
      window.removeEventListener('focus', handleFocus);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  // Update URL query selection when route query changes
  useEffect(() => {
    if (urlOffer !== null) {
      setSelectedOfferSlug(urlOffer);
    }
    if (urlService === 'renewal' || urlService === 'licence_renewal') {
      setSelectedService('licence_renewal');
    } else if (urlService === 'training') {
      setSelectedService('training');
    }
    if (urlPackage) {
      const matched = packages.find(
        (p) =>
          p.id === urlPackage ||
          p.name.toLowerCase() === urlPackage.toLowerCase() ||
          p.name.toLowerCase().includes(urlPackage.toLowerCase())
      );
      if (matched) setSelectedCourseForEnquiry(matched.name);
    }
  }, [urlOffer, urlService, urlPackage, packages]);

  // Direct deep-link scrolling on mobile & desktop (e.g. /contact?source=instagram&campaign=local-route&offer=everyday-route)
  useEffect(() => {
    const shouldScrollContact =
      location.pathname === '/contact' ||
      location.hash === '#contact' ||
      Boolean(urlOffer || urlSource || urlCampaign || urlService === 'renewal' || urlService === 'licence_renewal');

    const shouldScrollCourses = !shouldScrollContact && (location.pathname === '/courses' || location.hash === '#courses');

    if (shouldScrollContact) {
      const timer = window.setTimeout(() => {
        const el = document.querySelector('#contact');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 90);
      return () => window.clearTimeout(timer);
    }

    if (shouldScrollCourses) {
      const timer = window.setTimeout(() => {
        const el = document.querySelector('#courses');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 90);
      return () => window.clearTimeout(timer);
    }
  }, [location.pathname, location.hash, urlOffer, urlSource, urlCampaign, urlService]);

  const handleLoginClick = () => {
    navigate('/login');
  };

  const handleCourseSelect = (courseTitle: string) => {
    setSelectedService('training');
    setSelectedCourseForEnquiry(courseTitle);
  };

  const handleSelectOffer = (offer: LandingOfferConfig) => {
    if (offer.status !== 'published') return;
    setSelectedService('training');
    // Ensure compatible package is selected if offer targets specific packages
    if (offer.applicable_package_ids && offer.applicable_package_ids.length > 0) {
      const currentPkg = packages.find((p) => p.name === selectedCourseForEnquiry);
      if (!currentPkg || !offer.applicable_package_ids.includes(currentPkg.id)) {
        const eligiblePkg = packages.find((p) => offer.applicable_package_ids.includes(p.id));
        if (eligiblePkg) {
          setSelectedCourseForEnquiry(eligiblePkg.name);
        }
      }
    }
    setSelectedOfferSlug(offer.slug || offer.id);
  };

  const handleSelectRenewal = () => {
    setSelectedService('licence_renewal');
    setSelectedOfferSlug(null);
  };

  const sections = landingConfig.sections || {
    hero: true,
    courses: true,
    offers: true,
    renewal: true,
    whyUs: true,
    howItWorks: true,
    trafficRules: true,
    testimonials: true,
    faq: true,
    contact: true,
  };

  // Expose ONLY published offers to public landing components
  const publicLandingConfig = useMemo<LandingPageConfig>(
    () => ({
      ...landingConfig,
      offers: publishedOffers,
    }),
    [landingConfig, publishedOffers]
  );

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-[#071e40] flex flex-col font-sans selection:bg-[#b7cef2] selection:text-[#071e40] overflow-x-hidden">
      {/* 1. Header */}
      <Header onLoginClick={handleLoginClick} config={publicLandingConfig} />

      <main className="flex-1">
        {/* 2. Hero Section + Local Service Strip */}
        {sections.hero !== false && (
          <Hero
            onLoginClick={handleLoginClick}
            config={publicLandingConfig}
            onExploreClick={() => {
              document.querySelector('#courses')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        )}

        {/* 3. Courses */}
        {sections.courses !== false && (
          <Courses
            courses={publicLandingConfig.courses}
            onSelectCourse={handleCourseSelect}
          />
        )}

        {/* 4. Published Offers Section */}
        {sections.offers !== false && (
          <OffersSection
            offers={publishedOffers}
            packages={packages}
            onSelectOffer={handleSelectOffer}
          />
        )}

        {/* 5. Licence Renewal Assistance */}
        {sections.renewal !== false && (
          <LicenceRenewalSection onEnquireRenewal={handleSelectRenewal} />
        )}

        {/* 5B. Watch Our Driving Lessons (9:16 Video Gallery Feature) */}
        {sections.videoGallery !== false && (
          <VideoGallerySection videos={publishedVideos} />
        )}

        {/* 6. Why Choose Us (Optional CMS Section) */}
        {sections.whyUs === true && <WhyChooseUs />}

        {/* 7. How It Works */}
        {sections.howItWorks !== false && (
          <HowItWorks
            onLoginClick={handleLoginClick}
            onEnquireClick={() => {
              document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        )}

        {/* 8. Traffic Rules Preview (Optional CMS Section) */}
        {sections.trafficRules === true && <TrafficRulesPreview />}

        {/* 9. Testimonials (Optional CMS Section) */}
        {sections.testimonials === true && (
          <Testimonials testimonials={publicLandingConfig.testimonials} />
        )}

        {/* 10. FAQ Accordion */}
        {sections.faq !== false && <FAQAccordion faqs={publicLandingConfig.faqs} />}

        {/* 11. Contact & Quick Enquiry Form */}
        {sections.contact !== false && (
          <ContactSection
            config={publicLandingConfig}
            selectedCourse={selectedCourseForEnquiry}
            selectedService={selectedService}
            selectedOfferSlug={selectedOfferSlug}
            attribution={{
              source: urlSource,
              campaign: urlCampaign,
            }}
            onServiceChange={setSelectedService}
            onOfferChange={setSelectedOfferSlug}
          />
        )}
      </main>

      {/* 12. Footer */}
      <Footer onLoginClick={handleLoginClick} config={publicLandingConfig} />
    </div>
  );
};
