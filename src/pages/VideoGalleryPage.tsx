import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../lib/storage';
import { BrandLockup } from '../components/common/BrandLockup';
import { VideoPoster } from '../components/landing/VideoPoster';

/**
 * Dedicated public Video Gallery page (`GEM • Video gallery / Desktop` & `Mobile`).
 * Displays all published school videos continuously playing in 9:16 portrait format.
 */
export const VideoGalleryPage: React.FC = () => {
  const [videos, setVideos] = useState(() => db.getVideos(true));
  const [config, setConfig] = useState(() => db.getLandingConfig());
  const serviceArea = config?.operatingDays || 'Ballari · Toranagallu · Vaddu · JSW Township';

  useEffect(() => {
    const handleSync = () => {
      setVideos(db.getVideos(true));
      setConfig(db.getLandingConfig());
    };
    window.addEventListener('storage', handleSync);
    window.addEventListener('drivedesk_sync_complete', handleSync);
    db.syncPublicCatalogFromCloud();
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('drivedesk_sync_complete', handleSync);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-[#071e40] flex flex-col">
      {/* Public Navigation (node 28:746) */}
      <header className="bg-[#dde9f8] border-b border-[#c6daf6] sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-[18px] flex items-center justify-between gap-4">
          <Link to="/">
            <BrandLockup />
          </Link>
          <nav className="flex items-center gap-5 sm:gap-6 text-[13px] sm:text-[14px]">
            <Link to="/" className="font-semibold text-[#071e40] hover:text-[#042d65]">
              Home
            </Link>
            <span className="font-bold text-[#042d65]">Videos</span>
            <Link to="/licence-renewal" className="font-semibold text-[#071e40] hover:text-[#042d65]">
              Licence Renewal
            </Link>
          </nav>
        </div>
      </header>

      {/* Gallery Body */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-[120px] py-10 lg:py-16 flex flex-col gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#042d65]">
            WATCH BEFORE YOU DRIVE
          </p>
          <h1 className="text-[34px] sm:text-[50px] font-bold leading-[1.15] text-[#071e40]">
            Driving lesson videos
          </h1>
          <p className="text-[15px] sm:text-[16px] text-[#435878] leading-[1.45]">
            Browse {videos.length} lesson clips playing automatically in 9:16 portrait format.
          </p>
        </div>

        <p className="text-[12px] font-bold text-[#042d65] tracking-[0.8px]">
          ALL VIDEOS &nbsp;/&nbsp; {videos.length}
        </p>

        {videos.length === 0 ? (
          <div className="bg-white border border-[#d5e1f0] rounded-[14px] p-10 text-center text-[14px] text-[#435878]">
            No published videos yet. Check back soon or contact GEM for course details.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {videos.map((video) => (
              <div
                key={video.id}
                className="bg-white border border-[#d5e1f0] rounded-[14px] p-3 flex flex-col gap-3 text-left"
              >
                <VideoPoster
                  order={video.order}
                  orientation={video.orientation || 'portrait'}
                  posterUrl={video.posterUrl}
                  videoUrl={video.videoUrl}
                  autoPlayPreview
                  title={video.title}
                  enforceAspectRatio
                />
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-[17px] font-semibold text-[#071e40] leading-[1.3] truncate">
                    {video.title}
                  </span>
                  <span className="text-[13px] font-semibold text-[#042d65] shrink-0">
                    {video.duration}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[12px] text-[#435878] leading-[1.35]">
                  <span>
                    {video.orientation === 'landscape' ? 'Landscape (16:9)' : 'Portrait (9:16)'} ·{' '}
                    {video.videoUrl ? 'Continuous loop' : 'Demo clip'}
                  </span>
                  <Link
                    to={`/videos/${video.id}`}
                    className="font-semibold text-[#042d65] hover:underline shrink-0"
                  >
                    Expand →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#dde9f8] border-t border-[#c6daf6]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <BrandLockup compact />
          <p className="text-[13px] text-[#435878]">{serviceArea}</p>
        </div>
      </footer>
    </div>
  );
};
