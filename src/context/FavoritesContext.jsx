import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { supabase } from "../lib/supabaseClient";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children, onOpenAuth }) {
  const [userId, setUserId] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async (currentUserId) => {
    if (!currentUserId) {
      setFavoriteIds(new Set());
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("favorites")
        .select("video_id")
        .eq("user_id", currentUserId);

      if (error) {
        console.error("Fejl ved hentning af favoritter:", error.message);
        return;
      }

      setFavoriteIds(new Set((data || []).map((row) => row.video_id)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      const id = user?.id ?? null;
      setUserId(id);
      loadFavorites(id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const id = session?.user?.id ?? null;
      setUserId(id);
      loadFavorites(id);
    });

    return () => subscription.unsubscribe();
  }, [loadFavorites]);

  const toggleFavorite = useCallback(
    async (videoId, onUnauthenticated) => {
      if (!videoId) return;

      if (!userId) {
        if (onUnauthenticated) {
          onUnauthenticated();
        } else {
          onOpenAuth?.();
        }
        return;
      }

      const wasLiked = favoriteIds.has(videoId);
      const nextLiked = !wasLiked;

      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (nextLiked) {
          next.add(videoId);
        } else {
          next.delete(videoId);
        }
        return next;
      });

      if (nextLiked) {
        const { error } = await supabase
          .from("favorites")
          .insert({ user_id: userId, video_id: videoId });

        if (error) {
          console.error("Kunne ikke tilføje favorit:", error.message);
          setFavoriteIds((prev) => {
            const next = new Set(prev);
            next.delete(videoId);
            return next;
          });
        }
      } else {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", userId)
          .eq("video_id", videoId);

        if (error) {
          console.error("Kunne ikke fjerne favorit:", error.message);
          setFavoriteIds((prev) => {
            const next = new Set(prev);
            next.add(videoId);
            return next;
          });
        }
      }
    },
    [favoriteIds, userId, onOpenAuth],
  );

  const isFavorite = useCallback(
    (videoId) => favoriteIds.has(videoId),
    [favoriteIds],
  );

  return (
    <FavoritesContext.Provider
      value={{
        userId,
        favoriteIds,
        loading,
        isFavorite,
        toggleFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}
export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites skal bruges inde i en FavoritesProvider");
  }
  return context;
}
