// src/components/VideoPlayer.jsx
import { useEffect, useRef, useState } from "react";
import { FiRepeat } from "react-icons/fi";
import { GoMirror } from "react-icons/go";
import { IoPause, IoPlay } from "react-icons/io5";
import { MdSpeed } from "react-icons/md";
import { RxEnterFullScreen, RxExitFullScreen } from "react-icons/rx";

const LOOP_DURATION = 10;

function formatTime(seconds = 0) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export default function VideoPlayer({ videoUrl, imageUrl }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const loopRangeRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSequenceLoop, setIsSequenceLoop] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMirrored, setIsMirrored] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [controlsActivity, setControlsActivity] = useState(0);

  useEffect(() => {
    const video = videoRef.current;

    const handleFullscreenChange = () => {
      const active = Boolean(
        document.fullscreenElement || video?.webkitDisplayingFullscreen,
      );
      setIsFullscreen(active);
      if (active) {
        setShowControls(true);
        setControlsActivity((activity) => activity + 1);
      }
    };

    const handleWebkitBegin = () => {
      setIsFullscreen(true);
      setShowControls(true);
      setControlsActivity((activity) => activity + 1);
    };

    const handleWebkitEnd = () => {
      setIsFullscreen(false);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    video?.addEventListener("webkitbeginfullscreen", handleWebkitBegin);
    video?.addEventListener("webkitendfullscreen", handleWebkitEnd);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      video?.removeEventListener("webkitbeginfullscreen", handleWebkitBegin);
      video?.removeEventListener("webkitendfullscreen", handleWebkitEnd);
    };
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.loop = false;
    }
  }, [isSequenceLoop]);

  useEffect(() => {
    if (!isPlaying) return;

    const hideControlsTimeout = setTimeout(() => setShowControls(false), 3000);

    return () => clearTimeout(hideControlsTimeout);
  }, [isPlaying, controlsActivity]);

  const resetControlsFade = () => {
    setShowControls(true);
    setControlsActivity((activity) => activity + 1);
  };

  const togglePlay = (e) => {
    e?.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch((err) => {
        console.error("Kunne ikke starte videoafspilning:", err);
      });
    } else {
      video.pause();
    }
  };

  const skipBy = (e, deltaSeconds) => {
    e?.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    const nextTime = Math.min(
      Math.max(0, video.currentTime + deltaSeconds),
      duration || video.duration || 0,
    );
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    const video = videoRef.current;
    if (video) {
      video.currentTime = nextTime;
    }
    setCurrentTime(nextTime);
  };

  const toggleSequenceLoop = (e) => {
    e?.stopPropagation();
    const video = videoRef.current;

    if (isSequenceLoop) {
      setIsSequenceLoop(false);
      loopRangeRef.current = null;
      return;
    }

    if (!video) return;

    const total = duration || video.duration || 0;
    const now = video.currentTime || 0;

    const endSec = total > 0 ? Math.min(now, total) : now;
    const startSec = Math.max(0, endSec - LOOP_DURATION);

    loopRangeRef.current = { start: startSec, end: endSec };
    setIsSequenceLoop(true);

    video.currentTime = startSec;
    setCurrentTime(startSec);

    if (video.paused) {
      video.play().catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const now = video.currentTime || 0;
    const range = loopRangeRef.current;

    if (isSequenceLoop && range && now >= range.end - 0.1) {
      video.currentTime = range.start;
      setCurrentTime(range.start);
      if (video.paused) {
        video.play().catch(() => {});
      }
      return;
    }

    setCurrentTime(now);
  };

  const cycleSpeed = (e) => {
    e?.stopPropagation();
    const speeds = [0.25, 0.5, 0.75, 1];
    const nextSpeed =
      speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(nextSpeed);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextSpeed;
    }
  };

  const toggleMirror = (e) => {
    e?.stopPropagation();
    setIsMirrored((prev) => !prev);
  };

  const handlePlayerClick = () => {
    if (isPlaying) {
      setShowControls((prev) => !prev);
      setControlsActivity((activity) => activity + 1);
    } else {
      resetControlsFade();
    }
  };

  const enterNativeFullscreen = async (video) => {
    if (!video?.webkitEnterFullscreen) return;
    if (video.paused) {
      await video.play().catch(() => {});
    }
    video.webkitEnterFullscreen();
  };

  const toggleFullscreen = async (e) => {
    e?.stopPropagation();
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container && !video) return;

    try {
      const isCurrentlyFullscreen = Boolean(
        document.fullscreenElement || video?.webkitDisplayingFullscreen,
      );

      if (isCurrentlyFullscreen) {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (video?.webkitExitFullscreen) {
          video.webkitExitFullscreen();
        }
        screen.orientation?.unlock?.();
        return;
      }

      if (container?.requestFullscreen) {
        await container.requestFullscreen();
      } else if (video?.requestFullscreen) {
        await video.requestFullscreen();
      } else if (video?.webkitEnterFullscreen) {
        await enterNativeFullscreen(video);
      }

      if (screen.orientation?.lock) {
        await screen.orientation
          .lock(isPortrait ? "portrait" : "landscape")
          .catch(() => {});
      }
    } catch {
      if (video?.webkitEnterFullscreen) {
        await enterNativeFullscreen(video);
      } else if (video?.requestFullscreen) {
        await video.requestFullscreen().catch(() => {});
      }
    }
  };

  if (!videoUrl) {
    return (
      <div>
        <p>Denne video er ikke tilgængelig</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} onClick={handlePlayerClick} className="relative">
      <video
        ref={videoRef}
        src={videoUrl}
        poster={imageUrl}
        playsInline
        webkitPlaysInline
        webkit-playsinline="true"
        preload="metadata"
        onPlay={() => {
          setIsPlaying(true);
          setShowControls(true);
        }}
        onPause={() => {
          setIsPlaying(false);
          setShowControls(true);
        }}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => {
          const video = videoRef.current;
          if (!video) return;

          setDuration(video.duration || 0);
          setIsPortrait(video.videoHeight > video.videoWidth);
        }}
        muted
        volume={0}
        className={`w-full relative z-0 ${
          isFullscreen ? "h-full object-contain" : "aspect-video object-cover"
        } ${isMirrored ? "-scale-x-100" : ""}`}
      />
      <div
        onClickCapture={resetControlsFade}
        onClick={(e) => {
          e.stopPropagation();
        }}
        className={`z-10 transition-opacity duration-300 ${
          showControls ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {/* Topbjælke */}
        {(isPlaying || isFullscreen) && (
          <div className="absolute top-1 right-1 flex gap-3 z-20">
            <button
              type="button"
              onClick={toggleSequenceLoop}
              aria-label={
                isSequenceLoop
                  ? "Slå 10 sekunders sekvens-loop fra"
                  : "Gentag de seneste 10 sekunder"
              }
              className={`p-3 bg-dark3 rounded-full touch-manipulation select-none ${isSequenceLoop ? "text-green" : "text-gray"}`}
            >
              <FiRepeat size={24} />
            </button>

            <button
              type="button"
              onClick={toggleMirror}
              aria-label={
                isMirrored ? "Slå spejlvending fra" : "Spejlvend video"
              }
              className={`p-3 bg-dark3 rounded-full touch-manipulation select-none ${isMirrored ? "text-green" : "text-gray"}`}
            >
              <GoMirror size={24} />
            </button>
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={cycleSpeed}
                aria-label="Afspilningshastighed"
                className={`p-3 bg-dark3 rounded-full touch-manipulation select-none ${
                  playbackRate === 1 ? "text-gray" : "text-green font-semibold"
                }`}
              >
                <MdSpeed size={24} />
              </button>
              {playbackRate !== 1 && (
                <span className="absolute text-sm top-7.5">{playbackRate}</span>
              )}
            </div>
          </div>
        )}

        {/* Midterbjælke */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-6 z-20">
          <button
            type="button"
            onClick={(e) => skipBy(e, -10)}
            aria-label="Spol 10 sekunder tilbage"
            className="text-md p-3 bg-dark3 rounded-full aspect-square touch-manipulation select-none"
          >
            -10
          </button>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Sæt på pause" : "Afspil"}
            className="flex items-center justify-center aspect-square p-3 bg-dark3 rounded-full touch-manipulation select-none"
          >
            {isPlaying ? (
              <IoPause size={40} />
            ) : (
              <IoPlay size={40} className="" />
            )}
          </button>
          <button
            type="button"
            onClick={(e) => skipBy(e, +10)}
            aria-label="Spol 10 sekunder frem"
            className="text-md p-3 bg-dark3 rounded-full aspect-square touch-manipulation select-none"
          >
            +10
          </button>
        </div>

        {/* Bundbjælke */}
        <div className="absolute bottom-0 w-full px-4 z-20">
          <div className="flex justify-between items-end">
            <span
              className={`filter-[drop-shadow(0_2px_2px_rgba(0,0,0,0.9))] font-medium`}
            >
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Afslut fuldskærm" : "Fuldskærm"}
              className="touch-manipulation select-none"
            >
              {isFullscreen ? (
                <RxExitFullScreen
                  size={32}
                  className={`filter-[drop-shadow(0_2px_2px_rgba(0,0,0,0.9))]`}
                />
              ) : (
                <RxEnterFullScreen
                  size={32}
                  className={`filter-[drop-shadow(0_2px_2px_rgba(0,0,0,0.9))]`}
                />
              )}
            </button>
          </div>

          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            onChange={handleSeek}
            aria-label="Tidslinje"
            className="w-full accent-green touch-manipulation"
          />
        </div>
      </div>
    </div>
  );
}
