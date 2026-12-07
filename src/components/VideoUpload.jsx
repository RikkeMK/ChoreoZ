import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { IoCloudUploadOutline } from "react-icons/io5";
import { FaTrashCan, FaVideo } from "react-icons/fa6";
import Button from "./Button";
import { removeAudioFromVideo } from "../lib/videoProcessing";

function formatTime(seconds = 0) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

const VideoUpload = forwardRef(function VideoUpload(
  { onVideoChange, onError, resetKey = 0, hasError = false },
  ref,
) {
  const [videoFile, setVideoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [duration, setDuration] = useState(0);
  const [thumbTime, setThumbTime] = useState(0);
  const [isProcessingVideo, setIsProcessingVideo] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    setVideoFile(null);
    setPreviewUrl(null);
    setDuration(0);
    setThumbTime(0);
    onVideoChange(null);
  }, [resetKey, onVideoChange]);

  useImperativeHandle(ref, () => ({
    prepareVideoForUpload: async () => {
      if (!videoFile) throw new Error("Vælg en video først.");
      setIsProcessingVideo(true);
      setProcessingProgress(0);
      try {
        return await removeAudioFromVideo(videoFile, setProcessingProgress);
      } finally {
        setIsProcessingVideo(false);
      }
    },
    captureThumbnail: async () => {
      const video = videoRef.current;
      if (!video || !previewUrl || !video.videoWidth || !video.videoHeight) {
        return null;
      }

      const maxWidth = 800;
      const scale = Math.min(1, maxWidth / video.videoWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);

      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob || null), "image/jpeg", 0.8);
      });
    },
  }));

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      onError("Vælg venligst en gyldig videofil (f.eks. MP4 eller MOV).");
      return;
    }

    onError("");
    setVideoFile(file);
    setThumbTime(0);
    setPreviewUrl(URL.createObjectURL(file));
    onVideoChange(file);
  };

  const clearVideo = () => {
    setVideoFile(null);
    setPreviewUrl(null);
    setDuration(0);
    setThumbTime(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onVideoChange(null);
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;

    const total = Number.isFinite(video.duration) ? video.duration : 0;
    setDuration(total);

    const initialTime = total > 0 ? Math.min(1, total * 0.25) : 0;
    setThumbTime(initialTime);
    video.currentTime = initialTime;
  };

  const handleThumbSliderChange = (e) => {
    const nextTime = Number(e.target.value);
    setThumbTime(nextTime);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
    }
  };

  return (
    <div className="w-full flex flex-col">
      {!previewUrl ? (
        <div className="flex flex-col items-center justify-center">
          <div
            className={`relative flex flex-col items-center gap-4 w-full max-w-sm py-6 mb-2 outline-1 outline-dashed outline-gray rounded-sm ${
              hasError
                ? "bg-red-500/10 border-red-500 ring-2 ring-red-500/30 outline-none border"
                : "border-dark3 border-dashed"
            }`}
          >
            <span className="text-gray">
              <IoCloudUploadOutline size={48} />
            </span>

            <div className="flex flex-col items-center gap-1">
              <p className="text-light font-medium">
                Upload din koreografi-video
              </p>
              <p className="text-sm text-gray">MP4 eller MOV</p>
            </div>

            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-auto! px-6 mt-2"
            >
              Vælg videofil
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="w-full flex flex-col gap-3">
          {/* Video preview spiller */}
          <div className="relative w-full aspect-video bg-black rounded-sm overflow-hidden border border-dark3">
            <video
              ref={videoRef}
              src={previewUrl}
              controls
              playsInline
              preload="metadata"
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={() => {
                if (videoRef.current && !videoRef.current.paused) {
                  setThumbTime(videoRef.current.currentTime);
                }
              }}
              className="w-full h-full object-contain"
            />
            <button
              type="button"
              onClick={clearVideo}
              aria-label="Fjern video"
              className="absolute top-2 right-2 bg-dark1/80 hover:bg-dark1 text-gray p-2 rounded-sm transition cursor-pointer border border-dark3"
            >
              <FaTrashCan size={20} />
            </button>
          </div>

          {/* Thumbnail-vælger */}
          <div className="flex flex-col gap-1.5 bg-dark2 border border-dark3 rounded-sm p-3">
            <div className="flex items-center justify-between text-xs text-gray">
              <span className="font-medium text-light">
                Vælg forsidebillede (thumbnail)
              </span>
              <span>
                {formatTime(thumbTime)} / {formatTime(duration)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(thumbTime, duration || 0)}
              onChange={handleThumbSliderChange}
              aria-label="Vælg tidspunkt til forsidebillede"
              className="w-full accent-green"
            />
          </div>

          {/* Filinfo */}
          <div className="flex items-center gap-3 px-2 text-gray">
            <span className="text-green shrink-0">
              <FaVideo size={18} />
            </span>
            <span className="truncate text-sm font-medium">
              {videoFile.name}
            </span>
          </div>
          {isProcessingVideo && (
            <p className="px-2 text-sm text-gray" role="status">
              {processingProgress > 0
                ? `Fjerner lyd fra videoen: ${processingProgress}%`
                : "Indlæser videobehandling..."}
            </p>
          )}
        </div>
      )}
    </div>
  );
});

export default VideoUpload;
