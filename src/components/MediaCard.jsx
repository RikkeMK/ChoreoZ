import { useEffect, useRef, useState } from "react";
import { IoHeart, IoHeartOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

export default function MediaCard({
  id,
  imageUrl,
  title,
  artist,
  genre,
  tempo,
  isLiked = false,
  onToggleLike,
}) {
  const navigate = useNavigate();
  const [likeAnimation, setLikeAnimation] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  const handleCardClick = () => {
    if (id) {
      navigate(`/video/${id}`);
    }
  };

  const handleLikeClick = (e) => {
    e.stopPropagation();

    if (!isLiked) {
      setLikeAnimation(true);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setLikeAnimation(false);
      }, 220);
    }

    if (onToggleLike) {
      onToggleLike();
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="w-full bg-dark2 border border-dark3 rounded-sm cursor-pointer"
    >
      <div className="relative">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className="rounded-t-sm w-full h-37 object-cover"
          />
        ) : (
          <div className="rounded-t-sm w-full h-37 bg-dark3 flex items-center justify-center text-gray text-sm">
            Ingen forhåndsvisning
          </div>
        )}

        {/* Tags */}
        <div className="absolute top-1 left-1 flex flex-col items-start gap-1 capitalize text-light text-sm font-semibold">
          {genre && (
            <span className="bg-dark3 px-1.5 py-0.5 rounded-xl">{genre}</span>
          )}
          {tempo && (
            <span className="bg-dark3 px-1.5 py-0.5 rounded-xl">{tempo}</span>
          )}
        </div>

        {/* LikeButton */}
        <button
          type="button"
          aria-label={isLiked ? "Fjern like" : "Synes godt om"}
          onClick={handleLikeClick}
          className="absolute top-1 right-1 p-1.5 text-green bg-dark3 rounded-full transition-transform duration-150 active:scale-90 cursor-pointer"
        >
          <span
            className={`block transition-transform duration-200 ease-out ${
              likeAnimation ? "scale-125" : "scale-100"
            }`}
          >
            {isLiked ? <IoHeart size={32} /> : <IoHeartOutline size={32} />}
          </span>
        </button>

        {/* Sang info */}
        <div className="flex flex-col gap-0.5 px-2 py-3 min-w-0">
          <h3 className="text-lg font-semibold truncate">{title}</h3>
          <p className="text-md text-gray truncate">{artist}</p>
        </div>
      </div>
    </div>
  );
}
