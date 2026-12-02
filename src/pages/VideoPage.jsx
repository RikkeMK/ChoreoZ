import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import Header from "../components/Header";
import VideoPlayer from "../components/VideoPlayer";
import VideoInfoCard from "../components/VideoInfoCard";
import { useFavorites } from "../context/FavoritesContext";
import { usePlaylists } from "../context/PlaylistsContext";
import PlaylistModal from "../components/PlaylistModal";

export default function VideoPage({ onBack, onOpenAuth }) {
  const { id } = useParams();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isVideoSaved } = usePlaylists();

  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);

  useEffect(() => {
    async function fetchVideoAndViews() {
      try {
        setLoading(true);

        const { data, error } = await supabase
          .from("videos")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw error;
        if (data) {
          setVideo(data);

          const currentViews = Number(data.views) || 0;
          const { error: updateError } = await supabase
            .from("videos")
            .update({ views: currentViews + 1 })
            .eq("id", id);

          if (updateError) {
            console.error(
              "Kunne ikke opdatere visninger:",
              updateError.message,
            );
          }
        }
      } catch (error) {
        console.error("Fejl ved hentning af video:", error.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchVideoAndViews();
    }
  }, [id]);

  const handleToggleSave = async () => {
    if (!video) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      onOpenAuth?.();
      return;
    }

    setPlaylistModalOpen(true);
  };

  if (loading) {
    return (
      <div>
        <p>Indlæser video...</p>
      </div>
    );
  }

  if (!video) {
    return (
      <div>
        <p>Videoen blev ikke fundet.</p>
      </div>
    );
  }

  return (
    <div>
      <Header onBack={onBack} showLogo={true} />

      <main>
        <div className="lg:px-6">
          <VideoPlayer
            videoUrl={video.video_url}
            imageUrl={video.thumbnail_url || video.album_art}
          />
        </div>
        <div className="px-4 sm:px-6 pt-4">
          <VideoInfoCard
            video={video}
            isLiked={isFavorite(video.id)}
            isSaved={isVideoSaved(video.id)}
            onToggleLike={() => toggleFavorite(video.id)}
            onToggleSave={handleToggleSave}
          />
        </div>
      </main>

      {playlistModalOpen && (
        <PlaylistModal
          video={video}
          onClose={() => setPlaylistModalOpen(false)}
        />
      )}
    </div>
  );
}
