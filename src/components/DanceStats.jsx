import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useFavorites } from "../context/FavoritesContext";

function getTopEntry(countsObj) {
  const entries = Object.entries(countsObj).sort((a, b) => b[1] - a[1]);
  return entries[0] ? { label: entries[0][0], count: entries[0][1] } : null;
}

export default function DanceStats({ user }) {
  const { favoriteIds } = useFavorites();

  const favoriteIdList = useMemo(
    () => (favoriteIds ? Array.from(favoriteIds) : []),
    [favoriteIds],
  );

  const [myVideos, setMyVideos] = useState([]);
  const [favoriteVideos, setFavoriteVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    async function loadStatsData() {
      try {
        setLoading(true);
        setError("");

        const { data: uploadedData, error: uploadedError } = await supabase
          .from("videos")
          .select("id, genre, tempo, views")
          .eq("user_id", user.id);

        if (uploadedError) throw uploadedError;

        let favData = [];
        if (favoriteIdList.length > 0) {
          const { data, error: favError } = await supabase
            .from("videos")
            .select("id, genre, tempo")
            .in("id", favoriteIdList);

          if (favError) throw favError;
          favData = data || [];
        }

        if (isMounted) {
          setMyVideos(uploadedData || []);
          setFavoriteVideos(favData);
        }
      } catch (err) {
        if (isMounted) {
          setError("Kunne ikke hente dansevaner.");
          console.error("Fejl i DanceStats:", err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadStatsData();

    return () => {
      isMounted = false;
    };
  }, [user?.id, favoriteIdList]);

  const stats = useMemo(() => {
    const uploadedCount = myVideos.length;
    const totalViews = myVideos.reduce(
      (sum, item) => sum + (Number(item.views) || 0),
      0,
    );
    const favCount = favoriteIdList.length;

    const combinedItems = [...favoriteVideos, ...myVideos];

    const genreCounts = {};
    const tempoCounts = {};

    for (const item of combinedItems) {
      const genre = item.genre?.trim().toLowerCase();
      const tempo = item.tempo?.trim().toLowerCase();

      if (genre) {
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      }
      if (tempo) {
        tempoCounts[tempo] = (tempoCounts[tempo] || 0) + 1;
      }
    }

    const genreList = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        percent:
          combinedItems.length > 0
            ? Math.round((count / combinedItems.length) * 100)
            : 0,
      }));

    return {
      uploadedCount,
      favCount,
      totalViews,
      topGenre: getTopEntry(genreCounts),
      topTempo: getTopEntry(tempoCounts),
      genreList,
    };
  }, [myVideos, favoriteVideos, favoriteIdList]);

  if (loading) {
    return (
      <div className="bg-dark2 border border-dark3 rounded-sm p-4 text-sm text-gray">
        Indlæser dansevaner...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-dark2 border border-dark3 rounded-sm p-4 text-sm text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-dark2 border border-dark3 rounded-sm p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-light">Dansevaner</h2>
        <span className="text-xs text-gray">Metadata & favoritter</span>
      </div>

      {/* 3 nøgletal */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-dark1 border border-dark3 rounded-sm p-3 flex flex-col">
          <span className="text-xl font-bold text-light">
            {stats.uploadedCount}
          </span>
          <span className="text-xs text-gray">Videoer</span>
        </div>

        <div className="bg-dark1 border border-dark3 rounded-sm p-3 flex flex-col">
          <span className="text-xl font-bold text-light">{stats.favCount}</span>
          <span className="text-xs text-gray">Favoritter</span>
        </div>

        <div className="bg-dark1 border border-dark3 rounded-sm p-3 flex flex-col">
          <span className="text-xl font-bold text-light">
            {stats.totalViews}
          </span>
          <span className="text-xs text-gray">Visninger</span>
        </div>
      </div>

      {/* Favorit-genre og tempo */}
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="bg-dark1 border border-dark3 rounded-sm p-3">
          <span className="text-xs text-gray block">Foretrukken genre</span>
          <strong className="text-light capitalize">
            {stats.topGenre ? stats.topGenre.label : "Ingen data endnu"}
          </strong>
        </div>

        <div className="bg-dark1 border border-dark3 rounded-sm p-3">
          <span className="text-xs text-gray block">Foretrukket tempo</span>
          <strong className="text-light capitalize">
            {stats.topTempo ? stats.topTempo.label : "Ingen data endnu"}
          </strong>
        </div>
      </div>

      {/* Genrefordeling */}
      {stats.genreList.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-medium text-gray">Genrefordeling</span>
          {stats.genreList.slice(0, 4).map((g) => (
            <div key={g.name} className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <span className="text-light capitalize font-medium">
                  {g.name}
                </span>
                <span className="text-gray">
                  {g.count} ({g.percent}%)
                </span>
              </div>
              <div className="w-full h-2 bg-dark1 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green rounded-full"
                  style={{ width: `${g.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray">
          Ingen dansestatistikker tilgængelige endnu. Upload videoer eller
          tilføj favoritter for at se dine dansevaner her.
        </p>
      )}
    </div>
  );
}
