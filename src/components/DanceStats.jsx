import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useFavorites } from "../context/FavoritesContext";
import { FaFireFlameCurved, FaMusic, FaVideo } from "react-icons/fa6";
import { IoHeart, IoPlay } from "react-icons/io5";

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
    <div className="bg-dark2 border border-dark3 rounded-sm p-4 flex flex-col gap-4 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-dark3 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-green/15 text-green flex items-center justify-center">
            <FaFireFlameCurved size={15} />
          </span>
          <div>
            <h2 className="text-base font-bold text-light">Dansestatistik</h2>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-dark1/80 border border-dark3/80 rounded-lg p-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-gray">
            <span className="text-xs font-medium">Videoer</span>
            <FaVideo size={12} className="text-green" />
          </div>
          <span className="text-2xl font-extrabold text-light">
            {stats.uploadedCount}
          </span>
        </div>

        <div className="bg-dark1/80 border border-dark3/80 rounded-lg p-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-gray">
            <span className="text-xs font-medium">Favoritter</span>
            <IoHeart size={12} className="text-red-400" />
          </div>
          <span className="text-2xl font-extrabold text-light">
            {stats.favCount}
          </span>
        </div>

        <div className="bg-dark1/80 border border-dark3/80 rounded-lg p-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-gray">
            <span className="text-xs font-medium">Visninger</span>
            <IoPlay size={11} className="text-green" />
          </div>
          <span className="text-2xl font-extrabold text-light">
            {stats.totalViews}
          </span>
        </div>
      </div>

      {/* Favorit-genre og tempo */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-linear-to-br from-dark1 to-dark2 border border-dark3 rounded-lg p-3.5 flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-gray">
            <FaMusic size={10} className="text-green" />
            <span>Foretrukken genre</span>
          </div>
          <strong className="text-sm font-bold text-light capitalize truncate">
            {stats.topGenre ? stats.topGenre.label : "Ingen data"}
          </strong>
        </div>

        <div className="bg-linear-to-br from-dark1 to-dark2 border border-dark3 rounded-lg p-3.5 flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-gray">
            <FaFireFlameCurved size={11} className="text-green" />
            <span>Foretrukket tempo</span>
          </div>
          <strong className="text-sm font-bold text-light capitalize truncate">
            {stats.topTempo ? stats.topTempo.label : "Ingen data"}
          </strong>
        </div>
      </div>

      {/* Genrefordeling */}
      {stats.genreList.length > 0 ? (
        <div className="bg-dark1/60 border border-dark3/70 rounded-lg p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-light">
              Genrefordeling
            </span>
            <span className="text-xs text-gray">
              Top {Math.min(4, stats.genreList.length)}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {stats.genreList.slice(0, 4).map((g, index) => (
              <div key={g.name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        index === 0 ? "bg-green" : "bg-gray"
                      }`}
                    />
                    <span className="text-light capitalize font-medium">
                      {g.name}
                    </span>
                  </div>
                  <span className="text-sm text-gray">
                    {g.count} {g.count === 1 ? "dans" : "danse"} ·{" "}
                    <strong className="text-light font-semibold">
                      {g.percent}%
                    </strong>
                  </span>
                </div>

                <div className="w-full h-2 bg-dark3/70 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      index === 0 ? "bg-green" : "bg-green/60"
                    }`}
                    style={{ width: `${g.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-dark1/60 border border-dashed border-dark3 rounded-lg p-4 text-center">
          <p className="text-xs text-gray">
            Ingen dansestatistikker tilgængelige endnu. Upload videoer eller
            tilføj favoritter for at se dine statistikker her.
          </p>
        </div>
      )}
    </div>
  );
}
