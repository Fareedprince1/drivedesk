import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';
import { LANDING_DATA } from '../../data/landingData';
import { db } from '../../lib/storage';
import type { EnquiryServiceType, LandingOfferConfig, LandingPageConfig } from '../../types';
import { Button } from '../common/Button';

interface ContactSectionProps {
  selectedCourse?: string;
  selectedService?: EnquiryServiceType;
  selectedOfferSlug?: string | null;
  attribution?: {
    source?: string | null;
    campaign?: string | null;
  };
  config?: LandingPageConfig;
  onServiceChange?: (service: EnquiryServiceType) => void;
  onOfferChange?: (offerSlug: string | null) => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  selectedCourse,
  selectedService,
  selectedOfferSlug,
  attribution,
  config,
  onServiceChange,
  onOfferChange,
}) => {
  const activePackages = useMemo(() => db.getPackages(true), [config]);
  const availableCourses =
    config?.courses && config.courses.length > 0
      ? config.courses
      : LANDING_DATA.courses;

  const publishedOffers = useMemo<LandingOfferConfig[]>(() => {
    const sourceOffers = config?.offers || db.getPublishedOffers();
    return sourceOffers.filter((o) => {
      if (o.status !== 'published') return false;
      if (o.benefit_type === 'fixed_discount' && (!o.discount_amount || o.discount_amount <= 0)) {
        return false;
      }
      return true;
    });
  }, [config]);

  const defaultCourseTitle = selectedCourse || availableCourses[0]?.title || 'Four-Wheeler Comprehensive';

  const [serviceType, setServiceType] = useState<EnquiryServiceType>(selectedService || 'training');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    course: defaultCourseTitle,
    licenceExpiryDate: '',
    expiryUnknown: false,
    message: '',
  });
  const [selectedOfferId, setSelectedOfferId] = useState<string>('');

  const schoolName = config?.schoolName || LANDING_DATA.schoolInfo.name;
  const phone = config?.phone || LANDING_DATA.schoolInfo.phone;
  const whatsappNumber = config?.whatsappNumber || LANDING_DATA.schoolInfo.whatsappNumber;

  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    phone: string;
    course: string;
    serviceType: EnquiryServiceType;
    offerTitle?: string | null;
  } | null>(null);

  const selectedPackage = useMemo(() => {
    const matchedCourse = availableCourses.find((c) => c.title === formData.course);
    return (
      activePackages.find(
        (p) =>
          (matchedCourse &&
            (p.id === matchedCourse.id || p.name.toLowerCase() === matchedCourse.title.toLowerCase())) ||
          p.name.toLowerCase() === formData.course.toLowerCase()
      ) || null
    );
  }, [activePackages, availableCourses, formData.course]);

  const eligibleOffers = useMemo(() => {
    if (serviceType !== 'training') return [];
    return publishedOffers.filter((o) =>
      db.isOfferEligibleForPackage(o, selectedPackage?.id || null)
    );
  }, [publishedOffers, selectedPackage, serviceType]);

  useEffect(() => {
    if (selectedService) {
      setServiceType(selectedService);
      if (selectedService === 'licence_renewal') {
        setSelectedOfferId('');
      }
    }
  }, [selectedService]);

  useEffect(() => {
    if (selectedCourse) {
      setFormData((prev) => ({ ...prev, course: selectedCourse }));
    }
  }, [selectedCourse]);

  useEffect(() => {
    if (serviceType !== 'training') {
      setSelectedOfferId('');
      return;
    }
    if (!selectedOfferSlug) return;
    const key = selectedOfferSlug.trim().toLowerCase();
    const matched = publishedOffers.find(
      (o) => o.slug.toLowerCase() === key || o.id.toLowerCase() === key
    );
    if (matched && db.isOfferEligibleForPackage(matched, selectedPackage?.id || null)) {
      setSelectedOfferId(matched.id);
    } else {
      setSelectedOfferId('');
    }
  }, [selectedOfferSlug, publishedOffers, selectedPackage, serviceType]);

  useEffect(() => {
    if (!selectedOfferId) return;
    const stillEligible = eligibleOffers.some((o) => o.id === selectedOfferId);
    if (!stillEligible) {
      setSelectedOfferId('');
      onOfferChange?.(null);
    }
  }, [eligibleOffers, selectedOfferId, onOfferChange]);

  const activeSelectedOffer = useMemo(
    () => eligibleOffers.find((o) => o.id === selectedOfferId) || null,
    [eligibleOffers, selectedOfferId]
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
    if (!cleanPhone) {
      newErrors.phone = 'Mobile number is required';
    } else if (cleanPhone.length < 10) {
      newErrors.phone = 'Please enter a valid 10-digit mobile number';
    }

    if (serviceType === 'training' && !formData.course) {
      newErrors.course = 'Please select a package';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSwitchService = (nextService: EnquiryServiceType) => {
    setServiceType(nextService);
    setErrors({});
    if (nextService === 'licence_renewal') {
      setSelectedOfferId('');
      onOfferChange?.(null);
    }
    onServiceChange?.(nextService);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const isRenewal = serviceType === 'licence_renewal';
    const submittedCourseLabel = isRenewal ? 'Licence Renewal Assistance' : formData.course;
    const cleanSource = attribution?.source?.trim() ? attribution.source.trim().toLowerCase() : 'direct';
    const cleanCampaign = attribution?.campaign?.trim() || null;

    try {
      db.addEnquiry({
        full_name: formData.name,
        phone: formData.phone,
        service_type: serviceType,
        course_interest: submittedCourseLabel,
        package_id: isRenewal ? null : selectedPackage?.id || null,
        licence_expiry_date:
          isRenewal && !formData.expiryUnknown && formData.licenceExpiryDate
            ? formData.licenceExpiryDate
            : null,
        expiry_unknown: isRenewal ? formData.expiryUnknown || !formData.licenceExpiryDate : false,
        source: cleanSource,
        campaign: cleanCampaign,
        offer_id: !isRenewal && activeSelectedOffer ? activeSelectedOffer.id : null,
        offer_slug: !isRenewal && activeSelectedOffer ? activeSelectedOffer.slug : null,
        offer_title: !isRenewal && activeSelectedOffer ? activeSelectedOffer.title : null,
        message: formData.message,
      });
    } catch (err) {
      console.error('Error saving enquiry to db:', err);
    }

    const draftText = `Hi GEM, I would like to enquire about "${submittedCourseLabel}"${
      !isRenewal && activeSelectedOffer ? ` (Offer: ${activeSelectedOffer.title})` : ''
    }. My name is ${formData.name} (${formData.phone}).${formData.message ? ` Note: ${formData.message}` : ''}`;

    const waUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(draftText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setSubmittedInfo({
        name: formData.name,
        phone: formData.phone,
        course: submittedCourseLabel,
        serviceType,
        offerTitle: !isRenewal && activeSelectedOffer ? activeSelectedOffer.title : null,
      });
      setFormData({
        name: '',
        phone: '',
        course: selectedCourse || availableCourses[0]?.title || 'Four-Wheeler Comprehensive',
        licenceExpiryDate: '',
        expiryUnknown: false,
        message: '',
      });
    }, 200);
  };

  return (
    <section id="contact" className="bg-[#042d65] text-white scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-12 lg:py-14 flex flex-col gap-8">
        {/* Top CTA Banner */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-20">
          <div className="flex-1 flex flex-col gap-3">
            <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#dde9f8]">
              READY WHEN YOU ARE
            </p>
            <h2 className="text-[32px] sm:text-[40px] font-bold leading-[1.25] text-white">
              Your next turn starts here.
            </h2>
            <p className="text-[16px] leading-[1.45] text-[#dde9f8]">
              Questions about courses, fees or renewal? Talk directly to GEM.
            </p>
          </div>

          <div className="w-full lg:w-[310px] shrink-0 flex flex-col gap-3">
            <a href={`tel:${phone.replace(/\s+/g, '')}`}>
              <Button variant="outline" fullWidth>
                Call {phone}
              </Button>
            </a>
            <a
              href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                'Hi GEM, I would like to enquire about driving training. Please share course timings and enrolment details.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" fullWidth>
                Enquire on WhatsApp
              </Button>
            </a>
            <p className="text-[12px] text-[#dde9f8]">
              No login. No obligation to enrol.
            </p>
          </div>
        </div>

        {/* Public Enquiry Form Card (node 13:11101) */}
        <div className="bg-[#f4f7fc] text-[#071e40] rounded-[16px] p-6 border border-[#d5e1f0] flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-[1.2px] uppercase text-[#042d65]">
                {serviceType === 'licence_renewal' ? 'ASK GEM ABOUT LICENCE RENEWAL' : 'ASK GEM ABOUT TRAINING'}
              </p>
              <h3 className="text-[22px] sm:text-[26px] font-bold text-[#071e40] mt-1">
                Tell us what you’re looking for
              </h3>
            </div>

            {!isSubmitted && (
              <div className="inline-flex rounded-[10px] bg-white border border-[#d5e1f0] p-1 self-start">
                <button
                  type="button"
                  onClick={() => handleSwitchService('training')}
                  className={`px-3.5 py-1.5 rounded-[7px] text-[12px] font-semibold transition cursor-pointer ${
                    serviceType === 'training'
                      ? 'bg-[#042d65] text-white'
                      : 'text-[#435878] hover:text-[#071e40]'
                  }`}
                >
                  Driving Training
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchService('licence_renewal')}
                  className={`px-3.5 py-1.5 rounded-[7px] text-[12px] font-semibold transition cursor-pointer ${
                    serviceType === 'licence_renewal'
                      ? 'bg-[#042d65] text-white'
                      : 'text-[#435878] hover:text-[#071e40]'
                  }`}
                >
                  Licence Renewal
                </button>
              </div>
            )}
          </div>

          {isSubmitted ? (
            <div className="bg-white border border-[#d5e1f0] rounded-[12px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#dde9f8] text-[#042d65] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-[16px] font-semibold text-[#071e40]">
                    Enquiry saved for {submittedInfo?.course}
                  </h4>
                  <p className="text-[13px] text-[#435878] mt-0.5">
                    {submittedInfo?.name} ({submittedInfo?.phone})
                    {submittedInfo?.offerTitle ? ` • Offer: ${submittedInfo.offerTitle}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Hi ${schoolName}, I submitted an enquiry for "${submittedInfo?.course || 'Driving Course'}". My name is ${submittedInfo?.name || ''} (${submittedInfo?.phone || ''}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="primary" size="sm">
                    <MessageSquare className="w-4 h-4" />
                    Open WhatsApp
                  </Button>
                </a>
                <Button variant="outline" size="sm" onClick={() => setIsSubmitted(false)}>
                  Send another
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className="text-[12px] font-semibold text-[#071e40]">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Your full name"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (errors.name) setErrors({ ...errors, name: '' });
                    }}
                    className={`dd-input px-3 w-full ${errors.name ? 'border-[#9d3439]' : ''}`}
                  />
                  {errors.name && (
                    <span className="text-[11px] text-[#9d3439] flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.name}
                    </span>
                  )}
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="phone" className="text-[12px] font-semibold text-[#071e40]">
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    placeholder="Your mobile number"
                    maxLength={14}
                    value={formData.phone}
                    onChange={(e) => {
                      setFormData({ ...formData, phone: e.target.value });
                      if (errors.phone) setErrors({ ...errors, phone: '' });
                    }}
                    className={`dd-input px-3 w-full ${errors.phone ? 'border-[#9d3439]' : ''}`}
                  />
                  {errors.phone && (
                    <span className="text-[11px] text-[#9d3439] flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.phone}
                    </span>
                  )}
                </div>

                {/* Package or Renewal Expiry */}
                {serviceType === 'licence_renewal' ? (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="licenceExpiryDate" className="text-[12px] font-semibold text-[#071e40]">
                        Licence expiry date
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-[#435878] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.expiryUnknown}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              expiryUnknown: e.target.checked,
                              licenceExpiryDate: e.target.checked ? '' : formData.licenceExpiryDate,
                            })
                          }
                          className="accent-[#042d65]"
                        />
                        Unknown
                      </label>
                    </div>
                    <input
                      type="date"
                      id="licenceExpiryDate"
                      name="licenceExpiryDate"
                      disabled={formData.expiryUnknown}
                      value={formData.licenceExpiryDate}
                      onChange={(e) =>
                        setFormData({ ...formData, licenceExpiryDate: e.target.value, expiryUnknown: false })
                      }
                      className="dd-input px-3 w-full disabled:opacity-50"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="course" className="text-[12px] font-semibold text-[#071e40]">
                      Package
                    </label>
                    <select
                      id="course"
                      name="course"
                      value={formData.course}
                      onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                      className="dd-input px-3 w-full"
                    >
                      {availableCourses.map((c) => (
                        <option key={c.id} value={c.title}>
                          {c.title} · {c.fee}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {serviceType === 'training' && eligibleOffers.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="offer" className="text-[12px] font-semibold text-[#071e40]">
                      Offer (optional)
                    </label>
                    <select
                      id="offer"
                      name="offer"
                      value={selectedOfferId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setSelectedOfferId(nextId);
                        const nextOffer = eligibleOffers.find((o) => o.id === nextId);
                        onOfferChange?.(nextOffer?.slug || null);
                      }}
                      className="dd-input px-3 w-full"
                    >
                      <option value="">Regular package terms</option>
                      {eligibleOffers.map((offer) => (
                        <option key={offer.id} value={offer.id}>
                          {offer.title} ({offer.badge})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="message" className="text-[12px] font-semibold text-[#071e40]">
                      Preferred timings or notes (optional)
                    </label>
                    <input
                      type="text"
                      id="message"
                      name="message"
                      placeholder="e.g. Morning 7 AM slot or Ballari pickup"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="dd-input px-3 w-full"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Opening WhatsApp...' : 'Continue on WhatsApp'}
                </Button>
                <p className="text-[12px] text-[#435878]">
                  WhatsApp opens a draft message. Review it and add your details before sending.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
