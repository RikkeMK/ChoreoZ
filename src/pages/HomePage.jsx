// src/pages/HomePage.jsx
import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import MediaCard from "../components/MediaCard";
import { supabase } from "../lib/supabaseClient";
import SearchInput from "../components/SearchInput";
import VideoFilter from "../components/VideoFilter";
import { TbAdjustmentsHorizontal } from "react-icons/tb";
import { tempoOptions, zumbaGenreOptions } from "../constants/zumbaData";
import FilterPills from "../components/FilterPills";
import { useFavorites } from "../context/FavoritesContext";

export default function HomePage() {
  const { isFavorite, toggleFavorite } = useFavorites();

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState([]);
  const [selectedTempo, setSelectedTempo] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    async function fetchVideos() {
      try {
        setLoading(true);
        // Henter videoer fra Supabase-tabellen 'videos'
        const { data, error } = await supabase
          .from("videos")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setVideos(data || []);
      } catch (err) {
        console.error("Fejl ved hentning af videoer:", err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchVideos();
  }, []);

  const filteredVideos = useMemo(() => {
    return videos.filter((item) => {
      const title = (item.song_title || item.title || "").toLowerCase();
      const artist = (item.artist_name || item.artist || "").toLowerCase();
      const itemGenre = (item.genre || "").toLowerCase();
      const itemTempo = (item.tempo || "").toLowerCase();
      const query = searchQuery.toLowerCase();

      const matchSearch =
        title.includes(query) ||
        artist.includes(query) ||
        itemGenre.includes(query) ||
        itemTempo.includes(query);
      const matchGenre =
        selectedGenre.length === 0 ||
        selectedGenre.map((g) => g.toLowerCase()).includes(itemGenre);

      const matchTempo =
        selectedTempo.length === 0 ||
        selectedTempo.map((t) => t.toLowerCase()).includes(itemTempo);
      return matchSearch && matchGenre && matchTempo;
    });
  }, [videos, searchQuery, selectedGenre, selectedTempo]);

  return (
    <div className="min-h-screen bg-dark1 text-light flex flex-col">
      <Header showLogo={true} />

      <main className="flex-1 px-4 md:px-6 flex flex-col gap-3 mx-auto w-full">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <SearchInput
              placeholder={"Søg efter danse..."}
              value={searchQuery}
              onChange={(eOrVal) => {
                const value =
                  typeof eOrVal === "string" ? eOrVal : eOrVal.target.value;
                setSearchQuery(value);
              }}
            />
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              aria-label="Åbn filtre"
              className="bg-dark2 border border-dark3 text-green p-3 rounded-sm"
            >
              <TbAdjustmentsHorizontal size={32} />
            </button>
          </div>

          <FilterPills
            videos={videos}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            selectedTempo={selectedTempo}
            setSelectedTempo={setSelectedTempo}
          />
        </div>

        {/* Filtermodul */}

        <div>
          <VideoFilter
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            genreOptions={zumbaGenreOptions}
            tempoOptions={tempoOptions}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            selectedTempo={selectedTempo}
            setSelectedTempo={setSelectedTempo}
            onReset={() => {
              setSelectedGenre([]);
              setSelectedTempo([]);
            }}
          />
        </div>

        {loading ? (
          <div className="text-center text-gray py-10">Henter videoer...</div>
        ) : filteredVideos.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-6">
            {filteredVideos.map((item) => (
              <MediaCard
                key={item.id}
                id={item.id}
                videoUrl={item.video_url}
                imageUrl={item.cover_url}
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
          <div className="bg-dark2 border border-dark3 rounded-xl p-6 text-center text-gray">
            {videos.length > 0
              ? "Ingen videoer matcher din søgning eller dine filtre."
              : "Ingen videoer endnu. Holdet glæder sig til at uploade!"}
          </div>
        )}
      </main>
    </div>
  );
}
