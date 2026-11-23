import { useEffect, useState, useRef } from "react";
import SearchInput from "./SearchInput";
import { supabase } from "../lib/supabaseClient";
import { FaTrashCan } from "react-icons/fa6";

export default function SpotifySongSearch({
  onSelect,
  selectedSong,
  label,
  hasError = false,
}) {
  const [query, setQuery] = useState("");
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");

  const skipNextSearch = useRef(false);

  useEffect(() => {
    if (skipNextSearch.current) {
      skipNextSearch.current = false;
      return;
    }

    if (query.trim().length < 2) {
      setSongs([]);
      setHasMore(false);
      setError("");
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const { data, error: functionError } = await supabase.functions.invoke(
          "spotify-search",
          {
            body: { query: query.trim(), offset: 0 },
          },
        );

        if (functionError) throw functionError;

        const items = data?.tracks?.items ?? [];

        const uniqueItems = items.filter(
          (song, index, self) =>
            index === self.findIndex((s) => s.id === song.id),
        );

        setSongs(uniqueItems);
        setHasMore(Boolean(data?.tracks?.next));
      } catch (error) {
        setError(error.message || "Kunne ikke søge efter sange.");
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [query]);

  const loadMoreSongs = async () => {
    if (!hasMore || loadingMore) return;

    try {
      setLoadingMore(true);
      const { data, error: functionError } = await supabase.functions.invoke(
        "spotify-search",
        {
          body: { query: query.trim(), offset: songs.length },
        },
      );

      if (functionError) throw functionError;

      const newItems = data?.tracks?.items ?? [];

      setSongs((prev) => {
        const combined = [...prev, ...newItems];
        return combined.filter(
          (song, index, self) =>
            index === self.findIndex((s) => s.id === song.id),
        );
      });

      setHasMore(Boolean(data?.tracks?.next));
    } catch (error) {
      setError(error.message || "Kunne ikke indlæse flere sange.");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollHeight - scrollTop <= clientHeight + 40) {
      loadMoreSongs();
    }
  };

  const handleSelect = (song) => {
    onSelect(song);
    skipNextSearch.current = true;
    setQuery("");
    setSongs([]);
    setHasMore(false);
  };

  const handleClear = () => {
    onSelect(null);
    setQuery("");
    setSongs([]);
    setHasMore(false);
  };

  if (selectedSong) {
    const albumCoverUrl =
      selectedSong.album?.images?.[0]?.url ||
      selectedSong.album?.images?.[2]?.url;

    return (
      <div className="w-full flex gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {albumCoverUrl ? (
            <img
              src={albumCoverUrl}
              alt={selectedSong.album?.name || "Album cover"}
              className="w-20 h-20 rounded-sm object-cover shrink-0 shadow"
            />
          ) : (
            <div>🎵</div>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-lg font-medium text-light truncate">
              {selectedSong.name}
            </p>
            <p className="text-md text-gray mt-0.5 truncate">
              {selectedSong.artists.map((artist) => artist.name).join(", ")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClear}
          aria-label="Fjern valgt sang"
          className="shrink-0 cursor-pointer text-gray"
        >
          <FaTrashCan size={20} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder={"Søg efter sangtitel eller artist"}
        hasError={hasError}
      />

      {loading && (
        <p className="text-sm text-gray absolute left-1/2 -translate-x-1/2 z-60">
          Søger...
        </p>
      )}
      {error && <p role="alert">{error}</p>}

      {songs.length > 0 && (
        <ul
          onScroll={handleScroll}
          className="max-h-90 mt-2 overflow-y-auto absolute z-50 bg-dark1 w-full scrollbar-none"
        >
          {songs.map((song) => (
            <li
              key={song.id}
              className={`transition-all duration-200 ${
                loading ? "blur-[2px] opacity-40 pointer-events-none" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => handleSelect(song)}
                className="w-full text-left py-3 flex items-center gap-3"
              >
                {/* Album Cover */}
                {song.album?.images?.[0]?.url ||
                song.album?.images?.[2]?.url ? (
                  <img
                    src={song.album.images[0]?.url || song.album.images[2]?.url}
                    alt={song.album?.name || "Album cover"}
                    className="w-20 h-20 rounded-sm object-cover shrink-0 shadow"
                  />
                ) : (
                  <div className="w-20 h-20 bg-dark2 rounded-sm shrink-0 flex items-center justify-center text-sm text-light">
                    🎵
                  </div>
                )}

                {/* Titel og Artist */}
                <div className="flex-1 min-w-0">
                  <p className="text-lg font-medium text-light truncate">
                    {song.name}
                  </p>
                  <p className="text-md text-gray mt-0.5 truncate">
                    {song.artists.map((artist) => artist.name).join(", ")}
                  </p>
                </div>
              </button>
            </li>
          ))}
          {loadingMore && (
            <li className="flex justify-center text-sm text-gray">
              Indlæser flere sange...
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
