import { useEffect, useState } from "react";
import Header from "../components/Header";
import { useFavorites } from "../context/FavoritesContext";
import { supabase } from "../lib/supabaseClient";
import MediaCard from "../components/MediaCard";
import Button from "../components/Button";

export default function FavoritesPage({ onBack, onOpenAuth }) {
  const {
    userId,
    favoriteIds,
    isFavorite,
    toggleFavorite,
    loading: favLoading,
  } = useFavorites();

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFavoriteVideos() {
      if (!userId) {
        setVideos([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("favorites")
          .select("video_id, created_at, videos(*)")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Fejl ved hentning af favoritter:", error.message);
          return;
        }

        const favoriteVideos = (data || [])
          .map((row) => row.videos)
          .filter(Boolean);

        setVideos(favoriteVideos);
      } finally {
        setLoading(false);
      }
    }

    fetchFavoriteVideos();
  }, [userId]);

  const visibleFavorites = videos.filter((video) => favoriteIds.has(video.id));
  const count = visibleFavorites.length;

  return (
    <div>
      <Header
        onBack={onBack}
        title={
          <span className="inline-flex items-center gap-1.5">
            <span>Favoritter</span>
            <span className="text-gray text-xl font-medium">({count})</span>
          </span>
        }
      />
      {!loading && !favLoading && !userId ? (
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
          <div className="relative w-full max-w-sm bg-dark2 border border-dark3 rounded-xl p-6 shadow-xl">
            <h2 className="text-xl font-bold text-light text-center mb-2">
              Log ind for at gemme favoritter
            </h2>
            <p className="text-gray text-md text-center mb-6">
              Du er i øjeblikket logget ind som gæst. Opret en profil eller log
              ind for at gemme favoritter.
            </p>
            <Button variant="primary" onClick={onOpenAuth}>
              Log ind / Opret profil
            </Button>
          </div>
        </div>
      ) : (
        <main className="flex-1 px-4 md:px-6 flex flex-col gap-3 mx-auto w-full">
          {loading || favLoading ? (
          <div className="text-center text-gray py-10">
            Henter favoritter...
          </div>
          ) : visibleFavorites.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-6">
              {visibleFavorites.map((item) => (
                <MediaCard
                  key={item.id}
                  id={item.id}
                  imageUrl={item.thumbnail_url || item.album_art}
                  title={item.song_title || item.title || "Uden titel"}
                  artist={item.artist_name || item.artist || "Ukendt artist"}
                  genre={item.genre}
                  tempo={item.tempo}
                  isLiked={isFavorite(item.id)}
                  onToggleLike={() => toggleFavorite(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-dark2 border border-dark3 rounded-sm p-6 text-center text-gray">
              Du har ingen favoritter endnu. Tryk på hjertet på en dans for at
              gemme den her.
            </div>
          )}
        </main>
      )}
    </div>
  );
}
