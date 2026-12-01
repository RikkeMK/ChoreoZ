import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaFolderOpen, FaPlus, FaTrashCan, FaVideo } from "react-icons/fa6";
import { supabase } from "../lib/supabaseClient";
import { usePlaylists } from "../context/PlaylistsContext";
import Button from "./Button";
import { IoClose } from "react-icons/io5";

export default function MyPlaylists({ user }) {
  const {
    playlists,
    playlistVideos,
    loading: playlistsLoading,
    error: playlistsError,
    createPlaylist,
    deletePlaylist,
    toggleVideoInPlaylist,
  } = usePlaylists();

  const [videosById, setVideosById] = useState({});
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);

  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [deletingPlaylistId, setDeletingPlaylistId] = useState(null);
  const [removingLinkKey, setRemovingLinkKey] = useState(null);
  const [actionError, setActionError] = useState("");

  const linkedVideoIds = useMemo(() => {
    return Array.from(new Set(playlistVideos.map((item) => item.video_id)));
  }, [playlistVideos]);

  useEffect(() => {
    if (!user?.id || linkedVideoIds.length === 0) {
      setVideosById({});
      setLoadingVideos(false);
      return;
    }

    let isMounted = true;

    async function fetchPlaylistVideos() {
      try {
        setLoadingVideos(true);

        const { data, error } = await supabase
          .from("videos")
          .select(
            "id, title, artist_name, genre, tempo, thumbnail_url, album_art, views",
          )
          .in("id", linkedVideoIds);

        if (error) throw error;

        if (isMounted) {
          const map = {};
          for (const vid of data || []) {
            map[vid.id] = vid;
          }
          setVideosById(map);
        }
      } catch (err) {
        console.error("Fejl ved hentning af playlistevideoer:", err.message);
      } finally {
        if (isMounted) {
          setLoadingVideos(false);
        }
      }
    }

    fetchPlaylistVideos();

    return () => {
      isMounted = false;
    };
  }, [user?.id, linkedVideoIds]);

  const activePlaylist = useMemo(() => {
    if (!playlists.length) return null;
    return playlists.find((p) => p.id === selectedPlaylistId) || playlists[0];
  }, [playlists, selectedPlaylistId]);

  const activePlaylistItems = useMemo(() => {
    if (!activePlaylist) return [];
    return playlistVideos
      .filter((item) => item.playlist_id === activePlaylist.id)
      .map((item) => ({
        link: item,
        video: videosById[item.video_id] || null,
      }))
      .filter((entry) => entry.video !== null);
  }, [activePlaylist, playlistVideos, videosById]);

  function getPlaylistCount(playlistId) {
    return playlistVideos.filter((item) => item.playlist_id === playlistId)
      .length;
  }

  async function handleCreate(e) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    try {
      setCreating(true);
      setActionError("");
      const created = await createPlaylist(trimmed);
      setNewName("");
      if (created?.id) {
        setSelectedPlaylistId(created.id);
      }
    } catch (err) {
      console.error("Fejl ved oprettelse af playliste:", err.message);
      setActionError("Kunne ikke oprette playlisten.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDeletePlaylist(playlistId) {
    if (!playlistId) return;

    try {
      setDeletingPlaylistId(playlistId);
      setActionError("");
      await deletePlaylist(playlistId);
      if (selectedPlaylistId === playlistId) {
        setSelectedPlaylistId(null);
      }
    } catch (err) {
      console.error("Fejl ved sletning af playliste:", err.message);
      setActionError("Kunne ikke slette playlisten.");
    } finally {
      setDeletingPlaylistId(null);
    }
  }

  async function handleRemoveVideoFromPlaylist(playlistId, videoId) {
    const key = `${playlistId}-${videoId}`;
    try {
      setRemovingLinkKey(key);
      setActionError("");
      await toggleVideoInPlaylist(playlistId, videoId);
    } catch (err) {
      console.error("Fejl ved fjernelse af video fra playliste:", err.message);
      setActionError("Kunne ikke fjerne videoen fra playlisten.");
    } finally {
      setRemovingLinkKey(null);
    }
  }

  if (!user?.id) {
    return (
      <div className="bg-dark2 border border-dark3 rounded-sm p-4 text-sm text-gray">
        Log ind for at se og administrere dine playlister.
      </div>
    );
  }

  return (
    <div className="bg-dark2 border border-dark3 rounded-sm p-4 sm:p-5 flex flex-col gap-4 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dark3 pb-3">
        <div>
          <h2 className="text-lg font-bold text-light">Mine playlister</h2>
          <p className="text-sm text-gray">
            Gemte koreografier i samlinger ({playlists.length})
          </p>
        </div>

        <form onSubmit={handleCreate} className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ny playliste..."
            className="flex-1 sm:w-48 bg-dark1 border border-dark3 rounded-sm px-3 py-2 text-md text-light placeholder:text-gray focus:outline-none focus:border-green"
          />
          <Button type="submit" disabled={creating || !newName.trim()}>
            <FaPlus size={14} />
            <span className="text-md">
              {creating ? "Opretter..." : "Opret"}
            </span>
          </Button>
        </form>
      </div>

      {(playlistsError || actionError) && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 p-3 rounded-sm text-sm">
          {actionError || playlistsError}
        </div>
      )}

      {playlistsLoading ? (
        <p className="text-sm text-gray py-2">Indlæser playlister...</p>
      ) : playlists.length === 0 ? (
        <div className="bg-dark1/70 border border-dark3 rounded-sm p-6 text-center flex flex-col items-center gap-2">
          <span className="w-10 h-10 rounded-full bg-dark2 border border-dark3 flex items-center justify-center text-green">
            <FaFolderOpen size={20} />
          </span>
          <p className="text-md font-semibold text-light">
            Du har ingen playlister endnu
          </p>
          <p className="text-sm text-gray max-w-xs">
            Opret en playliste herover, eller klik på bogmærke-ikonet på en
            video for at gemme den.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Liste over brugerens playlister */}
          <div className="flex flex-wrap gap-2">
            {playlists.map((playlist) => {
              const isSelected = activePlaylist?.id === playlist.id;
              const count = getPlaylistCount(playlist.id);

              return (
                <div
                  key={playlist.id}
                  className={`inline-flex items-center rounded-sm border transition ${
                    isSelected
                      ? "bg-dark1 border-green text-light"
                      : "bg-dark1/60 border-dark3 text-gray hover:text-light"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPlaylistId(playlist.id)}
                    className="px-3 py-2 text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span className="truncate max-w-40 text-md">
                      {playlist.name}
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded-full bg-dark2 text-gray">
                      {count}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={deletingPlaylistId === playlist.id}
                    onClick={() => handleDeletePlaylist(playlist.id)}
                    aria-label={`Slet playliste ${playlist.name}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-2.5 bg-dark2 border border-dark3 rounded-sm text-gray hover:bg-red-500/15 hover:border-red-500/50 hover:text-red-400 disabled:opacity-50 transition cursor-pointer"
                  >
                    <FaTrashCan size={20} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Videoer i den valgte playliste */}
          {activePlaylist && (
            <div className="bg-dark1/60 border border-dark3 rounded-sm p-3.5 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-dark3 pb-2">
                <h3 className="text-lg font-bold text-light">
                  {activePlaylist.name}
                </h3>
                <span className="text-sm text-gray">
                  {activePlaylistItems.length}{" "}
                  {activePlaylistItems.length === 1 ? "video" : "videoer"}
                </span>
              </div>

              {loadingVideos ? (
                <p className="text-sm text-gray py-2">Indlæser videoer...</p>
              ) : activePlaylistItems.length === 0 ? (
                <div className="py-6 text-center flex flex-col items-center gap-2">
                  <FaVideo size={18} className="text-gray" />
                  <p className="text-sm text-gray">
                    Der ligger ingen videoer i denne playliste endnu.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activePlaylistItems.map(({ link, video }) => {
                    const thumb = video.thumbnail_url || video.album_art;
                    const removing =
                      removingLinkKey === `${activePlaylist.id}-${video.id}`;

                    return (
                      <div
                        key={link.id}
                        className="bg-dark2 border border-dark3 rounded-sm p-2.5 flex items-center gap-3"
                      >
                        <Link
                          to={`/video/${video.id}`}
                          className="flex items-center gap-3 min-w-0 flex-1 group"
                        >
                          <div className="w-20 aspect-video rounded-sm bg-dark1 border border-dark3 overflow-hidden shrink-0">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={video.title || "Video"}
                                className="w-full h-full object-cover group-hover:scale-105 transition"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray">
                                <FaVideo size={14} />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-md font-semibold text-light truncate group-hover:text-green transition">
                              {video.title || "Uden titel"}
                            </p>
                            <p className="text-sm text-gray truncate">
                              {video.artist_name || "Ukendt artist"}
                            </p>
                          </div>
                        </Link>

                        <button
                          type="button"
                          disabled={removing}
                          onClick={() =>
                            handleRemoveVideoFromPlaylist(
                              activePlaylist.id,
                              video.id,
                            )
                          }
                          aria-label={`Fjern ${video.title || "video"} fra ${activePlaylist.name}`}
                          className="p-2 text-gray hover:text-red-400 disabled:opacity-50 cursor-pointer shrink-0"
                        >
                          <IoClose size={20} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
