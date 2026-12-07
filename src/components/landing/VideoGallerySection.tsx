import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { SchoolVideoItem } from '../../types';
import { Button } from '../common/Button';
import { VideoPoster } from './VideoPoster';

interface VideoGallerySectionProps {
  videos: SchoolVideoItem[];
}

/**
 * Homepage "Watch our driving lessons" section (node 28:559), displaying up to 3 featured
 * published videos in 9:16 portrait format and linking to the full `/videos` library.
 */
export const VideoGallerySection: React.FC<VideoGallerySectionProps> = ({ videos }) => {
  const navigate = useNavigate();

  const publishedVideos = (videos || []).filter((v) => v.status === 'published');
  if (publishedVideos.length === 0) return null;

  const featured = publishedVideos.filter((v) => v.featuredOnHomepage).slice(0, 3);
  const displayList = featured.length > 0 ? featured : publishedVideos.slice(0, 3);

  return (
    <section id="videos" className="bg-[#d4f3f1] text-[#14383b] scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-[120px] py-14 lg:py-[68px] flex flex-col gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#11656b]">
            GEM LESSON LIBRARY
          </p>
          <h2 className="text-[32px] sm:text-[42px] font-bold leading-[1.2] text-[#14383b]">
            Watch our driving lessons
          </h2>
          <p className="text-[16px] leading-[1.45] text-[#48686b]">
            See how lessons are structured, from first moves to everyday driving.
          </p>
        </div>

        {/* 3 Featured 9:16 Portrait Video Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-[960px]">
          {displayList.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => navigate(`/videos/${video.id}`)}
              className="bg-white border border-[#d6e7e6] rounded-[14px] p-3 flex flex-col gap-3 text-left hover:border-[#11656b] transition-colors cursor-pointer"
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
                <span className="text-[18px] font-semibold text-[#14383b] leading-[1.3] truncate">
                  {video.title}
                </span>
                <span className="text-[13px] font-semibold text-[#11656b] shrink-0">
                  {video.duration}
                </span>
              </div>
              <p className="text-[12px] text-[#48686b] leading-[1.35]">
                {video.orientation === 'landscape' ? 'Landscape (16:9)' : 'Portrait (9:16)'} ·{' '}
                {video.videoUrl ? 'Lesson video' : 'Demo placeholder'}
              </p>
            </button>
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
