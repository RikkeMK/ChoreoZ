import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile } from "@ffmpeg/util";
import coreURL from "@ffmpeg/core?url";
import wasmURL from "@ffmpeg/core/wasm?url";
import classWorkerURL from "@ffmpeg/ffmpeg/worker?url";

let ffmpeg;
let ffmpegLoadPromise;
let nextFileId = 0;

async function getFFmpeg() {
  if (!ffmpeg) {
    ffmpeg = new FFmpeg();
  }

  if (!ffmpegLoadPromise) {
    ffmpegLoadPromise = ffmpeg
      .load({ coreURL, wasmURL, classWorkerURL })
      .catch((error) => {
        ffmpeg.terminate();
        ffmpeg = undefined;
        ffmpegLoadPromise = undefined;
        throw error;
      });
  }

  await ffmpegLoadPromise;
  return ffmpeg;
}

export async function removeAudioFromVideo(file, onProgress = () => {}) {
  const processor = await getFFmpeg();
  const extension = file.name.match(/\.([a-zA-Z0-9]{1,10})$/)?.[1] || "mp4";
  const id = ++nextFileId;
  const inputPath = `input-${id}.${extension}`;
  const outputPath = `output-${id}.${extension}`;
  const handleProgress = ({ progress }) => {
    onProgress(Math.max(0, Math.min(100, Math.round(progress * 100))));
  };

  processor.on("progress", handleProgress);
  try {
    await processor.writeFile(inputPath, await fetchFile(file));
    const exitCode = await processor.exec([
      "-i",
      inputPath,
      "-map",
      "0:v:0",
      "-c:v",
      "copy",
      "-an",
      outputPath,
    ]);

    if (exitCode !== 0) {
      throw new Error("FFmpeg kunne ikke fjerne lydsporet fra videoen.");
    }

    const data = await processor.readFile(outputPath);
    if (typeof data === "string") {
      throw new Error("FFmpeg oprettede ikke en gyldig videofil.");
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "video";
    return new File([data], `${baseName}.${extension}`, {
      type: file.type || `video/${extension}`,
    });
  } finally {
    processor.off("progress", handleProgress);
    for (const path of [inputPath, outputPath]) {
      try {
        await processor.deleteFile(path);
      } catch (error) {
        console.warn("Midlertidig FFmpeg-fil kunne ikke slettes:", error);
      }
    }
  }
}
