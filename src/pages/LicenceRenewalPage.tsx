import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, AlertCircle, Check } from 'lucide-react';
import { BrandLockup } from '../components/common/BrandLockup';
import { Button } from '../components/common/Button';
import { db } from '../lib/storage';
import { LANDING_DATA } from '../data/landingData';

/**
 * Public Licence Renewal Assistance page matching `GEM • Renewal enquiry filled / Desktop`
 * and `GEM • Renewal enquiry received / Desktop` (nodes 28:36192 & 28:1396).
 */
export const LicenceRenewalPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const urlSource = searchParams.get('source');
  const urlCampaign = searchParams.get('campaign');
  const [config, setConfig] = useState(() => db.getLandingConfig());
  const phone = config?.phone || LANDING_DATA.schoolInfo.phone;
  const whatsappNumber = config?.whatsappNumber || LANDING_DATA.schoolInfo.whatsappNumber;
  const serviceArea = config?.operatingDays || 'Ballari · Toranagallu · Vaddu · JSW Township';

  useEffect(() => {
    const handleSync = () => setConfig(db.getLandingConfig());
    const handleFocus = () => {
      db.syncPublicCatalogFromCloud();
    };
    window.addEventListener('storage', handleSync);
    window.addEventListener('drivedesk_sync_complete', handleSync);
    window.addEventListener('focus', handleFocus);
    db.syncPublicCatalogFromCloud();
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('drivedesk_sync_complete', handleSync);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [expiryUnknown, setExpiryUnknown] = useState(false);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{ name: string; phone: string; expiryLabel: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const cleanPhone = mobile.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    db.addEnquiry({
      full_name: fullName.trim(),
      phone: mobile.trim(),
      service_type: 'licence_renewal',
      course_interest: 'Licence Renewal Assistance',
      package_id: null,
      licence_expiry_date: !expiryUnknown && expiryDate ? expiryDate : null,
      expiry_unknown: expiryUnknown || !expiryDate,
      source: urlSource?.trim() ? urlSource.trim().toLowerCase() : 'direct',
      campaign: urlCampaign?.trim() || null,
      message: notes.trim() || undefined,
    });

    setSubmitted({
      name: fullName.trim(),
      phone: mobile.trim(),
      expiryLabel: expiryUnknown || !expiryDate ? 'Expiry date unknown' : expiryDate,
    });
    setFullName('');
    setMobile('');
    setExpiryDate('');
    setExpiryUnknown(false);
    setNotes('');
  };

  const waHref = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `Hi GEM, I sent a licence renewal enquiry${submitted ? ` for ${submitted.name} (${submitted.phone})` : ''}. Please share the documents needed.`
  )}`;

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-[#071e40] flex flex-col">
      {/* Public Navigation (node 28:36193) */}
      <header className="bg-[#dde9f8] border-b border-[#c6daf6] sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-[18px] flex items-center justify-between gap-4">
          <Link to="/">
            <BrandLockup />
          </Link>
          <nav className="flex items-center gap-5 sm:gap-6 text-[13px] sm:text-[14px]">
            <Link to="/" className="font-semibold text-[#071e40] hover:text-[#042d65]">
              Home
            </Link>
            <Link to="/videos" className="font-semibold text-[#071e40] hover:text-[#042d65]">
              Videos
            </Link>
            <span className="font-bold text-[#042d65]">Licence Renewal</span>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-[120px] py-10 lg:py-12 flex flex-col gap-7">
        <div className="flex flex-col gap-2 max-w-2xl">
          <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#042d65]">
            PUBLIC SERVICE  /  NO LOGIN NEEDED
          </p>
          <h1 className="text-[34px] sm:text-[50px] font-bold leading-[1.15] text-[#071e40]">
            Licence renewal assistance
          </h1>
          <p className="text-[16px] text-[#435878] leading-[1.45]">
            Send a short request to GEM. You don’t need to enrol in driving lessons.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* Left Form / Received Card */}
          <div className="flex-1 w-full bg-white border border-[#d5e1f0] rounded-[14px] p-6 sm:p-7">
            {submitted ? (
              <div className="flex flex-col gap-4 items-start">
                <div className="w-12 h-12 rounded-full bg-[#dde9f8] text-[#042d65] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-[22px] font-semibold text-[#071e40]">
                  Renewal enquiry received
                </h2>
                <p className="text-[14px] text-[#435878] leading-[1.45]">
                  Thank you, <strong className="text-[#071e40]">{submitted.name}</strong> ({submitted.phone} ·{' '}
                  {submitted.expiryLabel}). Our team will call you about required documents and next steps.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a href={waHref} target="_blank" rel="noopener noreferrer">
                    <Button variant="primary">Message on WhatsApp</Button>
                  </a>
                  <Button variant="outline" onClick={() => setSubmitted(null)}>
                    Send another request
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                <h2 className="text-[22px] font-semibold text-[#071e40]">Your details</h2>

                {error && (
                  <div className="p-3 rounded-[8px] bg-[#fde9e8] border border-[#f4c7c5] text-[12px] text-[#9d3439] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="renewal-name" className="text-[12px] font-semibold text-[#071e40]">
                      Full name
                    </label>
                    <input
                      id="renewal-name"
                      type="text"
                      placeholder="Kavitha Shetty"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="dd-input px-3 w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="renewal-phone" className="text-[12px] font-semibold text-[#071e40]">
                      Mobile number
                    </label>
                    <input
                      id="renewal-phone"
                      type="tel"
                      placeholder="+91 90000 01424"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="dd-input px-3 w-full"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="renewal-expiry" className="text-[12px] font-semibold text-[#071e40]">
                    Current licence expiry date (if known)
                  </label>
                  <input
                    id="renewal-expiry"
                    type="date"
                    disabled={expiryUnknown}
                    value={expiryDate}
                    onChange={(e) => {
                      setExpiryDate(e.target.value);
                      if (e.target.value) setExpiryUnknown(false);
                    }}
                    className="dd-input px-3 w-full disabled:opacity-50"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next = !expiryUnknown;
                    setExpiryUnknown(next);
                    if (next) setExpiryDate('');
                  }}
                  className={`flex items-center gap-2.5 p-2.5 rounded-[8px] border text-left transition cursor-pointer ${
                    expiryUnknown
                      ? 'bg-[#b7cef2] border-[#9bbbe9] text-[#071e40]'
                      : 'bg-[#f4f7fc] border-[#d5e1f0] text-[#071e40]'
                  }`}
                >
                  <span
                    className={`w-[22px] h-[22px] rounded-[5px] flex items-center justify-center border shrink-0 ${
                      expiryUnknown
                        ? 'bg-[#042d65] border-[#042d65] text-white'
                        : 'bg-white border-[#d5e1f0]'
                    }`}
                  >
                    {expiryUnknown && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span className="text-[14px] font-medium">I don’t know my expiry date</span>
                </button>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="renewal-notes" className="text-[12px] font-semibold text-[#071e40]">
                    Notes (optional)
                  </label>
                  <input
                    id="renewal-notes"
                    type="text"
                    placeholder="Please call about the documents I’ll need."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="dd-input px-3 w-full"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button type="submit" variant="primary">
                    Send renewal enquiry
                  </Button>
                  <a href={`tel:${phone.replace(/\s+/g, '')}`}>
                    <Button variant="outline">Call {phone}</Button>
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Right Info Panel (node 28:36217) */}
          <aside className="w-full lg:w-[344px] shrink-0 bg-[#dde9f8] border border-[#c6daf6] rounded-[12px] p-6 flex flex-col gap-3">
            <h2 className="text-[19px] font-semibold text-[#071e40]">What happens next?</h2>
            <p className="text-[14px] text-[#435878] leading-[1.45]">
              The GEM team will call about documents and next steps. This form is only an enquiry; it does not renew your licence.
            </p>
            <p className="text-[13px] font-semibold text-[#042d65]">
              No training package or student login is required.
            </p>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#dde9f8] border-t border-[#c6daf6]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <BrandLockup compact />
          <div className="flex items-center gap-5">
            <p className="text-[13px] text-[#435878]">{serviceArea}</p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#435878] hover:text-[#042d65]"
            >
              <span>Staff Login</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
