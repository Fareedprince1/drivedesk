import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Volume2, VolumeX, Maximize2, Minimize2, Video } from 'lucide-react';
import { db } from '../lib/storage';
import { BrandLockup } from '../components/common/BrandLockup';
import { Button } from '../components/common/Button';

function parseDurationSeconds(durationStr: string): number {
  const parts = durationStr.split(':').map(Number);
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 48;
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function getEmbedAutoplayUrl(url?: string, muted = true): string | null {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=${muted ? 1 : 0}&loop=1&playlist=${ytMatch[1]}&controls=0&playsinline=1&rel=0`;
  }
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&muted=${muted ? 1 : 0}&loop=1&background=1&playsinline=1`;
  }
  return null;
}

/**
 * Matches `GEM • Player / School video 02 / Desktop` (9:16 portrait stage) & Fullscreen mode.
 * Videos always play continuously in an automatic loop with no manual play/pause control.
 */
export const VideoPlayerPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();

  const [videos, setVideos] = useState(() => db.getVideos(true));
  const video = videos.find((v) => v.id === videoId) || videos[0];

  useEffect(() => {
    const handleSync = () => setVideos(db.getVideos(true));
    window.addEventListener('storage', handleSync);
    window.addEventListener('drivedesk_sync_complete', handleSync);
    db.syncPublicCatalogFromCloud();
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('drivedesk_sync_complete', handleSync);
    };
  }, []);

  const isPortrait = (video?.orientation || 'portrait') === 'portrait';
  const totalSeconds = parseDurationSeconds(video?.duration || '0:48');
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const embedUrl = getEmbedAutoplayUrl(video?.videoUrl, isMuted);
  const isEmbed = Boolean(embedUrl);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Continuously play automatically when opening/switching a video (fall back to muted if browser blocks unmuted autoplay)
  useEffect(() => {
    setCurrentTime(0);

    if (!video?.videoUrl || isEmbed) return;
    const el = videoRef.current;
    if (!el) return;

    el.currentTime = 0;
    const attemptPlay = async () => {
      try {
        await el.play();
      } catch {
        el.muted = true;
        setIsMuted(true);
        el.play().catch(() => {});
      }
    };
    attemptPlay();
  }, [video?.id, video?.videoUrl, isEmbed]);

  // Continuous loop timer for placeholder clips without a videoUrl
  useEffect(() => {
    if (video?.videoUrl) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => (prev + 1 >= totalSeconds ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [totalSeconds, video?.videoUrl]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  if (!video) {
    return (
      <div className="min-h-screen bg-[#f4f7fc] flex flex-col items-center justify-center p-6 text-center gap-4">
        <p className="text-[18px] font-semibold text-[#071e40]">Video not found.</p>
        <Link to="/videos">
          <Button variant="primary">Back to video gallery</Button>
        </Link>
      </div>
    );
  }

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      try {
        await stageRef.current.requestFullscreen();
      } catch {
        setIsFullscreen((prev) => !prev);
      }
    } else {
      try {
        await document.exitFullscreen();
      } catch {
        setIsFullscreen(false);
      }
    }
  };

  const progressPct = totalSeconds > 0 ? Math.min(100, (currentTime / totalSeconds) * 100) : 0;
  if (!video) {
    return (
      <div className="min-h-screen bg-[#f4f7fc] text-[#071e40] flex flex-col">
        <header className="bg-[#dde9f8] border-b border-[#c6daf6]">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-4">
            <Link to="/">
              <BrandLockup />
            </Link>
            <Button variant="outline" onClick={() => navigate('/videos')}>
              Back to Videos
            </Button>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white border border-[#d5e1f0] rounded-[14px] p-8 max-w-md text-center space-y-3">
            <Video className="w-8 h-8 text-[#042d65] mx-auto" />
            <h1 className="text-[20px] font-bold">Video unavailable</h1>
            <p className="text-[13px] text-[#435878]">
              This lesson video is currently unpublished or unavailable.
            </p>
            <Button variant="primary" onClick={() => navigate('/videos')}>
              Browse Published Videos
            </Button>
          </div>
        </main>
      </div>
    );
  }
  const numStr = String(video.order).padStart(2, '0');

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-[#071e40] flex flex-col">
      {/* Player Navigation (node 28:1532) */}
      <header className="bg-[#dde9f8] border-b border-[#c6daf6]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-4">
          <Link to="/">
            <BrandLockup />
          </Link>
          <Button variant="outline" onClick={() => navigate('/videos')}>
            Close player
          </Button>
        </div>
      </header>

      {/* Main Player Stage */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-[120px] py-8 lg:py-9 flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <p className="text-[11px] font-bold tracking-[1.2px] uppercase text-[#042d65]">
            GEM LESSON LIBRARY  /  VIDEO {numStr}
          </p>
          <h1 className="text-[28px] sm:text-[38px] font-bold leading-[1.2] text-[#071e40]">
            {video.title}
          </h1>
        </div>

        {/* Media Stage & Controls (node 28:1543) */}
        <div
          ref={stageRef}
          className={`bg-[#071e40] rounded-[14px] p-4 sm:p-[18px] flex flex-col items-center gap-3 w-full ${
            isFullscreen ? 'fixed inset-0 z-50 rounded-none justify-center p-6' : ''
          }`}
        >
          {/* Centered 9:16 Portrait (or 16:9 Landscape) Stage */}
          <div className="w-full flex items-center justify-center flex-1">
            {video.videoUrl ? (
              <div
                className={`relative rounded-[8px] overflow-hidden bg-black flex items-center justify-center ${
                  isPortrait
                    ? isFullscreen
                      ? 'aspect-[9/16] h-[80vh] max-w-full'
                      : 'aspect-[9/16] w-[240px] sm:w-[270px]'
                    : isFullscreen
                      ? 'aspect-video w-full max-w-5xl'
                      : 'aspect-video w-full max-w-[768px]'
                }`}
              >
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={video.title}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="w-full h-full border-0 pointer-events-none"
                  />
                ) : (
                  <video
                    ref={videoRef}
                    src={video.videoUrl}
                    poster={video.posterUrl}
                    autoPlay
                    loop
                    playsInline
                    muted={isMuted}
                    disablePictureInPicture
                    onPause={(e) => {
                      if (document.visibilityState === 'visible') {
                        e.currentTarget.play().catch(() => {});
                      }
                    }}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    className="w-full h-full object-cover pointer-events-none select-none"
                  />
                )}
              </div>
            ) : (
              <div
                className={`rounded-[8px] flex flex-col items-center justify-center text-center p-4 gap-2 select-none ${
                  isPortrait
                    ? `${isFullscreen ? 'h-[78vh]' : 'h-[432px]'} aspect-[9/16] bg-[#dde9f8] text-[#071e40]`
                    : `${isFullscreen ? 'w-full max-w-5xl' : 'w-full max-w-[768px]'} aspect-video bg-[#042d65] text-white`
                }`}
              >
                <Video className="w-11 h-11 opacity-90 animate-pulse" />
                <p className="text-[18px] sm:text-[20px] font-semibold">{video.title}</p>
                <p
                  className={`text-[11px] font-bold tracking-[0.8px] ${
                    isPortrait ? 'text-[#042d65]' : 'text-white'
                  }`}
                >
                  ORIGINAL {isPortrait ? '9:16' : '16:9'}
                </p>
                <p className="text-[12px] opacity-80">Continuous lesson preview…</p>
              </div>
            )}
          </div>

          {/* Continuous Progress Track */}
          <div className="w-full h-1.5 bg-[#042d65]/40 rounded-full overflow-hidden">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-[#b7cef2] transition-all"
            />
          </div>

          {/* Playback Controls Row (Sound & Fullscreen only; playback runs continuously) */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              {/* GEM / Sound control */}
              <button
                type="button"
                onClick={toggleSound}
                className="bg-[#f4f7fc] border border-[#d5e1f0] rounded-[8px] px-3 py-2 flex items-center gap-2 text-[13px] font-semibold text-[#071e40] hover:bg-[#dde9f8] cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-[#042d65]" /> : <Volume2 className="w-4 h-4 text-[#042d65]" />}
                <span>{isMuted ? 'Muted' : 'Sound on'}</span>
              </button>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <span className="text-[13px] text-white font-mono">
                {formatSeconds(currentTime)} / {video.duration}
              </span>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="bg-[#f4f7fc] border border-[#d5e1f0] rounded-[8px] px-3 py-2 flex items-center gap-1.5 text-[13px] font-semibold text-[#071e40] hover:bg-[#dde9f8] cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span>{isFullscreen ? 'Exit full screen' : 'Full screen'}</span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-[13px] text-[#435878]">
          {isPortrait ? 'Portrait (9:16)' : 'Landscape (16:9)'} &nbsp;·&nbsp; {video.duration} &nbsp;·&nbsp;{' '}
          {video.description || 'Playback preview'}
        </p>

        <div>
          <Button
            variant="primary"
            onClick={() =>
              navigate(`/contact?source=video_gallery&campaign=${encodeURIComponent(video.id)}`)
            }
          >
            Enquire about training
          </Button>
        </div>
      </main>
    </div>
  );
};
