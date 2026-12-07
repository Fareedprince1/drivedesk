import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, Video } from 'lucide-react';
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
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=${muted ? 1 : 0}&playsinline=1&rel=0`;
  }
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&muted=${muted ? 1 : 0}&playsinline=1`;
  }
  return null;
}

/**
 * Matches `GEM • Player / School video 02 / Desktop` (9:16 portrait stage) & Fullscreen mode.
 */
export const VideoPlayerPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();

  const videos = db.getVideos(false);
  const video = videos.find((v) => v.id === videoId) || videos[0];

  const isPortrait = (video?.orientation || 'portrait') === 'portrait';
  const totalSeconds = parseDurationSeconds(video?.duration || '0:48');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const embedUrl = getEmbedAutoplayUrl(video?.videoUrl, isMuted);
  const isEmbed = Boolean(embedUrl);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Automatically start playback when opening/switching a video (fallback to muted if browser blocks unmuted autoplay)
  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(true);

    if (!video?.videoUrl || isEmbed) return;
    const el = videoRef.current;
    if (!el) return;

    el.currentTime = 0;
    const attemptPlay = async () => {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        el.muted = true;
        setIsMuted(true);
        try {
          await el.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    };
    attemptPlay();
  }, [video?.id, video?.videoUrl, isEmbed]);

  // Simulated timer when auto-playing placeholder clips without a videoUrl
  useEffect(() => {
    if (!isPlaying || video?.videoUrl) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => (prev + 1 >= totalSeconds ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSeconds, video?.videoUrl]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  if (!video) {
    return (
      <div className="min-h-screen bg-[#effbfa] flex flex-col items-center justify-center p-6 text-center gap-4">
        <p className="text-[18px] font-semibold text-[#14383b]">Video not found.</p>
        <Link to="/videos">
          <Button variant="primary">Back to video gallery</Button>
        </Link>
      </div>
    );
  }

  const togglePlay = () => {
    if (video.videoUrl && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }
    setIsPlaying((prev) => !prev);
  };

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
  const numStr = String(video.order).padStart(2, '0');

  return (
    <div className="min-h-screen bg-[#effbfa] text-[#14383b] flex flex-col">
      {/* Player Navigation (node 28:1532) */}
      <header className="bg-[#d4f3f1] border-b border-[#bde7e4]">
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
          <p className="text-[11px] font-bold tracking-[1.2px] uppercase text-[#11656b]">
            GEM LESSON LIBRARY  /  VIDEO {numStr}
          </p>
          <h1 className="text-[28px] sm:text-[38px] font-bold leading-[1.2] text-[#14383b]">
            {video.title}
          </h1>
        </div>

        {/* Media Stage & Controls (node 28:1543) */}
        <div
          ref={stageRef}
          className={`bg-[#14383b] rounded-[14px] p-4 sm:p-[18px] flex flex-col items-center gap-3 w-full ${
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
                    className="w-full h-full border-0"
                  />
                ) : (
                  <video
                    ref={videoRef}
                    src={video.videoUrl}
                    poster={video.posterUrl}
                    autoPlay
                    playsInline
                    muted={isMuted}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onEnded={() => setIsPlaying(false)}
                    onClick={togglePlay}
                    className="w-full h-full object-cover cursor-pointer"
                  />
                )}
              </div>
            ) : (
              <div
                onClick={togglePlay}
                className={`rounded-[8px] flex flex-col items-center justify-center text-center p-4 gap-2 cursor-pointer transition-all ${
                  isPortrait
                    ? `${isFullscreen ? 'h-[78vh]' : 'h-[432px]'} aspect-[9/16] bg-[#d4f3f1] text-[#14383b]`
                    : `${isFullscreen ? 'w-full max-w-5xl' : 'w-full max-w-[768px]'} aspect-video bg-[#11656b] text-white`
                }`}
              >
                <Video className={`w-11 h-11 opacity-90 ${isPlaying ? 'animate-pulse' : ''}`} />
                <p className="text-[18px] sm:text-[20px] font-semibold">{video.title}</p>
                <p
                  className={`text-[11px] font-bold tracking-[0.8px] ${
                    isPortrait ? 'text-[#11656b]' : 'text-white'
                  }`}
                >
                  ORIGINAL {isPortrait ? '9:16' : '16:9'}
                </p>
                <p className="text-[12px] opacity-80">
                  {isPlaying ? 'Auto-playing preview…' : 'Paused — click to resume'}
                </p>
              </div>
            )}
          </div>

          {/* Timeline Track */}
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              const nextSec = ratio * totalSeconds;
              setCurrentTime(nextSec);
              if (videoRef.current) videoRef.current.currentTime = nextSec;
            }}
            className="w-full h-1.5 bg-[#11656b]/40 rounded-full overflow-hidden cursor-pointer"
          >
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-[#9adfda] transition-all"
            />
          </div>

          {/* Playback Controls Row */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              {/* GEM / Playback control */}
              <button
                type="button"
                onClick={togglePlay}
                className="bg-[#effbfa] border border-[#d6e7e6] rounded-[8px] px-3 py-2 flex items-center gap-2 text-[13px] font-semibold text-[#14383b] hover:bg-[#d4f3f1] cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 text-[#11656b]" /> : <Play className="w-4 h-4 text-[#11656b]" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              {/* GEM / Sound control */}
              <button
                type="button"
                onClick={toggleSound}
                className="bg-[#effbfa] border border-[#d6e7e6] rounded-[8px] px-3 py-2 flex items-center gap-2 text-[13px] font-semibold text-[#14383b] hover:bg-[#d4f3f1] cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-[#11656b]" /> : <Volume2 className="w-4 h-4 text-[#11656b]" />}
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
                className="bg-[#effbfa] border border-[#d6e7e6] rounded-[8px] px-3 py-2 flex items-center gap-1.5 text-[13px] font-semibold text-[#14383b] hover:bg-[#d4f3f1] cursor-pointer"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span>{isFullscreen ? 'Exit full screen' : 'Full screen'}</span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-[13px] text-[#48686b]">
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
