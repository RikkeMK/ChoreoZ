import { useCallback, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import Header from "../components/Header";
import SpotifySongSearch from "../components/SpotifySongSearch";
import VideoUpload from "../components/VideoUpload";
import SelectField from "../components/SelectField";
import { tempoOptions, zumbaGenreOptions } from "../constants/zumbaData";
import TextAreaField from "../components/TextAreaField";
import Button from "../components/Button";

export default function UploadPage({
  user,
  onBack,
  onOpenAuth,
  onUploadSuccess,
}) {
  const [genre, setGenre] = useState("");
  const [tempo, setTempo] = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedSong, setSelectedSong] = useState(null);
  const [videoResetKey, setVideoResetKey] = useState(0);

  const [videoError, setVideoError] = useState(false);
  const [songError, setSongError] = useState(false);
  const [genreError, setGenreError] = useState(false);
  const [tempoError, setTempoError] = useState(false);
  const [generalError, setGeneralError] = useState("");

  const videoUploadRef = useRef(null);

  const handleVideoChange = useCallback((file) => {
    setVideoFile(file);
    if (file) setVideoError(false);
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();

    setVideoError(false);
    setSongError(false);
    setGenreError(false);
    setTempoError(false);
    setGeneralError("");

    let hasError = false;

    if (!videoFile) {
      setVideoError(true);
      hasError = true;
    }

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
      setUploading(true);

      const videoTitle = selectedSong ? selectedSong.name : "Koreografi";

      // 1. Laver unikt filnavn og uploader video til Supabase Storage bucket
      const baseName = `${user.id}-${Date.now()}`;
      const fileExt = videoFile.name.split(".").pop();
      const videoFileName = `${baseName}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("dance-videos")
        .upload(videoFileName, videoFile);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl: videoPublicUrl },
      } = supabase.storage.from("dance-videos").getPublicUrl(videoFileName);

      // 2. Henter valgt thumbnail og uploader som JPEG
      let thumbnailPublicUrl = null;
      try {
        const thumbnailBlob = await videoUploadRef.current?.captureThumbnail();

        if (thumbnailBlob) {
          const thumbFileName = `thumbnails/${baseName}.jpg`;
          const { error: thumbError } = await supabase.storage
            .from("dance-videos")
            .upload(thumbFileName, thumbnailBlob, {
              contentType: "image/jpeg",
              cacheControl: "31536000",
            });

          if (!thumbError) {
            const {
              data: { publicUrl },
            } = supabase.storage
              .from("dance-videos")
              .getPublicUrl(thumbFileName);
            thumbnailPublicUrl = publicUrl;
          }
        }
      } catch (thumbErr) {
        console.warn("Thumbnail kunne ikke genereres:", thumbErr);
      }

      // 3. Gemmer videoinfo i Supabase tabel
      const { error: dbError } = await supabase.from("videos").insert([
        {
          title: videoTitle,
          description: description.trim(),
          genre: genre,
          tempo: tempo,
          video_url: videoPublicUrl,
          thumbnail_url: thumbnailPublicUrl,
          user_id: user.id,
          user_email: user.email,
          artist_name: selectedSong
            ? selectedSong.artists.map((a) => a.name).join(", ")
            : null,
          album_art: selectedSong ? selectedSong.album.images[0]?.url : null,
          spotify_url: selectedSong ? selectedSong.external_urls.spotify : null,
        },
      ]);

      if (dbError) throw dbError;

      // Nulstil og send brugeren tilbage til HomePage
      setVideoResetKey((key) => key + 1);
      setGenre("");
      setTempo("");
      setDescription("");
      setSelectedSong(null);
      if (onUploadSuccess) onUploadSuccess();
    } catch (error) {
      setGeneralError(
        error.message || "Noget gik galt under upload. Prøv igen.",
      );
    } finally {
      setUploading(false);
    }
  };

  // Hvis brugeren er gæst
  if (!user) {
    return (
      <div>
        <Header onBack={onBack} title={"Upload video"} />
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
          <div className="relative w-full max-w-sm bg-dark2 border border-dark3 rounded-xl p-6 shadow-xl">
            <h2 className="text-xl font-bold text-light text-center mb-2">
              Log ind for at uploade
            </h2>
            <p className="text-gray text-md text-center mb-6">
              Du er i øjeblikket logget ind som gæst. Opret en profil eller log
              ind for at dele videoer med holdet.
            </p>
            <Button variant="primary" onClick={onOpenAuth}>
              Log ind / Opret profil
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header onBack={onBack} title={"Upload video"} />

      <main className="w-full px-4 sm:px-6">
        <div className="flex flex-col gap-1 w-full max-w-sm mx-auto">
          {generalError && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 p-3 rounded-lg text-sm mb-4">
              {generalError}
            </div>
          )}

          <form onSubmit={handleUpload} className="flex flex-col gap-4">
            <VideoUpload
              ref={videoUploadRef}
              onVideoChange={handleVideoChange}
              onError={setGeneralError}
              resetKey={videoResetKey}
              hasError={videoError}
            />

            <SpotifySongSearch
              label="Sang"
              onSelect={(song) => {
                setSelectedSong(song);
                if (song) setSongError(false);
              }}
              selectedSong={selectedSong}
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

            <Button type="submit" disabled={uploading}>
              {uploading ? "Uploader video..." : "Upload video"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
