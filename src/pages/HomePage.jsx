// src/pages/HomePage.jsx
import { useEffect, useState } from "react";
import Header from "../components/Header";
import MediaCard from "../components/MediaCard";
import { supabase } from "../lib/supabaseClient";

export default function HomePage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="min-h-screen bg-dark1 text-light flex flex-col">
      <Header showLogo={true} />

      <main className="flex-1 p-4 md:p-6 flex flex-col gap-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Holdets Videoarkiv</h1>
        </div>

        {loading ? (
          <div className="text-center text-gray py-10">Henter videoer...</div>
        ) : videos.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-3.5 gap-y-5">
            {videos.map((item) => (
              <MediaCard
                key={item.id}
                videoUrl={item.video_url}
                imageUrl={item.cover_url}
                title={item.song_title || item.title || "Uden titel"}
                artist={item.artist_name || item.artist || "Ukendt artist"}
                genre={item.genre}
                tempo={item.tempo}
                isLiked={false}
                onLikeClick={() => console.log("Liked video:", item.id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-dark2 border border-dark3 rounded-xl p-6 text-center text-gray">
            Ingen videoer endnu. Holdet glæder sig til at uploade!
          </div>
        )}
      </main>
    </div>
  );
}
