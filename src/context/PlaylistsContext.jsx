import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "../lib/supabaseClient";

const PlaylistsContext = createContext(null);

export function PlaylistsProvider({ user, children }) {
  const userId = user?.id ?? null;

  const [playlists, setPlaylists] = useState([]);
  const [playlistVideos, setPlaylistVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadPlaylistsData = useCallback(async () => {
    if (!userId) {
      setPlaylists([]);
      setPlaylistVideos([]);
      setLoading(false);
      setError("");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const { data: lists, error: listsError } = await supabase
        .from("playlists")
        .select("id, user_id, name, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (listsError) throw listsError;

      const userLists = lists || [];
      setPlaylists(userLists);

      if (userLists.length === 0) {
        setPlaylistVideos([]);
        return;
      }

      const listIds = userLists.map((p) => p.id);

      const { data: links, error: linksError } = await supabase
        .from("playlist_videos")
        .select("id, playlist_id, video_id, created_at")
        .in("playlist_id", listIds)
        .order("created_at", { ascending: false });

      if (linksError) throw linksError;

      setPlaylistVideos(links || []);
    } catch (err) {
      console.error("Fejl ved indlæsning af playlister:", err.message);
      setError("Kunne ikke hente dine playlister.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadPlaylistsData();
  }, [loadPlaylistsData]);

  const savedVideoIds = useMemo(() => {
    return new Set(playlistVideos.map((item) => item.video_id));
  }, [playlistVideos]);

  const isVideoSaved = useCallback(
    (videoId) => {
      if (!videoId) return false;
      return savedVideoIds.has(videoId);
    },
    [savedVideoIds],
  );

  const isVideoInPlaylist = useCallback(
    (playlistId, videoId) => {
      if (!playlistId || !videoId) return false;
      return playlistVideos.some(
        (item) => item.playlist_id === playlistId && item.video_id === videoId,
      );
    },
    [playlistVideos],
  );

  const createPlaylist = useCallback(
    async (name) => {
      const trimmed = name?.trim();
      if (!userId || !trimmed) return null;

      const { data, error: insertError } = await supabase
        .from("playlists")
        .insert([{ user_id: userId, name: trimmed }])
        .select("id, user_id, name, created_at")
        .single();

      if (insertError) throw insertError;

      setPlaylists((prev) => [data, ...prev]);
      return data;
    },
    [userId],
  );

  const toggleVideoInPlaylist = useCallback(
    async (playlistId, videoId) => {
      if (!playlistId || !videoId) return;

      const existing = playlistVideos.find(
        (item) => item.playlist_id === playlistId && item.video_id === videoId,
      );

      if (existing) {
        const { error: deleteError } = await supabase
          .from("playlist_videos")
          .delete()
          .eq("id", existing.id);

        if (deleteError) throw deleteError;

        setPlaylistVideos((prev) =>
          prev.filter((item) => item.id !== existing.id),
        );
        return false;
      }

      const { data, error: insertError } = await supabase
        .from("playlist_videos")
        .insert([{ playlist_id: playlistId, video_id: videoId }])
        .select("id, playlist_id, video_id, created_at")
        .single();

      if (insertError) throw insertError;

      setPlaylistVideos((prev) => [data, ...prev]);
      return true;
    },
    [playlistVideos],
  );

  const deletePlaylist = useCallback(async (playlistId) => {
    if (!playlistId) return;

    const { error: deleteError } = await supabase
      .from("playlists")
      .delete()
      .eq("id", playlistId);

    if (deleteError) throw deleteError;

    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
    setPlaylistVideos((prev) =>
      prev.filter((item) => item.playlist_id !== playlistId),
    );
  }, []);

  const value = useMemo(
    () => ({
      playlists,
      playlistVideos,
      loading,
      error,
      isVideoSaved,
      isVideoInPlaylist,
      createPlaylist,
      toggleVideoInPlaylist,
      deletePlaylist,
      refreshPlaylists: loadPlaylistsData,
    }),
    [
      playlists,
      playlistVideos,
      loading,
      error,
      isVideoSaved,
      isVideoInPlaylist,
      createPlaylist,
      toggleVideoInPlaylist,
      deletePlaylist,
      loadPlaylistsData,
    ],
  );

  return (
    <PlaylistsContext.Provider value={value}>
      {children}
    </PlaylistsContext.Provider>
  );
}

export function usePlaylists() {
  const ctx = useContext(PlaylistsContext);
  if (!ctx) {
    throw new Error("usePlaylists skal bruges inden i en PlaylistsProvider");
  }
  return ctx;
}
