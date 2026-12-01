import { useState } from "react";
import { FaCheck, FaPlus } from "react-icons/fa6";
import { usePlaylists } from "../context/PlaylistsContext";
import Button from "./Button";
import { IoClose } from "react-icons/io5";

export default function PlaylistModal({ video, onClose }) {
  const {
    playlists,
    loading,
    isVideoInPlaylist,
    createPlaylist,
    toggleVideoInPlaylist,
  } = usePlaylists();

  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState("");

  if (!video) return null;

  async function handleCreatePlaylist(e) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    try {
      setCreating(true);
      setError("");

      const created = await createPlaylist(trimmed);
      if (created?.id) {
        await toggleVideoInPlaylist(created.id, video.id);
      }
      setNewName("");
    } catch (err) {
      console.error("Fejl ved oprettelse af playliste:", err.message);
      setError("Kunne ikke oprette playlisten.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggle(playlistId) {
    try {
      setTogglingId(playlistId);
      setError("");
      await toggleVideoInPlaylist(playlistId, video.id);
    } catch (err) {
      console.error("Fejl ved opdatering af playliste:", err.message);
      setError("Kunne ikke opdatere playlisten.");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-dark2 border border-dark3 rounded-xl p-5 flex flex-col gap-4 shadow-xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-dark3 pb-3">
          <div className="min-w-0">
            <h3 className="text-xl font-bold text-light">Gem i playliste</h3>
            <p className="text-md text-gray truncate">
              {video.title || "Koreografi"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Luk playlistevindue"
            className="text-gray hover:text-light cursor-pointer"
          >
            <IoClose size={32} />
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 p-2.5 rounded-lg text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleCreatePlaylist} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ny playliste..."
            className="flex-1 bg-dark1 border border-dark3 rounded-sm px-3 py-2 text-md text-light placeholder:text-gray focus:outline-none focus:border-green"
          />
          <button
            type="submit"
            disabled={creating || !newName.trim()}
            aria-label="Opret ny playliste"
            className="px-3 py-2 bg-green text-dark1 font-semibold rounded-sm text-md hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <FaPlus size={14} />
            <span>{creating ? "..." : "Opret"}</span>
          </button>
        </form>

        <div className="flex flex-col gap-2">
          {loading ? (
            <p className="text-md text-gray py-2">Indlæser playlister...</p>
          ) : playlists.length === 0 ? (
            <p className="text-sm text-gray py-2">
              Du har ingen playlister endnu. Opret en ovenfor for at gemme
              videoen.
            </p>
          ) : (
            playlists.map((playlist) => {
              const checked = isVideoInPlaylist(playlist.id, video.id);
              const busy = togglingId === playlist.id;

              return (
                <button
                  key={playlist.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleToggle(playlist.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-sm border text-left transition cursor-pointer ${
                    checked
                      ? "bg-dark1 border-green text-light"
                      : "bg-dark1/60 border-dark3 text-gray hover:text-light hover:border-dark3"
                  }`}
                >
                  <span className="text-sm font-medium truncate">
                    {playlist.name}
                  </span>
                  <span
                    className={`w-5 h-5 rounded-sm flex items-center justify-center border shrink-0 ${
                      checked
                        ? "bg-green border-green text-dark1"
                        : "border-gray/50 text-transparent"
                    }`}
                  >
                    <FaCheck size={11} />
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="pt-1">
          <Button type="button" onClick={onClose}>
            Færdig
          </Button>
        </div>
      </div>
    </div>
  );
}
