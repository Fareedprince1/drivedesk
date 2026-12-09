import React from 'react';
import { Link } from 'react-router-dom';
import type { SchoolVideoItem } from '../../types';
import { Button } from '../common/Button';
import { VideoPoster } from './VideoPoster';

interface VideoGallerySectionProps {
  videos: SchoolVideoItem[];
}

/**
 * Homepage "Watch our driving lessons" section (node 28:559), displaying up to 4 featured
 * published videos continuously looping in 9:16 portrait format and linking to `/videos`.
 */
export const VideoGallerySection: React.FC<VideoGallerySectionProps> = ({ videos }) => {
  const publishedVideos = (videos || []).filter((v) => v.status === 'published');
  if (publishedVideos.length === 0) return null;

  const featured = publishedVideos.filter((v) => v.featuredOnHomepage).slice(0, 4);
  const displayList = featured.length > 0 ? featured : publishedVideos.slice(0, 4);

  return (
    <section id="videos" className="bg-[#dde9f8] text-[#071e40] scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-14 lg:py-[68px] flex flex-col gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#042d65]">
            GEM LESSON LIBRARY
          </p>
          <h2 className="text-[32px] sm:text-[42px] font-bold leading-[1.2] text-[#071e40]">
            Watch our driving lessons
          </h2>
          <p className="text-[16px] leading-[1.45] text-[#435878]">
            See how lessons are structured, from first moves to everyday driving.
          </p>
        </div>

        {/* Up to 4 Featured 9:16 Portrait Continuous Looping Video Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-[1200px]">
          {displayList.map((video) => (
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
                <span className="text-[18px] font-semibold text-[#071e40] leading-[1.3] truncate">
                  {video.title}
                </span>
                <span className="text-[13px] font-semibold text-[#042d65] shrink-0">
                  {video.duration}
                </span>
              </div>
              <p className="text-[12px] text-[#435878] leading-[1.35]">
                {video.orientation === 'landscape' ? 'Landscape (16:9)' : 'Portrait (9:16)'} ·{' '}
                {video.videoUrl ? 'Continuous preview' : 'Demo preview'}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-1">
          <Link to="/videos">
            <Button variant="primary">View all videos</Button>
          </Link>
        </div>
      </div>
    </section>
  );
};
