import { useState } from "react";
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
  const [error, setError] = useState("");
  const [selectedSong, setSelectedSong] = useState(null);
  const [videoResetKey, setVideoResetKey] = useState(0);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!videoFile) {
      setError("Husk at vælge en video.");
      return;
    }

    try {
      setUploading(true);
      setError("");

      const videoTitle = selectedSong ? selectedSong.name : "Koreografi";

      // Laver unikt filnavn og upload til Supabase Storage bucket
      const fileExt = videoFile.name.split(".").pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("dance-videos")
        .upload(fileName, videoFile);

      if (uploadError) throw uploadError;

      // Henter public URL til videoen
      const {
        data: { publicUrl },
      } = supabase.storage.from("dance-videos").getPublicUrl(fileName);

      // Gem videoinfo i Supabase tabel
      const { error: dbError } = await supabase.from("videos").insert([
        {
          title: videoTitle,
          description: description.trim(),
          genre: genre,
          tempo: tempo,
          video_url: publicUrl,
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
      setError(error.message || "Noget gik galt under upload. Prøv igen.");
    } finally {
      setUploading(false);
    }
  };

  // Hvis brugeren er gæst
  if (!user) {
    return (
      <div>
        <Header onBack={onBack} title={"Upload video"} />
        <div>
          <div>
            <h2>Log ind for at uploade</h2>
            <p>
              Du er i øjeblikket logget ind som gæst. Opret en profil eller log
              ind for at dele videoer med holdet.
            </p>
            <button onClick={onOpenAuth}>Log ind / Opret profil</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header onBack={onBack} title={"Upload video"} />

      <main>
        <div className="flex flex-col gap-1 w-full max-w-sm mx-auto">
          <form onSubmit={handleUpload}>
            <VideoUpload
              onVideoChange={setVideoFile}
              onError={setError}
              resetKey={videoResetKey}
            />

            <SpotifySongSearch
              label="Sang"
              onSelect={setSelectedSong}
              selectedSong={selectedSong}
            />

            <SelectField
              label="Genre"
              value={genre}
              onChange={setGenre}
              options={zumbaGenreOptions}
              placeholder="Vælg genre..."
            />

            <SelectField
              label="Tempo"
              value={tempo}
              onChange={setTempo}
              options={tempoOptions}
              placeholder="Vælg tempo..."
            />

            <TextAreaField
              label="Beskrivelse"
              value={description}
              onChange={setDescription}
              placeholder="Tilføj noter om koreografien, opvarmning, sværhedsgrad..."
            />

            <Button type="submit" disabled={uploading} className="mt-6">
              {uploading ? "Uploader video..." : "Upload video"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
