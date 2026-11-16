import { useEffect, useRef, useState } from "react";
import { IoCloudUploadOutline } from "react-icons/io5";
import { FaTrashCan, FaVideo } from "react-icons/fa6";
import Button from "./Button";

export default function VideoUpload({
  onVideoChange,
  onError,
  resetKey = 0,
  hasError = false,
}) {
  const [videoFile, setVideoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    setVideoFile(null);
    setPreviewUrl(null);
    onVideoChange(null);
  }, [resetKey, onVideoChange]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      onError("Vælg venligst en gyldig videofil (f.eks. MP4 eller MOV).");
      return;
    }

    onError("");
    setVideoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    onVideoChange(file);
  };

  const clearVideo = () => {
    setVideoFile(null);
    setPreviewUrl(null);
    onVideoChange(null);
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
        <div className="w-full flex flex-col">
          {/* Video preview spiller */}
          <div className="relative w-full aspect-video bg-black rounded-sm overflow-hidden border border-dark3">
            <video
              src={previewUrl}
              controls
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

          {/* Filinfo */}
          <div className="flex items-center gap-3 px-2 pt-2 text-gray">
            <span className="text-green shrink-0">
              <FaVideo size={18} />
            </span>
            <span className="truncate text-sm font-medium">
              {videoFile.name}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
