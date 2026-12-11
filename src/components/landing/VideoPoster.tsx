import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { VideoOrientation } from '../../types';

interface VideoPosterProps {
  order: number;
  orientation?: VideoOrientation;
  posterUrl?: string;
  videoUrl?: string;
  autoPlayPreview?: boolean;
  title?: string;
  compact?: boolean;
  /** When true, renders true 9:16 portrait card aspect ratio (or 16:9 for landscape). */
  enforceAspectRatio?: boolean;
}

function isDirectVideoFile(url?: string): boolean {
  if (!url) return false;
  return !/(youtube\.com|youtu\.be|vimeo\.com)/i.test(url);
}

/**
 * Matches `GEM / Video poster / Portrait` (9:16) and `GEM / Video poster / Landscape` (16:9)
 * from `03 — Shared Components`. Defaults to 9:16 portrait format.
 */
export const VideoPoster: React.FC<VideoPosterProps> = ({
  order,
  orientation = 'portrait',
  posterUrl,
  videoUrl,
  autoPlayPreview = false,
  title,
  compact = false,
  enforceAspectRatio = true,
}) => {
  const numStr = String(order).padStart(2, '0');
  const isPortrait = orientation === 'portrait';
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!autoPlayPreview || !isDirectVideoFile(videoUrl)) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
        }
      },
      { rootMargin: '250px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [autoPlayPreview, videoUrl]);

  useEffect(() => {
    if (!inView || !autoPlayPreview || !isDirectVideoFile(videoUrl)) return;
    const el = videoElRef.current;
    if (!el) return;
    el.muted = true;
    el.play().catch(() => {});
  }, [inView, autoPlayPreview, videoUrl]);

  const aspectClass = !enforceAspectRatio
    ? isPortrait
      ? 'h-[179px] w-full'
      : 'h-[179px] w-full'
    : isPortrait
      ? 'aspect-[9/16] w-full'
      : 'aspect-[16/9] w-full';

  if (autoPlayPreview && isDirectVideoFile(videoUrl)) {
    return (
      <div
        ref={containerRef}
        className={`relative overflow-hidden rounded-[10px] border border-[#d5e1f0] bg-[#071e40] select-none ${aspectClass}`}
      >
        <video
          ref={videoElRef}
          src={inView ? videoUrl : undefined}
          poster={posterUrl}
          autoPlay={inView}
          muted
          loop
          playsInline
          preload={inView ? 'metadata' : 'none'}
          disablePictureInPicture
          onCanPlay={(e) => {
            if (e.currentTarget.paused) {
              e.currentTarget.play().catch(() => {});
            }
          }}
          onPause={(e) => {
            if (document.visibilityState === 'visible') {
              e.currentTarget.play().catch(() => {});
            }
          }}
          aria-label={title || `School video ${numStr}`}
          className="w-full h-full object-cover pointer-events-none"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071e40]/65 via-transparent to-[#071e40]/25" />
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between text-white text-[10px] font-bold tracking-[0.8px]">
          <span>GEM  /  LESSON LIBRARY</span>
          <span>{isPortrait ? '9:16' : '16:9'}</span>
        </div>
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <span className="text-[40px] font-bold leading-none text-white">{numStr}</span>
          <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#042d65] text-[10px] font-bold uppercase tracking-[0.6px] shadow-xs">
            Playing
          </span>
        </div>
      </div>
    );
  }

  if (posterUrl) {
    return (
      <div
        className={`relative overflow-hidden rounded-[10px] border border-[#d5e1f0] bg-[#071e40] group ${aspectClass}`}
      >
        <img
          src={posterUrl}
          alt={title || `School video ${numStr}`}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071e40]/70 via-transparent to-[#071e40]/30" />
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-white text-[10px] font-bold tracking-[0.8px]">
          <span>GEM  /  LESSON LIBRARY</span>
          <span>{isPortrait ? '9:16' : '16:9'}</span>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <span className="text-[40px] font-bold leading-none text-white">{numStr}</span>
          <span className="w-11 h-11 rounded-full bg-white text-[#042d65] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-[10px] flex flex-col justify-between p-4 select-none group transition-colors ${aspectClass} ${
        isPortrait
          ? 'bg-[#b7cef2] text-[#071e40]'
          : 'bg-[#042d65] text-white'
      }`}
    >
      {/* Decorative road curves SVG */}
      <svg
        viewBox="0 0 128 128"
        fill="none"
        aria-hidden="true"
        className={`absolute bottom-2 right-2 pointer-events-none ${
          compact ? 'w-16 h-16' : 'w-32 h-32'
        } ${isPortrait ? 'text-[#042d65]/20' : 'text-white/15'}`}
      >
        <path
          d="M12 116C44 116 48 76 74 58C96 42 108 26 118 12"
          stroke="currentColor"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M12 116C44 116 48 76 74 58C96 42 108 26 118 12"
          stroke={isPortrait ? '#f4f7fc' : '#dde9f8'}
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
      </svg>

      {/* Metadata Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 font-bold">
        <span className={compact ? 'text-[9px]' : 'text-[10px] tracking-[0.7px]'}>
          GEM  /  LESSON LIBRARY
        </span>
        <span className={compact ? 'text-[10px]' : 'text-[11px]'}>
          {isPortrait ? '9:16' : '16:9'}
        </span>
      </div>

      {/* Bottom Number & Play Button */}
      <div className="relative z-10 flex items-end justify-between gap-2">
        <span
          className={`font-bold leading-none ${
            compact ? 'text-[28px]' : 'text-[52px]'
          }`}
        >
          {numStr}
        </span>
        <span
          className={`rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
            compact ? 'p-2' : 'p-3'
          } ${
            isPortrait
              ? 'bg-[#f4f7fc] text-[#042d65]'
              : 'bg-white text-[#042d65]'
          }`}
        >
          <Play className={`${compact ? 'w-3.5 h-3.5' : 'w-5 h-5'} fill-current ml-0.5`} />
        </span>
      </div>
    </div>
  );
};
