import React from 'react';
import { Link } from 'react-router-dom';
import { db } from '../lib/storage';
import { BrandLockup } from '../components/common/BrandLockup';
import { VideoPoster } from '../components/landing/VideoPoster';

/**
 * Dedicated public Video Gallery page (`GEM • Video gallery / Desktop` & `Mobile`).
 * Displays all published school videos continuously playing in 9:16 portrait format.
 */
export const VideoGalleryPage: React.FC = () => {
  const videos = db.getVideos(true);
  const config = db.getLandingConfig();
  const serviceArea = config?.operatingDays || 'Ballari · Toranagallu · Vaddu · JSW Township';

  return (
    <div className="min-h-screen bg-[#effbfa] text-[#14383b] flex flex-col">
      {/* Public Navigation (node 28:746) */}
      <header className="bg-[#d4f3f1] border-b border-[#bde7e4] sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-[18px] flex items-center justify-between gap-4">
          <Link to="/">
            <BrandLockup />
          </Link>
          <nav className="flex items-center gap-5 sm:gap-6 text-[13px] sm:text-[14px]">
            <Link to="/" className="font-semibold text-[#14383b] hover:text-[#11656b]">
              Home
            </Link>
            <span className="font-bold text-[#11656b]">Videos</span>
            <Link to="/licence-renewal" className="font-semibold text-[#14383b] hover:text-[#11656b]">
              Licence Renewal
            </Link>
          </nav>
        </div>
      </header>

      {/* Gallery Body */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-[120px] py-10 lg:py-16 flex flex-col gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#11656b]">
            WATCH BEFORE YOU DRIVE
          </p>
          <h1 className="text-[34px] sm:text-[50px] font-bold leading-[1.15] text-[#14383b]">
            Driving lesson videos
          </h1>
          <p className="text-[15px] sm:text-[16px] text-[#48686b] leading-[1.45]">
            Browse {videos.length} lesson clips playing automatically in 9:16 portrait format.
          </p>
        </div>

        <p className="text-[12px] font-bold text-[#11656b] tracking-[0.8px]">
          ALL VIDEOS &nbsp;/&nbsp; {videos.length}
        </p>

        {videos.length === 0 ? (
          <div className="bg-white border border-[#d6e7e6] rounded-[14px] p-10 text-center text-[14px] text-[#48686b]">
            No published videos yet. Check back soon or contact GEM for course details.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {videos.map((video) => (
              <div
                key={video.id}
                className="bg-white border border-[#d6e7e6] rounded-[14px] p-3 flex flex-col gap-3 text-left"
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
                  <span className="text-[17px] font-semibold text-[#14383b] leading-[1.3] truncate">
                    {video.title}
                  </span>
                  <span className="text-[13px] font-semibold text-[#11656b] shrink-0">
                    {video.duration}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-[17px] font-semibold text-[#14383b] leading-[1.3] truncate">
                    {video.title}
                  </span>
                  <span className="text-[13px] font-semibold text-[#11656b] shrink-0">
                    {video.duration}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[12px] text-[#48686b] leading-[1.35]">
                  <span>
                    {video.orientation === 'landscape' ? 'Landscape (16:9)' : 'Portrait (9:16)'} ·{' '}
                    {video.videoUrl ? 'Continuous loop' : 'Demo clip'}
                  </span>
                  <Link
                    to={`/videos/${video.id}`}
                    className="font-semibold text-[#11656b] hover:underline shrink-0"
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
      <footer className="bg-[#d4f3f1] border-t border-[#bde7e4]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <BrandLockup compact />
          <p className="text-[13px] text-[#48686b]">{serviceArea}</p>
        </div>
      </footer>
    </div>
  );
};
