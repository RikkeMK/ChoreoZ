import { FaSpotify } from "react-icons/fa6";
import Button from "./Button";
import {
  IoBookmark,
  IoBookmarkOutline,
  IoHeart,
  IoHeartOutline,
} from "react-icons/io5";

function toSpotifyUri(url) {
  if (!url) return null;
  if (url.startsWith("spotify:")) return url;

  try {
    const parsed = new URL(url);
    if (!parsed.hostname.endsWith("spotify.com")) return url;

    const parts = parsed.pathname.split("/").filter(Boolean);
    const cleanParts = parts[0]?.startsWith("intl-") ? parts.slice(1) : parts;

    if (
      cleanParts.length >= 2 &&
      ["track", "album", "playlist", "artist", "episode", "show"].includes(
        cleanParts[0],
      )
    ) {
      return `spotify:${cleanParts[0]}:${cleanParts[1]}`;
    }
  } catch {
    return url;
  }

  return url;
}

export default function VideoInfoCard({
  video,
  isLiked = false,
  isSaved = false,
  onToggleLike,
  onToggleSave,
  spotifyUrl,
}) {
  if (!video) return null;

  const { title, artist_name, genre, tempo, description, spotify_url } = video;

  const resolvedSpotifyUrl = spotifyUrl || spotify_url;

  const handleOpenSpotify = () => {
    if (!resolvedSpotifyUrl) return;

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const spotifyUri = toSpotifyUri(resolvedSpotifyUrl);

    if (isMobile && spotifyUri?.startsWith("spotify:")) {
      const start = Date.now();
      window.location.href = spotifyUri;

      window.setTimeout(() => {
        // Hvis siden stadig er aktiv efter kort tid, åbn web-linket i stedet
        if (Date.now() - start < 2000 && !document.hidden) {
          window.open(resolvedSpotifyUrl, "_blank", "noopener,noreferrer");
        }
      }, 1200);
      return;
    }

    window.open(resolvedSpotifyUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div>
      <div className="flex flex-col gap-3">
        <div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h2 className="text-xl">{title || "Titel"}</h2>
            <p className="text-lg text-gray">{artist_name || "Kunstner"}</p>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex capitalize gap-1.5">
            {genre && (
              <span className="px-3.5 py-1.5 rounded-full bg-dark2 text-md font-semibold whitespace-nowrap border border-dark3">
                {genre}
              </span>
            )}

            {tempo && (
              <span className="px-3.5 py-1.5 rounded-full bg-dark2 text-md font-semibold whitespace-nowrap border border-dark3">
                {tempo}
              </span>
            )}
          </div>

          <div className="flex items-start gap-2">
            <button
              type="button"
              onClick={onToggleLike}
              aria-label={isLiked ? "Fjern like" : "Synes godt om"}
              className="p-1"
            >
              {isLiked ? (
                <IoHeart size={32} className="text-green" />
              ) : (
                <IoHeartOutline size={32} className="text-gray" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleSave}
              aria-label={isSaved ? "Administrer playliser" : "Gem i playliste"}
              className="p-1 cursor-pointer"
            >
              {isSaved ? (
                <IoBookmark size={32} className="text-green" />
              ) : (
                <IoBookmarkOutline size={32} className="text-gray" />
              )}
            </button>
          </div>
        </div>

        {description && <p>{description}</p>}

        <div className="md:relative fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] left-0 right-0 md:bottom-auto md:left-auto md:right-auto md:px-0 z-10 px-4 sm:px-6">
          <Button
            variant="primary"
            onClick={handleOpenSpotify}
            disabled={!resolvedSpotifyUrl}
          >
            <FaSpotify size={24} />
            <span>Afspil sang på Spotify</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
