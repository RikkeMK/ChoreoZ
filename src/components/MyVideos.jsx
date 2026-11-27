import { useEffect, useState } from "react";
import { FaPen, FaTrashCan, FaVideo, FaXmark } from "react-icons/fa6";
import { supabase } from "../lib/supabaseClient";
import { useFavorites } from "../context/FavoritesContext";
import MediaCard from "./MediaCard";
import SpotifySongSearch from "./SpotifySongSearch";

const STORAGE_BUCKET = "dance-videos";

function extractStoragePath(url, bucket = STORAGE_BUCKET) {
  if (!url || typeof url !== "string") return null;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
}

export default function MyVideos({ user, onCountChange }) {
  const { isFavorite, toggleFavorite } = useFavorites();

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingVideo, setEditingVideo] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    artist_name: "",
    genre: "",
    tempo: "",
    description: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  const [deletingVideo, setDeletingVideo] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!user?.id) {
      setVideos([]);
      onCountChange?.(0);
      setLoading(false);
      return;
    }

    let isMounted = true;

    async function loadMyVideos() {
      try {
        setLoading(true);
        setError("");

        const { data, error: fetchError } = await supabase
          .from("videos")
          .select(
            "id, user_id, title, artist_name, genre, tempo, description, views, thumbnail_url, album_art, video_url, created_at",
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (fetchError) throw fetchError;

        if (isMounted) {
          const list = data || [];
          setVideos(list);
          onCountChange?.(list.length);
        }
      } catch (err) {
        if (isMounted) {
          setError("Kunne ikke hente dine uploadede videoer.");
          console.error("Fejl i MyVideos:", err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadMyVideos();

    return () => {
      isMounted = false;
    };
  }, [user?.id, onCountChange]);

  function openEditModal(video) {
    setEditError("");
    setEditingVideo(video);
    setEditForm({
      title: video.title || "",
      artist_name: video.artist_name || "",
      genre: video.genre || "",
      tempo: video.tempo || "",
      description: video.description || "",
    });
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingVideo || !user?.id) return;

    try {
      setSavingEdit(true);
      setEditError("");

      const updates = {
        title: editForm.title.trim(),
        artist_name: editForm.artist_name.trim(),
        genre: editForm.genre.trim(),
        tempo: editForm.tempo.trim(),
        description: editForm.description.trim(),
      };

      const { data, error: updateError } = await supabase
        .from("videos")
        .update(updates)
        .eq("id", editingVideo.id)
        .eq("user_id", user.id)
        .select(
          "id, user_id, title, artist_name, genre, tempo, description, views, thumbnail_url, album_art, video_url, created_at",
        )
        .single();

      if (updateError) throw updateError;

      setVideos((prev) =>
        prev.map((item) => (item.id === editingVideo.id ? data : item)),
      );
      setEditingVideo(null);
    } catch (error) {
      setEditError("Kunne ikke gemme ændringerne. Prøv igen.");
      console.error("Fejl ved opdatering af video:", error.message);
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete(video) {
    if (!video || !user?.id) return;

    try {
      setDeletingId(video.id);

      // Sletter rækken i databasen først (sikrer at brugeren har ejerskab via RLS / eq user_id)
      const { error: dbError } = await supabase
        .from("videos")
        .delete()
        .eq("id", video.id)
        .eq("user_id", user.id);

      if (dbError) throw dbError;

      // Rydder op i Supabase Storage for video og evt. thumbnail
      const pathsToRemove = [
        extractStoragePath(video.video_url),
        extractStoragePath(video.thumbnail_url),
      ].filter(Boolean);

      if (pathsToRemove.length > 0) {
        const { error: storageError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .remove(pathsToRemove);

        if (storageError) {
          console.warn(
            "Række slettet, men storage-oprydning fejlede:",
            storageError.message,
          );
        }
      }

      setVideos((prev) => {
        const updated = prev.filter((item) => item.id !== video.id);
        onCountChange?.(updated.length);
        return updated;
      });
      setDeletingVideo(null);
    } catch (error) {
      console.error("Fejl ved sletning af video:", error.message);
      setError("Kunne ikke slette videoen.");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="bg-dark2 border border-dark3 rounded-sm p-4 text-sm text-gray">
        Indlæser dine uploadede videoer...
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-dark2 border border-dark3 rounded-sm p-4 text-sm text-gray">
        Indlæser dine uploadede videoer...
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

  if (videos.length === 0) {
    return (
      <div className="bg-dark2 border border-dark3 rounded-xl p-4 text-center flex flex-col items-center gap-2">
        <span className="w-10 h-10 rounded-full bg-dark1 border border-dark3 flex items-center justify-center text-green">
          <FaVideo size={16} />
        </span>
        <p className="text-sm font-semibold text-light">
          Du har ikke uploadet nogen videoer endnu
        </p>
        <p className="text-xs text-gray max-w-xs">
          Når du uploader koreografier i appen, dukker de op her, så du nemt kan
          tilgå, redigere eller slette dem.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-dark2 border border-dark3 rounded-sm p-4 sm:p-5 flex flex-col gap-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-dark3 pb-3">
          <div>
            <h2 className="text-lg font-bold text-light">Mine videoer</h2>
            <p className="text-sm text-gray">
              Dine uploadede koreografier ({videos.length})
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {videos.map((video) => (
            <div
              key={video.id}
              className="bg-dark1/70 border border-dark3 rounded-sm p-2.5 flex flex-col gap-2.5"
            >
              <MediaCard
                id={video.id}
                imageUrl={video.thumbnail_url || video.album_art}
                title={video.title || "Uden titel"}
                artist={video.artist_name || "Ukendt artist"}
                genre={video.genre}
                tempo={video.tempo}
                isLiked={isFavorite(video.id)}
                onToggleLike={() => toggleFavorite(video.id)}
              />

              <div className="flex items-center justify-between gap-2 pt-1 ">
                <span className="text-sm text-gray">
                  {Number(video.views) || 0} visninger
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(video)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-2.5 bg-dark2 border border-dark3 rounded-sm  text-light hover:border-green hover:text-green transition cursor-pointer"
                  >
                    <FaPen size={20} />
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === video.id}
                    onClick={() => setDeletingVideo(video)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-2.5 bg-dark2 border border-dark3 rounded-sm  text-gray hover:bg-red-500/15 hover:border-red-500/50 hover:text-red-400 disabled:opacity-50 transition cursor-pointer"
                  >
                    <FaTrashCan size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Slet-bekræftelsesmodal */}
      {deletingVideo && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-dark2 border border-dark3 rounded-xl p-4 flex flex-col gap-4 shadow-xl">
            <h3 className="text-lg font-bold text-light">Slet video?</h3>
            <p className="text-sm text-gray">
              Er du sikker på, at du vil slette{" "}
              <strong className="text-light">
                {deletingVideo.title || "denne video"}
              </strong>
              ? Det fjerner både videoen og de tilhørende filer permanent.
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={deletingId === deletingVideo.id}
                onClick={() => setDeletingVideo(null)}
                className="px-3 py-2 bg-dark1 border border-dark3 rounded-sm text-sm text-gray hover:text-light cursor-pointer"
              >
                Annuller
              </button>
              <button
                type="button"
                disabled={deletingId === deletingVideo.id}
                onClick={() => handleConfirmDelete(deletingVideo)}
                className="px-3 py-2 bg-red-500 text-light font-semibold rounded-sm text-sm hover:bg-red-600 disabled:opacity-50 cursor-pointer"
              >
                {deletingId === deletingVideo.id ? "Sletter..." : "Ja, slet"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
