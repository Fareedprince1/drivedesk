import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { LANDING_DATA } from '../../data/landingData';
import { useAuth } from '../../context/AuthContext';
import type { LandingPageConfig } from '../../types';
import { BrandLockup } from '../common/BrandLockup';
import { Button } from '../common/Button';

interface HeaderProps {
  onLoginClick?: () => void;
  config?: LandingPageConfig;
}

export const Header: React.FC<HeaderProps> = ({ onLoginClick, config }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const phone = config?.phone || LANDING_DATA.schoolInfo.phone;

  const hasPublishedOffers = (config?.offers || []).some(
    (o) =>
      o.status === 'published' &&
      (o.benefit_type !== 'fixed_discount' || (o.discount_amount && o.discount_amount > 0))
  );

  const navLinks = [
    ...(config?.sections?.courses !== false ? [{ label: 'Courses', href: '#courses' }] : []),
    ...(config?.sections?.offers !== false && hasPublishedOffers ? [{ label: 'Offers', href: '#offers' }] : []),
    ...(config?.sections?.videoGallery !== false ? [{ label: 'Videos', href: '/videos', isRoute: true }] : []),
    ...(config?.sections?.renewal !== false ? [{ label: 'Licence Renewal', href: '/licence-renewal', isRoute: true }] : []),
    ...(config?.sections?.faq !== false ? [{ label: 'FAQ', href: '#faq' }] : []),
    ...(config?.sections?.contact !== false ? [{ label: 'Contact', href: '#contact' }] : []),
  ];

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const targetElement = document.querySelector(href);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#dde9f8]/95 backdrop-blur-md border-b border-[#c6daf6]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-4 flex items-center justify-between gap-6">
        <a
          href="#hero"
          onClick={(e) => handleAnchorClick(e, '#hero')}
          className="focus:outline-none"
        >
          <BrandLockup />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) =>
            link.isRoute ? (
              <Link
                key={link.label}
                to={link.href}
                className="text-[13px] font-medium text-[#071e40] hover:text-[#042d65] transition-colors"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className="text-[13px] font-medium text-[#071e40] hover:text-[#042d65] transition-colors"
              >
                {link.label}
              </a>
            )
          )}

          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#042d65] hover:underline"
            >
              <span>Workspace</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <a
              href="/login"
              onClick={(e) => {
                if (onLoginClick) {
                  e.preventDefault();
                  onLoginClick();
                }
              }}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#435878] hover:text-[#042d65] transition-colors"
            >
              <span>Staff Login</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </nav>

        {/* Mobile Menu Trigger (matching GEM • Mobile navigation) */}
        <div className="lg:hidden flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="px-4 py-2.5 text-[13px]"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
          </Button>
        </div>
      </div>

      {/* Mobile Navigation Drawer (matching node 3:27 GEM • Mobile navigation) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#f4f7fc] border-t border-[#d5e1f0] px-5 py-5 space-y-2 shadow-lg animate-fade-in">
          <div className="flex flex-col divide-y divide-[#d5e1f0]">
            {navLinks.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-[15px] font-medium text-[#071e40] hover:text-[#042d65]"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className="py-3.5 text-[15px] font-medium text-[#071e40] hover:text-[#042d65]"
                >
                  {link.label}
                </a>
              )
            )}
          </div>

          <div className="pt-4 flex flex-col gap-2.5">
            <a href={`tel:${phone}`}>
              <Button variant="outline" fullWidth>
                Call {phone}
              </Button>
            </a>
            {isAuthenticated ? (
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" fullWidth>
                  Open DriveDesk Workspace
                </Button>
              </Link>
            ) : (
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLoginClick?.();
                }}
              >
                Staff Login ↗
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
