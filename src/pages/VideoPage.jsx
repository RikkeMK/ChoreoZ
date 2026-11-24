import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import Header from "../components/Header";
import VideoPlayer from "../components/VideoPlayer";
import VideoInfoCard from "../components/VideoInfoCard";

export default function VideoPage({ onBack }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);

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
        <div>
          <VideoPlayer videoUrl={video.video_url} imageUrl={video.cover_url} />
        </div>
        <div className="px-6 pt-4">
          <VideoInfoCard video={video} />
        </div>
      </main>
    </div>
  );
}
