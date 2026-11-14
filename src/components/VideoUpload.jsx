import { useEffect, useRef, useState } from "react";
import { IoClose, IoCloudUploadOutline } from "react-icons/io5";
import { FaVideo } from "react-icons/fa6";

export default function VideoUpload({ onVideoChange, onError, resetKey = 0 }) {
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
    <>
      {!previewUrl ? (
        <div className="flex-1 flex flex-col items-center justify-center py-8">
          <div className="relative flex flex-col items-center gap-4 w-full max-w-sm p-6 outline-1 outline-dashed rounded-sm">
            <IoCloudUploadOutline size={54} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-green py-3 px-8 rounded-sm text-dark1"
            >
              Vælg videofil
            </button>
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
        <div>
          <video src={previewUrl} controls />
          <button type="button" onClick={clearVideo} aria-label="Fjern video">
            <IoClose size={24} />
          </button>
          <div>
            <FaVideo />
            <span>{videoFile.name}</span>
          </div>
        </div>
      )}
    </>
  );
}
