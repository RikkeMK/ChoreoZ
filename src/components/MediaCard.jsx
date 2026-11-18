import { FaHeart, FaRegHeart } from "react-icons/fa6";

export default function MediaCard({
  videoUrl,
  imageUrl,
  title,
  artist,
  genre,
  tempo,
  isLiked = false,
}) {
  return (
    <div className="w-full bg-dark2 border border-dark3 rounded-sm">
      <div className="relative">
        {videoUrl ? (
          <video
            src={videoUrl}
            className="rounded-t-sm w-full h-37 object-cover"
          />
        ) : (
          imageUrl(<img src={imageUrl} alt={title} />)
        )}

        {/* Tags */}
        <div className="absolute top-1 left-1 flex flex-col items-start gap-1 capitalize">
          {genre && (
            <span className="w-fit bg-dark3 text-light text-xs font-semibold px-1.5 py-0.5 rounded-xl">
              {genre}
            </span>
          )}
          {tempo && (
            <span className="w-fit bg-dark3 text-light text-xs font-semibold px-1.5 py-0.5 rounded-xl">
              {tempo}
            </span>
          )}
        </div>

        {/* LikeButton */}
        <button
          type="button"
          className="absolute top-1 right-1 p-2 text-green bg-dark3 rounded-full"
        >
          {isLiked ? <FaHeart size={32} /> : <FaRegHeart size={32} />}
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
