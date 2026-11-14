import { useEffect, useState } from "react";
import SearchInput from "./SearchInput";
import { supabase } from "../lib/supabaseClient";

export default function SpotifySongSearch({ onSelect }) {
  const [query, setQuery] = useState("");
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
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
    setQuery(`${song.name} - ${song.artists[0].name}`);
    setSongs([]);
    setHasMore(false);
  };

  return (
    <div>
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder={"Søg efter sangtitel eller artist"}
      />

      {loading && <p>Søger...</p>}
      {error && <p role="alert">{error}</p>}

      {songs.length > 0 && (
        <ul onScroll={handleScroll} className="max-h-80 overflow-y-auto">
          {songs.map((song) => (
            <li key={song.id}>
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
                <div className="flex-1">
                  <p className="text-md font-medium text-light">{song.name}</p>
                  <p className="text-sm text-gray mt-0.5">
                    {song.artists.map((artist) => artist.name).join(", ")}
                  </p>
                </div>
              </button>
            </li>
          ))}
          {loadingMore && <li>Indlæser flere sange...</li>}
        </ul>
      )}
    </div>
  );
}
