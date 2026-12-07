import { useCallback, useEffect, useRef, useState } from "react";
import { FaPen, FaTrashCan, FaVideo } from "react-icons/fa6";
import { supabase } from "../lib/supabaseClient";
import { deleteUrlsFromR2, uploadFileToR2 } from "../lib/r2Storage";
import { useFavorites } from "../context/FavoritesContext";
import MediaCard from "./MediaCard";
import SpotifySongSearch from "./SpotifySongSearch";
import SelectField from "./SelectField";
import TextAreaField from "./TextAreaField";
import VideoUpload from "./VideoUpload";
import Button from "./Button";
import { tempoOptions, zumbaGenreOptions } from "../constants/zumbaData";
import { IoClose } from "react-icons/io5";

function editSongFromVideo(video) {
  if (!video?.title && !video?.artist_name && !video?.album_art) {
    return null;
  }

  return {
    id: `video-${video.id}`,
    name: video.title || "",
    artists: video.artist_name ? [{ name: video.artist_name }] : [],
    album: {
      images: video.album_art ? [{ url: video.album_art }] : [],
    },
  };
}

export default function MyVideos({ user, onCountChange }) {
  const { isFavorite, toggleFavorite } = useFavorites();

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingVideo, setEditingVideo] = useState(null);
  const [selectedSong, setSelectedSong] = useState(null);
  const [genre, setGenre] = useState("");
  const [tempo, setTempo] = useState("");
  const [description, setDescription] = useState("");
  const [replaceVideo, setReplaceVideo] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [videoResetKey, setVideoResetKey] = useState(0);

  const [songError, setSongError] = useState(false);
  const [genreError, setGenreError] = useState(false);
  const [tempoError, setTempoError] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  const [deletingVideo, setDeletingVideo] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const videoUploadRef = useRef(null);

  const handleVideoChange = useCallback((file) => {
    setVideoFile(file);
    if (file) setEditError("");
  }, []);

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
            "id, user_id, title, artist_name, genre, tempo, description, views, thumbnail_url, album_art, spotify_url, video_url, created_at",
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

  function closeEditModal() {
    setEditingVideo(null);
    setSelectedSong(null);
    setGenre("");
    setTempo("");
    setDescription("");
    setReplaceVideo(false);
    setVideoFile(null);
    setVideoResetKey((k) => k + 1);
    setSongError(false);
    setGenreError(false);
    setTempoError(false);
    setEditError("");
  }

  function openEditModal(video) {
    setEditingVideo(video);
    setSelectedSong(editSongFromVideo(video));
    setGenre(video.genre || "");
    setTempo(video.tempo || "");
    setDescription(video.description || "");
    setReplaceVideo(false);
    setVideoFile(null);
    setVideoResetKey((k) => k + 1);
    setSongError(false);
    setGenreError(false);
    setTempoError(false);
    setEditError("");
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingVideo || !user?.id) return;

    setSongError(false);
    setGenreError(false);
    setTempoError(false);
    setEditError("");

    let hasError = false;
    if (!selectedSong) {
      setSongError(true);
      hasError = true;
    }
    if (!genre) {
      setGenreError(true);
      hasError = true;
    }
    if (!tempo) {
      setTempoError(true);
      hasError = true;
    }
    if (hasError) return;

    try {
      setSavingEdit(true);

      let nextVideoUrl = editingVideo.video_url;
      let nextThumbnailUrl = editingVideo.thumbnail_url;

      if (replaceVideo && videoFile) {
        const baseName = `${user.id}-${Date.now()}`;
        const processedVideoFile =
          await videoUploadRef.current.prepareVideoForUpload();
        const fileExt = processedVideoFile.name.split(".").pop() || "mp4";
        nextVideoUrl = await uploadFileToR2(
          processedVideoFile,
          `${baseName}.${fileExt}`,
        );

        try {
          const thumbnailBlob =
            await videoUploadRef.current?.captureThumbnail();
          if (thumbnailBlob) {
            nextThumbnailUrl = await uploadFileToR2(
              thumbnailBlob,
              `thumbnails/${baseName}.jpg`,
            );
          }
        } catch (thumbErr) {
          console.warn("Thumbnail kunne ikke genereres:", thumbErr);
        }
      }

      const isNewSpotifyTrack =
        selectedSong && !String(selectedSong.id || "").startsWith("video-");

      const updates = {
        title: selectedSong?.name || editingVideo.title || "Koreografi",
        artist_name: selectedSong?.artists?.length
          ? selectedSong.artists.map((a) => a.name).join(", ")
          : editingVideo.artist_name || null,
        album_art:
          selectedSong?.album?.images?.[0]?.url ??
          editingVideo.album_art ??
          null,
        spotify_url: isNewSpotifyTrack
          ? (selectedSong.external_urls?.spotify ??
            editingVideo.spotify_url ??
            null)
          : (editingVideo.spotify_url ?? null),
        genre,
        tempo,
        description: description.trim(),
        video_url: nextVideoUrl,
        thumbnail_url: nextThumbnailUrl,
      };

      const { data, error: updateError } = await supabase
        .from("videos")
        .update(updates)
        .eq("id", editingVideo.id)
        .eq("user_id", user.id)
        .select(
          "id, user_id, title, artist_name, genre, tempo, description, views, thumbnail_url, album_art, spotify_url, video_url, created_at",
        )
        .single();

      if (updateError) throw updateError;

      if (replaceVideo && videoFile) {
        const oldUrls = [];
        if (editingVideo.video_url && editingVideo.video_url !== nextVideoUrl) {
          oldUrls.push(editingVideo.video_url);
        }
        if (
          editingVideo.thumbnail_url &&
          editingVideo.thumbnail_url !== nextThumbnailUrl
        ) {
          oldUrls.push(editingVideo.thumbnail_url);
        }
        if (oldUrls.length > 0) {
          deleteUrlsFromR2(oldUrls).catch((r2Err) =>
            console.warn("Kunne ikke rydde gamle R2-filer:", r2Err.message),
          );
        }
      }

      setVideos((prev) =>
        prev.map((item) => (item.id === editingVideo.id ? data : item)),
      );
      closeEditModal();
    } catch (err) {
      setEditError(err.message || "Kunne ikke gemme ændringerne. Prøv igen.");
      console.error("Fejl ved opdatering af video:", err.message);
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete(video) {
    if (!video || !user?.id) return;

    try {
      setDeletingId(video.id);

      const { error: dbError } = await supabase
        .from("videos")
        .delete()
        .eq("id", video.id)
        .eq("user_id", user.id);

      if (dbError) throw dbError;

      try {
        await deleteUrlsFromR2([video.video_url, video.thumbnail_url]);
      } catch (r2Error) {
        console.warn(
          "Række slettet, men R2-oprydning fejlede:",
          r2Error.message,
        );
      }

      setVideos((prev) => {
        const updated = prev.filter((item) => item.id !== video.id);
        onCountChange?.(updated.length);
        return updated;
      });
      setDeletingVideo(null);
    } catch (err) {
      console.error("Fejl ved sletning af video:", err.message);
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

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-sm text-gray">
                  {Number(video.views) || 0} visninger
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(video)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-2.5 bg-dark2 border border-dark3 rounded-sm text-light hover:border-green hover:text-green transition cursor-pointer"
                  >
                    <FaPen size={20} />
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === video.id}
                    onClick={() => setDeletingVideo(video)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-2.5 bg-dark2 border border-dark3 rounded-sm text-gray hover:bg-red-500/15 hover:border-red-500/50 hover:text-red-400 disabled:opacity-50 transition cursor-pointer"
                  >
                    <FaTrashCan size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rediger-modal */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-dark2 border border-dark3 rounded-xl p-5 flex flex-col gap-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-dark3 pb-3">
              <h3 className="text-xl font-bold text-light">Rediger video</h3>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Luk redigeringsvindue"
                className="p-2 text-gray hover:text-light transition cursor-pointer"
              >
                <IoClose size={32} />
              </button>
            </div>

            {editError && (
              <div className="bg-red-500/10 border border-red-500 text-red-400 p-3 rounded-lg text-sm">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="flex flex-col gap-4">
              {!replaceVideo ? (
                <div className="relative w-full aspect-video rounded-sm bg-black border border-dark3 overflow-hidden">
                  {editingVideo.video_url && (
                    <video
                      src={editingVideo.video_url}
                      poster={editingVideo.thumbnail_url || undefined}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-contain"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceVideo(true);
                      setVideoFile(null);
                      setVideoResetKey((k) => k + 1);
                    }}
                    aria-label="Fjern video"
                    className="absolute top-2 right-2 bg-dark1/80 hover:bg-dark1 text-gray p-2 rounded-sm transition cursor-pointer border border-dark3"
                  >
                    <FaTrashCan size={20} />
                  </button>
                </div>
              ) : (
                <VideoUpload
                  ref={videoUploadRef}
                  onVideoChange={handleVideoChange}
                  onError={setEditError}
                  resetKey={videoResetKey}
                  hasError={false}
                />
              )}

              <SpotifySongSearch
                label="Sang"
                selectedSong={selectedSong}
                onSelect={(song) => {
                  setSelectedSong(song);
                  if (song) setSongError(false);
                }}
                hasError={songError}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SelectField
                  label="Genre"
                  value={genre}
                  onChange={(val) => {
                    setGenre(val);
                    if (val) setGenreError(false);
                  }}
                  options={zumbaGenreOptions}
                  placeholder="Vælg genre..."
                  hasError={genreError}
                  multiple={false}
                />

                <SelectField
                  label="Tempo"
                  value={tempo}
                  onChange={(val) => {
                    setTempo(val);
                    if (val) setTempoError(false);
                  }}
                  options={tempoOptions}
                  placeholder="Vælg tempo..."
                  hasError={tempoError}
                  multiple={false}
                />
              </div>

              <TextAreaField
                label="Beskrivelse"
                value={description}
                onChange={setDescription}
                placeholder="Tilføj noter om koreografien, opvarmning, sværhedsgrad..."
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-3.5 py-2 bg-dark1 border border-dark3 rounded-sm text-sm text-gray hover:text-light cursor-pointer"
                >
                  Annuller
                </button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit ? "Behandler video og gemmer..." : "Gem ændringer"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Slet-bekræftelsesmodal */}
      {deletingVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-dark2 border border-dark3 rounded-xl p-4 flex flex-col gap-4 shadow-xl">
            <h3 className="text-lg font-bold text-light">Slet video?</h3>
            <p className="text-sm text-gray leading-relaxed">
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
